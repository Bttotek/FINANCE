import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import {
  affiliateClicks,
  affiliateProducts,
  commissions,
  createLeadRecord,
  financeProducts,
  getAdminOverview,
  getPartnerForUser,
  getPublicSettingsMap,
  getSavedItemsExpanded,
  insurancePlans,
  leads,
  partners,
  policyRenewals,
  properties,
  siteSettings,
  toggleSavedItem,
  users,
} from './src/db/queries.ts';
import {
  optionalAuth,
  requireAuth,
  requireRole,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  affiliateProductSchema,
  commissionSchema,
  csvCell,
  financeProductSchema,
  insurancePlanSchema,
  leadCreateSchema,
  leadUpdateSchema,
  partnerSchema,
  profileUpdateSchema,
  propertySchema,
  renewalSchema,
  sanitizeExternalUrl,
  siteSettingSchema,
} from './src/lib/validators.ts';
import { CONSENT_NOTICE, DEFAULT_SETTINGS } from './src/lib/constants.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

// Lightweight security headers (no X-Frame-Options so AI Studio iframe works cleanly)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple bounded in-memory rate limiter for public write endpoints
const rateBucket = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests = 12, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = rateBucket.get(key);
  if (!entry || entry.resetAt < now) {
    if (rateBucket.size > 5000) rateBucket.clear();
    rateBucket.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

function parseId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

// ==========================================
// SEO: sitemap.xml & robots.txt
// ==========================================
app.get('/robots.txt', (req, res) => {
  const baseUrl = (process.env['APP_URL'] || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`,
  );
});

app.get('/sitemap.xml', (req, res) => {
  const baseUrl = (process.env['APP_URL'] || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const routes = [
    '',
    '/finance',
    '/property',
    '/insurance',
    '/affiliate',
    '/referrals',
    '/business-services',
    '/about',
    '/contact',
    '/legal/privacy',
    '/legal/terms',
    '/legal/disclaimer',
    '/legal/affiliate',
    '/legal/refund',
    '/legal/grievance',
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map(
      (r) =>
        `  <url><loc>${baseUrl}${r}</loc><changefreq>weekly</changefreq><priority>${r === '' ? '1.0' : '0.8'}</priority></url>`,
    )
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

// ==========================================
// PUBLIC READ ROUTES
// ==========================================
app.get('/api/settings', async (_req, res) => {
  try {
    const stored = await getPublicSettingsMap();
    res.json({ settings: { ...DEFAULT_SETTINGS, ...stored } });
  } catch (error) {
    console.error('GET /api/settings failed:', error);
    res.status(500).json({ error: 'Unable to load settings.' });
  }
});

app.get('/api/finance/products', async (req, res) => {
  try {
    const category = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const conditions = [eq(financeProducts.isActive, true)];
    if (category) conditions.push(eq(financeProducts.category, category));
    const rows = await db
      .select()
      .from(financeProducts)
      .where(and(...conditions))
      .orderBy(desc(financeProducts.isVerifiedPartner), desc(financeProducts.createdAt));
    res.json({ products: rows });
  } catch (error) {
    console.error('GET /api/finance/products failed:', error);
    res.status(500).json({ error: 'Unable to load finance products.' });
  }
});

app.get('/api/properties', async (req, res) => {
  try {
    const q = typeof req.query['q'] === 'string' ? req.query['q'].trim() : '';
    const category = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const listingType =
      typeof req.query['listingType'] === 'string' ? req.query['listingType'].trim() : '';
    const location = typeof req.query['location'] === 'string' ? req.query['location'].trim() : '';
    const maxBudgetRaw = typeof req.query['maxBudget'] === 'string' ? Number(req.query['maxBudget']) : NaN;

    const conditions = [eq(properties.isActive, true)];
    if (category) conditions.push(eq(properties.category, category));
    if (listingType && ['buy', 'sell', 'rent'].includes(listingType)) {
      conditions.push(eq(properties.listingType, listingType));
    }
    if (location) {
      conditions.push(
        or(ilike(properties.locationArea, `%${location}%`), ilike(properties.city, `%${location}%`))!,
      );
    }
    if (q) {
      conditions.push(
        or(
          ilike(properties.title, `%${q}%`),
          ilike(properties.locationArea, `%${q}%`),
          ilike(properties.description, `%${q}%`),
        )!,
      );
    }

    const rows = await db
      .select({
        id: properties.id,
        title: properties.title,
        category: properties.category,
        listingType: properties.listingType,
        priceInr: properties.priceInr,
        priceLabel: properties.priceLabel,
        areaSqFt: properties.areaSqFt,
        locationArea: properties.locationArea,
        city: properties.city,
        state: properties.state,
        reraNumber: properties.reraNumber,
        verificationStatus: properties.verificationStatus,
        description: properties.description,
        imageUrl: properties.imageUrl,
        videoUrl: properties.videoUrl,
        mapQuery: properties.mapQuery,
        isActive: properties.isActive,
        createdAt: properties.createdAt,
      })
      .from(properties)
      .where(and(...conditions))
      .orderBy(desc(properties.createdAt));

    const filtered =
      Number.isFinite(maxBudgetRaw) && maxBudgetRaw > 0
        ? rows.filter((p) => p.priceInr === null || p.priceInr <= maxBudgetRaw)
        : rows;

    res.json({ properties: filtered });
  } catch (error) {
    console.error('GET /api/properties failed:', error);
    res.status(500).json({ error: 'Unable to load properties.' });
  }
});

app.get('/api/insurance/plans', async (req, res) => {
  try {
    const category = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const conditions = [eq(insurancePlans.isActive, true)];
    if (category) conditions.push(eq(insurancePlans.category, category));
    const rows = await db
      .select()
      .from(insurancePlans)
      .where(and(...conditions))
      .orderBy(desc(insurancePlans.isAuthorized), desc(insurancePlans.createdAt));
    res.json({ plans: rows });
  } catch (error) {
    console.error('GET /api/insurance/plans failed:', error);
    res.status(500).json({ error: 'Unable to load insurance plans.' });
  }
});

app.get('/api/affiliate/products', async (req, res) => {
  try {
    const q = typeof req.query['q'] === 'string' ? req.query['q'].trim() : '';
    const category = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const segment = typeof req.query['segment'] === 'string' ? req.query['segment'].trim() : '';
    const conditions = [eq(affiliateProducts.isActive, true)];
    if (category) conditions.push(eq(affiliateProducts.category, category));
    if (segment === 'featured') conditions.push(eq(affiliateProducts.isFeatured, true));
    if (segment === 'trending') conditions.push(eq(affiliateProducts.isTrending, true));
    if (segment === 'latest') conditions.push(eq(affiliateProducts.isLatest, true));
    if (q) {
      conditions.push(
        or(
          ilike(affiliateProducts.title, `%${q}%`),
          ilike(affiliateProducts.merchantName, `%${q}%`),
          ilike(affiliateProducts.category, `%${q}%`),
        )!,
      );
    }

    const rows = await db
      .select()
      .from(affiliateProducts)
      .where(and(...conditions))
      .orderBy(desc(affiliateProducts.isFeatured), desc(affiliateProducts.createdAt));
    res.json({ products: rows });
  } catch (error) {
    console.error('GET /api/affiliate/products failed:', error);
    res.status(500).json({ error: 'Unable to load affiliate products.' });
  }
});

app.post('/api/affiliate/products/:id/click', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid product ID.' });
    return;
  }
  try {
    const found = await db
      .select()
      .from(affiliateProducts)
      .where(and(eq(affiliateProducts.id, id), eq(affiliateProducts.isActive, true)))
      .limit(1);
    if (!found[0]) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const safeUrl = sanitizeExternalUrl(found[0].affiliateUrl);
    if (!safeUrl) {
      res.status(400).json({ error: 'Invalid affiliate destination URL.' });
      return;
    }
    const referrer = typeof req.headers.referer === 'string' ? req.headers.referer.slice(0, 250) : '';
    await Promise.all([
      db
        .update(affiliateProducts)
        .set({ clickCount: sql`${affiliateProducts.clickCount} + 1` })
        .where(eq(affiliateProducts.id, id)),
      db.insert(affiliateClicks).values({ productId: id, referrer }),
    ]);
    res.json({ affiliateUrl: safeUrl });
  } catch (error) {
    console.error('POST /api/affiliate/products/:id/click failed:', error);
    res.status(500).json({ error: 'Unable to record click.' });
  }
});

app.get('/api/partners/directory', async (req, res) => {
  try {
    const category = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const conditions = [eq(partners.agreementStatus, 'active')];
    if (category) conditions.push(eq(partners.category, category));
    // Expose strictly public business directory fields (no private emails/phones/notes)
    const rows = await db
      .select({
        id: partners.id,
        name: partners.name,
        organization: partners.organization,
        category: partners.category,
        registrationRef: partners.registrationRef,
        city: partners.city,
      })
      .from(partners)
      .where(and(...conditions))
      .orderBy(desc(partners.createdAt));
    res.json({ partners: rows });
  } catch (error) {
    console.error('GET /api/partners/directory failed:', error);
    res.status(500).json({ error: 'Unable to load partner directory.' });
  }
});

// Public enquiry submission with optional auth link + rate limiting + honeypot
app.post('/api/leads', optionalAuth, async (req: AuthRequest, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(`lead:${ip}`, 15, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many submissions. Please wait a few minutes and try again.' });
    return;
  }
  const parsed = leadCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please check the required form fields.',
    });
    return;
  }
  try {
    const created = await createLeadRecord({
      department: parsed.data.department,
      subCategory: parsed.data.subCategory,
      customerName: parsed.data.customerName,
      customerPhone: parsed.data.customerPhone,
      customerEmail: parsed.data.customerEmail,
      city: parsed.data.city,
      budgetOrAmount: parsed.data.budgetOrAmount,
      message: parsed.data.message,
      source: parsed.data.source,
      consentGiven: true,
      consentText: CONSENT_NOTICE,
      userId: req.dbUser?.id ?? null,
    });
    res.status(201).json({
      lead: {
        id: created.id,
        referralCode: created.referralCode,
        department: created.department,
        status: created.status,
      },
    });
  } catch (error) {
    console.error('POST /api/leads failed:', error);
    res.status(500).json({ error: 'Unable to submit enquiry right now.' });
  }
});

// Public partner registration (always created as pending for admin verification)
app.post('/api/partners/apply', async (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(`partner:${ip}`, 6, 15 * 60 * 1000)) {
    res.status(429).json({ error: 'Too many applications. Please try again later.' });
    return;
  }
  const parsed = partnerSchema.omit({ agreementStatus: true, userId: true }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please review your application details.',
    });
    return;
  }
  try {
    const inserted = await db
      .insert(partners)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        organization: parsed.data.organization,
        category: parsed.data.category,
        registrationRef: parsed.data.registrationRef,
        city: parsed.data.city,
        notes: parsed.data.notes,
        agreementStatus: 'pending',
      })
      .returning({
        id: partners.id,
        agreementStatus: partners.agreementStatus,
        category: partners.category,
      });
    res.status(201).json({ application: inserted[0] });
  } catch (error) {
    console.error('POST /api/partners/apply failed:', error);
    res.status(500).json({ error: 'Unable to submit partner application.' });
  }
});

// ==========================================
// AUTHENTICATED ACCOUNT & CUSTOMER ROUTES
// ==========================================
app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const partnerProfile =
      req.dbUser!.role === 'partner' || req.dbUser!.role === 'admin'
        ? await getPartnerForUser(req.dbUser!.id)
        : null;
    res.json({ user: req.dbUser, partnerProfile });
  } catch (error) {
    console.error('GET /api/auth/me failed:', error);
    res.status(500).json({ error: 'Unable to load account profile.' });
  }
});

app.put('/api/auth/profile', requireAuth, async (req: AuthRequest, res) => {
  const parsed = profileUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
    return;
  }
  try {
    const updated = await db
      .update(users)
      .set({
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        city: parsed.data.city,
        updatedAt: new Date(),
      })
      .where(eq(users.id, req.dbUser!.id))
      .returning();
    res.json({ user: updated[0] });
  } catch (error) {
    console.error('PUT /api/auth/profile failed:', error);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

app.get('/api/customer/leads', requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.dbUser!.id;
    const email = req.dbUser!.email.toLowerCase();
    const rows = await db
      .select({
        id: leads.id,
        referralCode: leads.referralCode,
        department: leads.department,
        subCategory: leads.subCategory,
        city: leads.city,
        budgetOrAmount: leads.budgetOrAmount,
        status: leads.status,
        createdAt: leads.createdAt,
        updatedAt: leads.updatedAt,
      })
      .from(leads)
      .where(
        email
          ? or(eq(leads.userId, userId), sql`lower(${leads.customerEmail}) = ${email}`)
          : eq(leads.userId, userId),
      )
      .orderBy(desc(leads.createdAt));
    res.json({ leads: rows });
  } catch (error) {
    console.error('GET /api/customer/leads failed:', error);
    res.status(500).json({ error: 'Unable to load your enquiries.' });
  }
});

app.get('/api/customer/saved', requireAuth, async (req: AuthRequest, res) => {
  try {
    const data = await getSavedItemsExpanded(req.dbUser!.id);
    res.json(data);
  } catch (error) {
    console.error('GET /api/customer/saved failed:', error);
    res.status(500).json({ error: 'Unable to load saved items.' });
  }
});

app.post('/api/customer/saved', requireAuth, async (req: AuthRequest, res) => {
  const schema = z.object({
    itemType: z.enum(['property', 'affiliate']),
    itemId: z.number().int().positive(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid item reference.' });
    return;
  }
  try {
    const result = await toggleSavedItem(req.dbUser!.id, parsed.data.itemType, parsed.data.itemId);
    res.json(result);
  } catch (error) {
    console.error('POST /api/customer/saved failed:', error);
    res.status(500).json({ error: 'Unable to update saved items.' });
  }
});

// ==========================================
// PARTNER PORTAL ROUTES (strictly scoped)
// ==========================================
app.get('/api/partner/overview', requireAuth, requireRole(['partner', 'admin']), async (req: AuthRequest, res) => {
  try {
    const partner = await getPartnerForUser(req.dbUser!.id);
    if (!partner) {
      res.status(404).json({ error: 'No active partner profile linked to this account yet.' });
      return;
    }
    const [assignedLeads, partnerCommissions] = await Promise.all([
      db
        .select({
          id: leads.id,
          referralCode: leads.referralCode,
          department: leads.department,
          subCategory: leads.subCategory,
          customerName: leads.customerName,
          customerPhone: leads.customerPhone,
          city: leads.city,
          budgetOrAmount: leads.budgetOrAmount,
          message: leads.message,
          status: leads.status,
          followUpDate: leads.followUpDate,
          followUpNotes: leads.followUpNotes,
          createdAt: leads.createdAt,
        })
        .from(leads)
        .where(eq(leads.assignedPartnerId, partner.id))
        .orderBy(desc(leads.createdAt)),
      db
        .select()
        .from(commissions)
        .where(eq(commissions.partnerId, partner.id))
        .orderBy(desc(commissions.createdAt)),
    ]);
    res.json({ partner, leads: assignedLeads, commissions: partnerCommissions });
  } catch (error) {
    console.error('GET /api/partner/overview failed:', error);
    res.status(500).json({ error: 'Unable to load partner workspace.' });
  }
});

app.patch('/api/partner/leads/:id', requireAuth, requireRole(['partner', 'admin']), async (req: AuthRequest, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid lead ID.' });
    return;
  }
  const parsed = leadUpdateSchema.omit({ assignedPartnerId: true }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid update payload.' });
    return;
  }
  try {
    const partner = await getPartnerForUser(req.dbUser!.id);
    if (!partner) {
      res.status(403).json({ error: 'No partner record linked to your account.' });
      return;
    }
    const existing = await db
      .select()
      .from(leads)
      .where(and(eq(leads.id, id), eq(leads.assignedPartnerId, partner.id)))
      .limit(1);
    if (!existing[0]) {
      res.status(404).json({ error: 'Assigned lead not found.' });
      return;
    }
    const updated = await db
      .update(leads)
      .set({
        ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
        ...(parsed.data.followUpDate !== undefined ? { followUpDate: parsed.data.followUpDate } : {}),
        ...(parsed.data.followUpNotes !== undefined ? { followUpNotes: parsed.data.followUpNotes } : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(leads.id, id), eq(leads.assignedPartnerId, partner.id)))
      .returning();
    res.json({ lead: updated[0] });
  } catch (error) {
    console.error('PATCH /api/partner/leads/:id failed:', error);
    res.status(500).json({ error: 'Unable to update assigned lead.' });
  }
});

// ==========================================
// ADMIN DASHBOARD ROUTES (admin only)
// ==========================================
const adminRouter = express.Router();
adminRouter.use(requireAuth, requireRole(['admin']));

adminRouter.get('/overview', async (_req, res) => {
  try {
    const overview = await getAdminOverview();
    res.json(overview);
  } catch (error) {
    console.error('GET /api/admin/overview failed:', error);
    res.status(500).json({ error: 'Unable to load admin overview.' });
  }
});

// Leads
adminRouter.get('/leads', async (req, res) => {
  try {
    const department = typeof req.query['department'] === 'string' ? req.query['department'].trim() : '';
    const status = typeof req.query['status'] === 'string' ? req.query['status'].trim() : '';
    const conditions = [];
    if (department) conditions.push(eq(leads.department, department));
    if (status) conditions.push(eq(leads.status, status));
    const rows =
      conditions.length > 0
        ? await db.select().from(leads).where(and(...conditions)).orderBy(desc(leads.createdAt))
        : await db.select().from(leads).orderBy(desc(leads.createdAt));
    res.json({ leads: rows });
  } catch (error) {
    console.error('GET /api/admin/leads failed:', error);
    res.status(500).json({ error: 'Unable to load leads.' });
  }
});

adminRouter.patch('/leads/:id', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid lead ID.' });
    return;
  }
  const parsed = leadUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid lead update.' });
    return;
  }
  try {
    const updated = await db
      .update(leads)
      .set({
        ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
        ...(parsed.data.assignedPartnerId !== undefined
          ? { assignedPartnerId: parsed.data.assignedPartnerId }
          : {}),
        ...(parsed.data.followUpDate !== undefined ? { followUpDate: parsed.data.followUpDate } : {}),
        ...(parsed.data.followUpNotes !== undefined ? { followUpNotes: parsed.data.followUpNotes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(leads.id, id))
      .returning();
    if (!updated[0]) {
      res.status(404).json({ error: 'Lead not found.' });
      return;
    }
    res.json({ lead: updated[0] });
  } catch (error) {
    console.error('PATCH /api/admin/leads/:id failed:', error);
    res.status(500).json({ error: 'Unable to update lead.' });
  }
});

// Finance products CRUD
adminRouter.get('/finance', async (_req, res) => {
  try {
    const rows = await db.select().from(financeProducts).orderBy(desc(financeProducts.createdAt));
    res.json({ products: rows });
  } catch {
    res.status(500).json({ error: 'Unable to load finance products.' });
  }
});

adminRouter.post('/finance', async (req, res) => {
  const parsed = financeProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid finance product.' });
    return;
  }
  try {
    const [created] = await db.insert(financeProducts).values(parsed.data).returning();
    res.status(201).json({ product: created });
  } catch {
    res.status(500).json({ error: 'Unable to create finance product.' });
  }
});

adminRouter.put('/finance/:id', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid ID.' });
    return;
  }
  const parsed = financeProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid finance product.' });
    return;
  }
  try {
    const [updated] = await db
      .update(financeProducts)
      .set(parsed.data)
      .where(eq(financeProducts.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: updated });
  } catch {
    res.status(500).json({ error: 'Unable to update finance product.' });
  }
});

adminRouter.delete('/finance/:id', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid ID.' });
    return;
  }
  try {
    await db.delete(financeProducts).where(eq(financeProducts.id, id));
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: 'Unable to delete finance product.' });
  }
});

// Properties CRUD
adminRouter.get('/properties', async (_req, res) => {
  try {
    const rows = await db.select().from(properties).orderBy(desc(properties.createdAt));
    res.json({ properties: rows });
  } catch {
    res.status(500).json({ error: 'Unable to load properties.' });
  }
});

adminRouter.post('/properties', async (req, res) => {
  const parsed = propertySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid property details.' });
    return;
  }
  try {
    const [created] = await db
      .insert(properties)
      .values({ ...parsed.data, priceInr: parsed.data.priceInr ?? null })
      .returning();
    res.status(201).json({ property: created });
  } catch {
    res.status(500).json({ error: 'Unable to create property listing.' });
  }
});

adminRouter.put('/properties/:id', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid ID.' });
    return;
  }
  const parsed = propertySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid property details.' });
    return;
  }
  try {
    const [updated] = await db
      .update(properties)
      .set({ ...parsed.data, priceInr: parsed.data.priceInr ?? null })
      .where(eq(properties.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    res.json({ property: updated });
  } catch {
    res.status(500).json({ error: 'Unable to update property listing.' });
  }
});

adminRouter.delete('/properties/:id', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid ID.' });
    return;
  }
  try {
    await db.delete(properties).where(eq(properties.id, id));
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: 'Unable to delete property.' });
  }
});

// Insurance CRUD
adminRouter.get('/insurance', async (_req, res) => {
  try {
    const rows = await db.select().from(insurancePlans).orderBy(desc(insurancePlans.createdAt));
    res.json({ plans: rows });
  } catch {
    res.status(500).json({ error: 'Unable to load insurance plans.' });
  }
});

adminRouter.post('/insurance', async (req, res) => {
  const parsed = insurancePlanSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid insurance plan.' });
    return;
  }
  try {
    const [created] = await db.insert(insurancePlans).values(parsed.data).returning();
    res.status(201).json({ plan: created });
  } catch {
    res.status(500).json({ error: 'Unable to create insurance plan.' });
  }
});

adminRouter.delete('/insurance/:id', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid ID.' });
    return;
  }
  try {
    await db.delete(insurancePlans).where(eq(insurancePlans.id, id));
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: 'Unable to delete insurance plan.' });
  }
});

// Renewals CRUD
adminRouter.get('/renewals', async (_req, res) => {
  try {
    const rows = await db.select().from(policyRenewals).orderBy(desc(policyRenewals.renewalDate));
    res.json({ renewals: rows });
  } catch {
    res.status(500).json({ error: 'Unable to load policy renewals.' });
  }
});

adminRouter.post('/renewals', async (req, res) => {
  const parsed = renewalSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid renewal entry.' });
    return;
  }
  try {
    const [created] = await db
      .insert(policyRenewals)
      .values({ ...parsed.data, leadId: parsed.data.leadId ?? null })
      .returning();
    res.status(201).json({ renewal: created });
  } catch {
    res.status(500).json({ error: 'Unable to create renewal entry.' });
  }
});

adminRouter.patch('/renewals/:id', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid ID.' });
    return;
  }
  const statusParsed = z
    .object({ reminderStatus: z.enum(['scheduled', 'contacted', 'renewed', 'lapsed']) })
    .safeParse(req.body);
  if (!statusParsed.success) {
    res.status(400).json({ error: 'Invalid renewal status.' });
    return;
  }
  try {
    const [updated] = await db
      .update(policyRenewals)
      .set({ reminderStatus: statusParsed.data.reminderStatus })
      .where(eq(policyRenewals.id, id))
      .returning();
    res.json({ renewal: updated });
  } catch {
    res.status(500).json({ error: 'Unable to update renewal status.' });
  }
});

// Affiliate products CRUD
adminRouter.get('/affiliate', async (_req, res) => {
  try {
    const rows = await db.select().from(affiliateProducts).orderBy(desc(affiliateProducts.createdAt));
    res.json({ products: rows });
  } catch {
    res.status(500).json({ error: 'Unable to load affiliate products.' });
  }
});

adminRouter.post('/affiliate', async (req, res) => {
  const parsed = affiliateProductSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid affiliate product.' });
    return;
  }
  try {
    const [created] = await db
      .insert(affiliateProducts)
      .values({
        ...parsed.data,
        originalPriceInr: parsed.data.originalPriceInr ?? null,
        currentPriceInr: parsed.data.currentPriceInr ?? null,
        discountPct: parsed.data.discountPct ?? null,
      })
      .returning();
    res.status(201).json({ product: created });
  } catch {
    res.status(500).json({ error: 'Unable to create affiliate product.' });
  }
});

adminRouter.delete('/affiliate/:id', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid ID.' });
    return;
  }
  try {
    await db.delete(affiliateProducts).where(eq(affiliateProducts.id, id));
    res.json({ deleted: true });
  } catch {
    res.status(500).json({ error: 'Unable to delete affiliate product.' });
  }
});

// Partners CRUD
adminRouter.get('/partners', async (_req, res) => {
  try {
    const rows = await db.select().from(partners).orderBy(desc(partners.createdAt));
    res.json({ partners: rows });
  } catch {
    res.status(500).json({ error: 'Unable to load partners.' });
  }
});

adminRouter.post('/partners', async (req, res) => {
  const parsed = partnerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid partner data.' });
    return;
  }
  try {
    const [created] = await db
      .insert(partners)
      .values({ ...parsed.data, userId: parsed.data.userId ?? null })
      .returning();
    if (created.agreementStatus === 'active') {
      await db
        .update(users)
        .set({ role: 'partner' })
        .where(
          and(
            sql`lower(${users.email}) = ${created.email.toLowerCase()}`,
            sql`${users.role} != 'admin'`,
          ),
        );
    }
    res.status(201).json({ partner: created });
  } catch {
    res.status(500).json({ error: 'Unable to create partner.' });
  }
});

adminRouter.patch('/partners/:id', async (req, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid ID.' });
    return;
  }
  const statusParsed = z
    .object({ agreementStatus: z.enum(['pending', 'active', 'suspended']) })
    .safeParse(req.body);
  if (!statusParsed.success) {
    res.status(400).json({ error: 'Invalid agreement status.' });
    return;
  }
  try {
    const [updated] = await db
      .update(partners)
      .set({ agreementStatus: statusParsed.data.agreementStatus })
      .where(eq(partners.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Partner not found.' });
      return;
    }
    if (updated.agreementStatus === 'active') {
      const matchedUser = await db
        .select()
        .from(users)
        .where(sql`lower(${users.email}) = ${updated.email.toLowerCase()}`)
        .limit(1);
      if (matchedUser[0]) {
        await db.update(partners).set({ userId: matchedUser[0].id }).where(eq(partners.id, updated.id));
        if (matchedUser[0].role !== 'admin') {
          await db.update(users).set({ role: 'partner' }).where(eq(users.id, matchedUser[0].id));
        }
      }
    }
    res.json({ partner: updated });
  } catch {
    res.status(500).json({ error: 'Unable to update partner status.' });
  }
});

// Commissions CRUD
adminRouter.get('/commissions', async (_req, res) => {
  try {
    const rows = await db.select().from(commissions).orderBy(desc(commissions.createdAt));
    res.json({ commissions: rows });
  } catch {
    res.status(500).json({ error: 'Unable to load commissions.' });
  }
});

adminRouter.post('/commissions', async (req: AuthRequest, res) => {
  const parsed = commissionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid commission record.' });
    return;
  }
  try {
    const [created] = await db
      .insert(commissions)
      .values({
        ...parsed.data,
        leadId: parsed.data.leadId ?? null,
        partnerId: parsed.data.partnerId ?? null,
        verifiedBy: parsed.data.verifiedBy || req.dbUser?.email || '',
      })
      .returning();
    res.status(201).json({ commission: created });
  } catch {
    res.status(500).json({ error: 'Unable to record commission.' });
  }
});

adminRouter.patch('/commissions/:id', async (req: AuthRequest, res) => {
  const id = parseId(req.params['id']);
  if (!id) {
    res.status(400).json({ error: 'Invalid ID.' });
    return;
  }
  const parsed = z
    .object({
      status: z.enum(['pending', 'approved', 'paid', 'rejected']),
      notes: z.string().trim().max(1000).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid commission status.' });
    return;
  }
  try {
    const [updated] = await db
      .update(commissions)
      .set({
        status: parsed.data.status,
        verifiedBy: req.dbUser?.email || '',
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(commissions.id, id))
      .returning();
    res.json({ commission: updated });
  } catch {
    res.status(500).json({ error: 'Unable to update commission.' });
  }
});

// Site settings management
adminRouter.put('/settings', async (req, res) => {
  const parsed = z.array(siteSettingSchema).safeParse(req.body?.settings);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid settings payload.' });
    return;
  }
  try {
    for (const item of parsed.data) {
      await db
        .insert(siteSettings)
        .values({
          settingKey: item.settingKey,
          settingValue: item.settingValue,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: siteSettings.settingKey,
          set: { settingValue: item.settingValue, updatedAt: new Date() },
        });
    }
    const stored = await getPublicSettingsMap();
    res.json({ settings: { ...DEFAULT_SETTINGS, ...stored } });
  } catch {
    res.status(500).json({ error: 'Unable to save settings.' });
  }
});

// Safe CSV exports (formula-injection protected)
adminRouter.get('/reports/export', async (req, res) => {
  const kind = req.query['type'] === 'commissions' ? 'commissions' : 'leads';
  try {
    if (kind === 'commissions') {
      const rows = await db.select().from(commissions).orderBy(desc(commissions.createdAt));
      const header = ['ID', 'Period', 'Category', 'Reference', 'Amount INR', 'Status', 'Verified By', 'Notes'].join(',');
      const lines = rows.map((r) =>
        [r.id, r.periodMonth, r.category, r.referenceLabel, r.amountInr, r.status, r.verifiedBy, r.notes]
          .map(csvCell)
          .join(','),
      );
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="commissions-report.csv"');
      res.send([header, ...lines].join('\n'));
      return;
    }

    const rows = await db.select().from(leads).orderBy(desc(leads.createdAt));
    const header = [
      'Referral Code',
      'Department',
      'Category',
      'Customer',
      'Phone',
      'Email',
      'City',
      'Budget/Amount',
      'Status',
      'Consent',
      'Created At',
    ].join(',');
    const lines = rows.map((r) =>
      [
        r.referralCode,
        r.department,
        r.subCategory,
        r.customerName,
        r.customerPhone,
        r.customerEmail,
        r.city,
        r.budgetOrAmount,
        r.status,
        r.consentGiven ? 'Yes' : 'No',
        new Date(r.createdAt).toISOString(),
      ]
        .map(csvCell)
        .join(','),
    );
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="leads-report.csv"');
    res.send([header, ...lines].join('\n'));
  } catch (error) {
    console.error('Export failed:', error);
    res.status(500).json({ error: 'Unable to export report.' });
  }
});

// Registered customers list
adminRouter.get('/customers', async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        city: users.city,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt));
    res.json({ customers: rows });
  } catch {
    res.status(500).json({ error: 'Unable to load customers.' });
  }
});

app.use('/api/admin', adminRouter);

// API 404 handler
app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// ==========================================
// VITE DEV MIDDLEWARE / PRODUCTION STATIC
// ==========================================
async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';
  const port = Number(process.env['PORT'] || 3000);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`DoonCrest Advisory server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
