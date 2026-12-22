import crypto from 'crypto';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  affiliateClicks,
  affiliateProducts,
  commissions,
  financeProducts,
  insurancePlans,
  leads,
  partners,
  policyRenewals,
  properties,
  savedItems,
  siteSettings,
  users,
} from './schema.ts';

function generateReferralCode(department: string): string {
  const prefixMap: Record<string, string> = {
    finance: 'FIN',
    property: 'PRP',
    insurance: 'INS',
    referral: 'REF',
    business: 'BIZ',
    contact: 'GEN',
    affiliate: 'AFF',
  };
  const dept = prefixMap[department] || 'GEN';
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DC-${dept}-${year}-${suffix}`;
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  fullName: string,
  isInitialAdmin: boolean,
) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const user = existing[0];
      if (isInitialAdmin && user.role !== 'admin') {
        const updated = await db
          .update(users)
          .set({ role: 'admin', email: email || user.email, updatedAt: new Date() })
          .where(eq(users.id, user.id))
          .returning();
        return updated[0];
      }
      if (email && user.email !== email) {
        const updated = await db
          .update(users)
          .set({ email, updatedAt: new Date() })
          .where(eq(users.id, user.id))
          .returning();
        return updated[0];
      }
      return user;
    }

    // Check if this email matches a registered partner account to link automatically
    let initialRole: 'admin' | 'partner' | 'customer' = isInitialAdmin ? 'admin' : 'customer';
    let linkedPartnerId: number | null = null;
    if (!isInitialAdmin && email) {
      const matchedPartner = await db
        .select()
        .from(partners)
        .where(sql`lower(${partners.email}) = ${email.toLowerCase()}`)
        .limit(1);
      if (matchedPartner.length > 0 && matchedPartner[0].agreementStatus === 'active') {
        initialRole = 'partner';
        linkedPartnerId = matchedPartner[0].id;
      }
    }

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        fullName: fullName || '',
        role: initialRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning();

    const createdUser = inserted[0];
    if (linkedPartnerId !== null) {
      await db
        .update(partners)
        .set({ userId: createdUser.id })
        .where(eq(partners.id, linkedPartnerId));
    }
    return createdUser;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Unable to verify account right now.', { cause: error });
  }
}

export async function createLeadRecord(data: {
  department: string;
  subCategory: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  city: string;
  budgetOrAmount: string;
  message: string;
  source: string;
  consentGiven: boolean;
  consentText: string;
  userId?: number | null;
}) {
  try {
    const referralCode = generateReferralCode(data.department);
    const result = await db
      .insert(leads)
      .values({
        referralCode,
        userId: data.userId ?? null,
        department: data.department,
        subCategory: data.subCategory,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail,
        city: data.city,
        budgetOrAmount: data.budgetOrAmount,
        message: data.message,
        source: data.source,
        consentGiven: data.consentGiven,
        consentText: data.consentText,
        status: 'new',
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database lead insert failed:', error);
    throw new Error('Unable to submit enquiry right now.', { cause: error });
  }
}

export async function getPublicSettingsMap(): Promise<Record<string, string>> {
  try {
    const rows = await db.select().from(siteSettings);
    const map: Record<string, string> = {};
    for (const row of rows) {
      map[row.settingKey] = row.settingValue;
    }
    return map;
  } catch (error) {
    console.error('Failed to load site settings:', error);
    throw new Error('Unable to load platform configuration.', { cause: error });
  }
}

export async function getAdminOverview() {
  try {
    const [leadRows, clickRows, commRows, propRows, affRows, partnerRows] = await Promise.all([
      db.select().from(leads).orderBy(desc(leads.createdAt)),
      db.select().from(affiliateClicks).orderBy(desc(affiliateClicks.clickedAt)),
      db.select().from(commissions).orderBy(desc(commissions.createdAt)),
      db.select({ id: properties.id, verificationStatus: properties.verificationStatus }).from(properties),
      db.select({ id: affiliateProducts.id, clickCount: affiliateProducts.clickCount }).from(affiliateProducts),
      db.select({ id: partners.id, agreementStatus: partners.agreementStatus }).from(partners),
    ]);

    const statusCounts = {
      total: leadRows.length,
      new: 0,
      contacted: 0,
      active: 0,
      converted: 0,
      closed: 0,
    };
    const byMonth: Record<string, { month: string; enquiries: number; converted: number; commissionsInr: number }> = {};

    for (const row of leadRows) {
      if (row.status === 'new') statusCounts.new++;
      else if (row.status === 'contacted') statusCounts.contacted++;
      else if (row.status === 'active') statusCounts.active++;
      else if (row.status === 'converted') statusCounts.converted++;
      else statusCounts.closed++;

      const month = new Date(row.createdAt).toISOString().slice(0, 7);
      if (!byMonth[month]) {
        byMonth[month] = { month, enquiries: 0, converted: 0, commissionsInr: 0 };
      }
      byMonth[month].enquiries++;
      if (row.status === 'converted') byMonth[month].converted++;
    }

    const commissionTotals = { pending: 0, approved: 0, paid: 0, rejected: 0 };
    for (const c of commRows) {
      if (c.status === 'pending') commissionTotals.pending += c.amountInr;
      else if (c.status === 'approved') commissionTotals.approved += c.amountInr;
      else if (c.status === 'paid') commissionTotals.paid += c.amountInr;
      else commissionTotals.rejected += c.amountInr;

      if (!byMonth[c.periodMonth]) {
        byMonth[c.periodMonth] = { month: c.periodMonth, enquiries: 0, converted: 0, commissionsInr: 0 };
      }
      if (c.status === 'approved' || c.status === 'paid') {
        byMonth[c.periodMonth].commissionsInr += c.amountInr;
      }
    }

    const monthlySeries = Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month)).slice(-6);
    const totalClicks = affRows.reduce((acc, p) => acc + p.clickCount, 0);

    return {
      leads: statusCounts,
      affiliateClicks: Math.max(clickRows.length, totalClicks),
      affiliateProducts: affRows.length,
      propertiesCount: propRows.length,
      verifiedProperties: propRows.filter((p) => p.verificationStatus === 'verified').length,
      activePartners: partnerRows.filter((p) => p.agreementStatus === 'active').length,
      commissions: commissionTotals,
      monthlySeries,
    };
  } catch (error) {
    console.error('Failed to compute admin overview:', error);
    throw new Error('Unable to load dashboard analytics.', { cause: error });
  }
}

export async function getPartnerForUser(userId: number) {
  try {
    const rows = await db.select().from(partners).where(eq(partners.userId, userId)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Failed to resolve partner profile:', error);
    throw new Error('Unable to load partner profile.', { cause: error });
  }
}

export async function getSavedItemsExpanded(userId: number) {
  try {
    const saved = await db
      .select()
      .from(savedItems)
      .where(eq(savedItems.userId, userId))
      .orderBy(desc(savedItems.createdAt));

    const propIds = saved.filter((s) => s.itemType === 'property').map((s) => s.itemId);
    const affIds = saved.filter((s) => s.itemType === 'affiliate').map((s) => s.itemId);

    const savedProps = [];
    for (const id of propIds) {
      const found = await db.select().from(properties).where(eq(properties.id, id)).limit(1);
      if (found[0]) savedProps.push(found[0]);
    }
    const savedAffs = [];
    for (const id of affIds) {
      const found = await db
        .select()
        .from(affiliateProducts)
        .where(eq(affiliateProducts.id, id))
        .limit(1);
      if (found[0]) savedAffs.push(found[0]);
    }

    return { saved, properties: savedProps, affiliateProducts: savedAffs };
  } catch (error) {
    console.error('Failed to load saved items:', error);
    throw new Error('Unable to load saved items.', { cause: error });
  }
}

export async function toggleSavedItem(userId: number, itemType: 'property' | 'affiliate', itemId: number) {
  try {
    const existing = await db
      .select()
      .from(savedItems)
      .where(
        and(
          eq(savedItems.userId, userId),
          eq(savedItems.itemType, itemType),
          eq(savedItems.itemId, itemId),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      await db.delete(savedItems).where(eq(savedItems.id, existing[0].id));
      return { saved: false };
    }
    await db.insert(savedItems).values({ userId, itemType, itemId });
    return { saved: true };
  } catch (error) {
    console.error('Failed to toggle saved item:', error);
    throw new Error('Unable to update saved items.', { cause: error });
  }
}

export {
  affiliateClicks,
  affiliateProducts,
  commissions,
  financeProducts,
  insurancePlans,
  leads,
  partners,
  policyRenewals,
  properties,
  savedItems,
  siteSettings,
  users,
};
