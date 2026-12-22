export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  city: string;
  role: 'customer' | 'partner' | 'admin';
}

export interface PartnerRecord {
  id: number;
  userId?: number | null;
  name: string;
  email?: string;
  phone?: string;
  organization: string;
  category: string;
  registrationRef: string;
  agreementStatus?: string;
  city: string;
  notes?: string;
  createdAt?: string;
}

export interface FinanceProduct {
  id: number;
  title: string;
  category: string;
  providerName: string;
  interestRateText: string;
  tenureText: string;
  maxAmountText: string;
  feesText: string;
  eligibilitySummary: string;
  documentChecklist: string;
  referralUrl: string;
  isVerifiedPartner: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface PropertyListing {
  id: number;
  title: string;
  category: string;
  listingType: 'buy' | 'sell' | 'rent';
  priceInr: number | null;
  priceLabel: string;
  areaSqFt: string;
  locationArea: string;
  city: string;
  state: string;
  reraNumber: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  description: string;
  imageUrl: string;
  videoUrl: string;
  mapQuery: string;
  ownerName?: string;
  ownerContact?: string;
  isActive: boolean;
  createdAt: string;
}

export interface InsurancePlan {
  id: number;
  title: string;
  category: string;
  insurerName: string;
  coverageSummary: string;
  featuresText: string;
  renewalPeriodText: string;
  claimAssistanceNote: string;
  intermediaryNote: string;
  isAuthorized: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface AffiliateProduct {
  id: number;
  title: string;
  category: string;
  merchantName: string;
  originalPriceInr: number | null;
  currentPriceInr: number | null;
  discountPct: number | null;
  affiliateUrl: string;
  imageUrl: string;
  description: string;
  isFeatured: boolean;
  isTrending: boolean;
  isLatest: boolean;
  clickCount: number;
  disclosureText: string;
  isActive: boolean;
  createdAt: string;
}

export interface LeadRecord {
  id: number;
  referralCode: string;
  userId?: number | null;
  assignedPartnerId?: number | null;
  department: string;
  subCategory: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  city: string;
  budgetOrAmount: string;
  message?: string;
  source?: string;
  status: 'new' | 'contacted' | 'active' | 'converted' | 'closed';
  consentGiven?: boolean;
  followUpDate?: string;
  followUpNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CommissionRecord {
  id: number;
  leadId: number | null;
  partnerId: number | null;
  category: 'referral' | 'affiliate' | 'property_brokerage' | 'consultancy';
  referenceLabel: string;
  amountInr: number;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  verifiedBy: string;
  notes: string;
  periodMonth: string;
  createdAt: string;
}

export interface RenewalRecord {
  id: number;
  leadId: number | null;
  customerName: string;
  customerPhone: string;
  policyCategory: string;
  insurerName: string;
  renewalDate: string;
  reminderStatus: 'scheduled' | 'contacted' | 'renewed' | 'lapsed';
  notes: string;
  createdAt: string;
}

export interface AdminOverviewData {
  leads: {
    total: number;
    new: number;
    contacted: number;
    active: number;
    converted: number;
    closed: number;
  };
  affiliateClicks: number;
  affiliateProducts: number;
  propertiesCount: number;
  verifiedProperties: number;
  activePartners: number;
  commissions: {
    pending: number;
    approved: number;
    paid: number;
    rejected: number;
  };
  monthlySeries: Array<{
    month: string;
    enquiries: number;
    converted: number;
    commissionsInr: number;
  }>;
}
