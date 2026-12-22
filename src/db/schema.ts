import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default(''),
  phone: text('phone').notNull().default(''),
  city: text('city').notNull().default('Dehradun'),
  role: text('role').notNull().default('customer'), // customer | partner | admin
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const partners = pgTable('partners', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  organization: text('organization').notNull().default(''),
  category: text('category').notNull(), // finance | property | insurance | business | affiliate | education | legal | ca | architect | digital
  registrationRef: text('registration_ref').notNull().default(''),
  agreementStatus: text('agreement_status').notNull().default('pending'), // pending | active | suspended
  city: text('city').notNull().default('Dehradun'),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const financeProducts = pgTable('finance_products', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  providerName: text('provider_name').notNull(),
  interestRateText: text('interest_rate_text').notNull().default(''),
  tenureText: text('tenure_text').notNull().default(''),
  maxAmountText: text('max_amount_text').notNull().default(''),
  feesText: text('fees_text').notNull().default(''),
  eligibilitySummary: text('eligibility_summary').notNull().default(''),
  documentChecklist: text('document_checklist').notNull().default(''),
  referralUrl: text('referral_url').notNull().default(''),
  isVerifiedPartner: boolean('is_verified_partner').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const properties = pgTable('properties', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  listingType: text('listing_type').notNull(), // buy | sell | rent
  priceInr: integer('price_inr'),
  priceLabel: text('price_label').notNull().default('Price on enquiry'),
  areaSqFt: text('area_sq_ft').notNull().default(''),
  locationArea: text('location_area').notNull(),
  city: text('city').notNull().default('Dehradun'),
  state: text('state').notNull().default('Uttarakhand'),
  reraNumber: text('rera_number').notNull().default(''),
  verificationStatus: text('verification_status').notNull().default('pending'), // pending | verified | rejected
  description: text('description').notNull().default(''),
  imageUrl: text('image_url').notNull().default(''),
  videoUrl: text('video_url').notNull().default(''),
  mapQuery: text('map_query').notNull().default(''),
  ownerName: text('owner_name').notNull().default(''),
  ownerContact: text('owner_contact').notNull().default(''),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insurancePlans = pgTable('insurance_plans', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  insurerName: text('insurer_name').notNull(),
  coverageSummary: text('coverage_summary').notNull().default(''),
  featuresText: text('features_text').notNull().default(''),
  renewalPeriodText: text('renewal_period_text').notNull().default('Annual'),
  claimAssistanceNote: text('claim_assistance_note').notNull().default(''),
  intermediaryNote: text('intermediary_note').notNull().default(''),
  isAuthorized: boolean('is_authorized').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const affiliateProducts = pgTable('affiliate_products', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  merchantName: text('merchant_name').notNull(),
  originalPriceInr: integer('original_price_inr'),
  currentPriceInr: integer('current_price_inr'),
  discountPct: integer('discount_pct'),
  affiliateUrl: text('affiliate_url').notNull(),
  imageUrl: text('image_url').notNull().default(''),
  description: text('description').notNull().default(''),
  isFeatured: boolean('is_featured').notNull().default(false),
  isTrending: boolean('is_trending').notNull().default(false),
  isLatest: boolean('is_latest').notNull().default(true),
  clickCount: integer('click_count').notNull().default(0),
  disclosureText: text('disclosure_text')
    .notNull()
    .default('Affiliate link: we may earn a commission from qualifying purchases at no extra cost to you.'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const affiliateClicks = pgTable('affiliate_clicks', {
  id: serial('id').primaryKey(),
  productId: integer('product_id')
    .references(() => affiliateProducts.id, { onDelete: 'cascade' })
    .notNull(),
  referrer: text('referrer').notNull().default(''),
  clickedAt: timestamp('clicked_at').defaultNow().notNull(),
});

export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  referralCode: text('referral_code').notNull().unique(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  assignedPartnerId: integer('assigned_partner_id').references(() => partners.id, {
    onDelete: 'set null',
  }),
  department: text('department').notNull(), // finance | property | insurance | referral | business | contact | affiliate
  subCategory: text('sub_category').notNull().default(''),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  customerEmail: text('customer_email').notNull().default(''),
  city: text('city').notNull().default('Dehradun'),
  budgetOrAmount: text('budget_or_amount').notNull().default(''),
  message: text('message').notNull().default(''),
  source: text('source').notNull().default('website'),
  status: text('status').notNull().default('new'), // new | contacted | active | converted | closed
  consentGiven: boolean('consent_given').notNull().default(false),
  consentText: text('consent_text').notNull().default(''),
  followUpDate: text('follow_up_date').notNull().default(''),
  followUpNotes: text('follow_up_notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const commissions = pgTable('commissions', {
  id: serial('id').primaryKey(),
  leadId: integer('lead_id').references(() => leads.id, { onDelete: 'set null' }),
  partnerId: integer('partner_id').references(() => partners.id, { onDelete: 'set null' }),
  category: text('category').notNull(), // referral | affiliate | property_brokerage | consultancy
  referenceLabel: text('reference_label').notNull(),
  amountInr: integer('amount_inr').notNull(),
  status: text('status').notNull().default('pending'), // pending | approved | paid | rejected
  verifiedBy: text('verified_by').notNull().default(''),
  notes: text('notes').notNull().default(''),
  periodMonth: text('period_month').notNull(), // YYYY-MM
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const savedItems = pgTable(
  'saved_items',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    itemType: text('item_type').notNull(), // property | affiliate
    itemId: integer('item_id').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('saved_items_user_type_id_idx').on(table.userId, table.itemType, table.itemId),
  ],
);

export const policyRenewals = pgTable('policy_renewals', {
  id: serial('id').primaryKey(),
  leadId: integer('lead_id').references(() => leads.id, { onDelete: 'set null' }),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  policyCategory: text('policy_category').notNull(),
  insurerName: text('insurer_name').notNull().default(''),
  renewalDate: text('renewal_date').notNull(), // YYYY-MM-DD
  reminderStatus: text('reminder_status').notNull().default('scheduled'), // scheduled | contacted | renewed | lapsed
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  settingKey: text('setting_key').notNull().unique(),
  settingValue: text('setting_value').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
