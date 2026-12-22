import { z } from 'zod';

export function isSafeHttpUrl(raw: string | undefined | null): boolean {
  if (!raw || raw.trim() === '') return true;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function sanitizeExternalUrl(raw: string | undefined | null): string | null {
  if (!raw || raw.trim() === '') return null;
  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function csvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = str.replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(trimmed) ? `'${trimmed}` : trimmed;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function formatInr(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return 'On enquiry';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

const optionalUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .optional()
  .default('')
  .refine((v) => isSafeHttpUrl(v), { message: 'URL must use http:// or https://' });

export const leadCreateSchema = z.object({
  department: z.enum([
    'finance',
    'property',
    'insurance',
    'referral',
    'business',
    'contact',
    'affiliate',
  ]),
  subCategory: z.string().trim().max(120).optional().default(''),
  customerName: z.string().trim().min(2, 'Please enter your full name').max(120),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, 'Please enter a valid contact number'),
  customerEmail: z
    .string()
    .trim()
    .max(180)
    .optional()
    .default('')
    .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: 'Please enter a valid email address',
    }),
  city: z.string().trim().max(100).optional().default('Dehradun'),
  budgetOrAmount: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  source: z.string().trim().max(80).optional().default('website'),
  consentGiven: z.literal(true, {
    message: 'Please confirm consent so we can respond to your enquiry.',
  }),
  website: z.string().max(0).optional().default(''), // honeypot field
});

export const leadUpdateSchema = z.object({
  status: z.enum(['new', 'contacted', 'active', 'converted', 'closed']).optional(),
  assignedPartnerId: z.number().int().positive().nullable().optional(),
  followUpDate: z.string().trim().max(30).optional(),
  followUpNotes: z.string().trim().max(1500).optional(),
});

export const partnerSchema = z.object({
  userId: z.number().int().positive().nullable().optional(),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  phone: z.string().trim().max(24).optional().default(''),
  organization: z.string().trim().max(160).optional().default(''),
  category: z.enum([
    'finance',
    'property',
    'insurance',
    'business',
    'affiliate',
    'education',
    'legal',
    'ca',
    'architect',
    'digital',
  ]),
  registrationRef: z.string().trim().max(120).optional().default(''),
  agreementStatus: z.enum(['pending', 'active', 'suspended']).optional().default('pending'),
  city: z.string().trim().max(100).optional().default('Dehradun'),
  notes: z.string().trim().max(1500).optional().default(''),
});

export const financeProductSchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(100),
  providerName: z.string().trim().min(2).max(140),
  interestRateText: z.string().trim().max(80).optional().default(''),
  tenureText: z.string().trim().max(80).optional().default(''),
  maxAmountText: z.string().trim().max(80).optional().default(''),
  feesText: z.string().trim().max(120).optional().default(''),
  eligibilitySummary: z.string().trim().max(1000).optional().default(''),
  documentChecklist: z.string().trim().max(1500).optional().default(''),
  referralUrl: optionalUrlSchema,
  isVerifiedPartner: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const propertySchema = z.object({
  title: z.string().trim().min(3).max(180),
  category: z.string().trim().min(2).max(100),
  listingType: z.enum(['buy', 'sell', 'rent']),
  priceInr: z.number().int().nonnegative().nullable().optional(),
  priceLabel: z.string().trim().max(80).optional().default('Price on enquiry'),
  areaSqFt: z.string().trim().max(80).optional().default(''),
  locationArea: z.string().trim().min(2).max(140),
  city: z.string().trim().max(100).optional().default('Dehradun'),
  state: z.string().trim().max(100).optional().default('Uttarakhand'),
  reraNumber: z.string().trim().max(100).optional().default(''),
  verificationStatus: z.enum(['pending', 'verified', 'rejected']).optional().default('pending'),
  description: z.string().trim().max(2500).optional().default(''),
  imageUrl: optionalUrlSchema,
  videoUrl: optionalUrlSchema,
  mapQuery: z.string().trim().max(240).optional().default(''),
  ownerName: z.string().trim().max(120).optional().default(''),
  ownerContact: z.string().trim().max(80).optional().default(''),
  isActive: z.boolean().optional().default(true),
});

export const insurancePlanSchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(100),
  insurerName: z.string().trim().min(2).max(140),
  coverageSummary: z.string().trim().max(1200).optional().default(''),
  featuresText: z.string().trim().max(1200).optional().default(''),
  renewalPeriodText: z.string().trim().max(80).optional().default('Annual'),
  claimAssistanceNote: z.string().trim().max(1000).optional().default(''),
  intermediaryNote: z.string().trim().max(500).optional().default(''),
  isAuthorized: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const affiliateProductSchema = z.object({
  title: z.string().trim().min(2).max(200),
  category: z.string().trim().min(2).max(100),
  merchantName: z.string().trim().min(2).max(120),
  originalPriceInr: z.number().int().nonnegative().nullable().optional(),
  currentPriceInr: z.number().int().nonnegative().nullable().optional(),
  discountPct: z.number().int().min(0).max(99).nullable().optional(),
  affiliateUrl: z
    .string()
    .trim()
    .url('Please enter a valid affiliate URL')
    .refine((v) => v.startsWith('https://') || v.startsWith('http://'), {
      message: 'Affiliate URL must use http:// or https://',
    }),
  imageUrl: optionalUrlSchema,
  description: z.string().trim().max(1500).optional().default(''),
  isFeatured: z.boolean().optional().default(false),
  isTrending: z.boolean().optional().default(false),
  isLatest: z.boolean().optional().default(true),
  disclosureText: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('Affiliate link: we may earn a commission on qualifying purchases at no extra cost to you.'),
  isActive: z.boolean().optional().default(true),
});

export const commissionSchema = z.object({
  leadId: z.number().int().positive().nullable().optional(),
  partnerId: z.number().int().positive().nullable().optional(),
  category: z.enum(['referral', 'affiliate', 'property_brokerage', 'consultancy']),
  referenceLabel: z.string().trim().min(2).max(160),
  amountInr: z.number().int().nonnegative(),
  status: z.enum(['pending', 'approved', 'paid', 'rejected']).optional().default('pending'),
  verifiedBy: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(1000).optional().default(''),
  periodMonth: z.string().trim().regex(/^\d{4}-\d{2}$/, 'Use YYYY-MM format'),
});

export const renewalSchema = z.object({
  leadId: z.number().int().positive().nullable().optional(),
  customerName: z.string().trim().min(2).max(120),
  customerPhone: z.string().trim().min(7).max(24),
  policyCategory: z.string().trim().min(2).max(100),
  insurerName: z.string().trim().max(120).optional().default(''),
  renewalDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  reminderStatus: z.enum(['scheduled', 'contacted', 'renewed', 'lapsed']).optional().default('scheduled'),
  notes: z.string().trim().max(1000).optional().default(''),
});

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(24).optional().default(''),
  city: z.string().trim().max(100).optional().default('Dehradun'),
});

export const siteSettingSchema = z.object({
  settingKey: z.string().trim().min(2).max(80).regex(/^[a-z0-9_]+$/),
  settingValue: z.string().trim().max(2000),
});
