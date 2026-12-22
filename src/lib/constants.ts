export const MEDIA_ASSETS = {
  hero: '/src/assets/images/hero_dehradun_advisory_1797928135249.jpg',
  finance: '/src/assets/images/finance_advisory_desk_1797928132535.jpg',
  property: '/src/assets/images/property_dehradun_villa_1797928133392.jpg',
  insurance: '/src/assets/images/insurance_family_shield_1797928430191.jpg',
  business: '/src/assets/images/business_consultancy_meet_1797928133798.jpg',
  affiliate: '/src/assets/images/affiliate_tech_curation_1797928134280.jpg',
} as const;

export const FINANCE_CATEGORIES = [
  'Personal Loan',
  'Business Loan',
  'Home Loan',
  'Loan Against Property',
  'Car Loan',
  'Two Wheeler Loan',
  'Education Loan',
  'Credit Cards',
  'Balance Transfer',
  'Working Capital',
  'MSME Finance',
  'Banking Services',
] as const;

export const PROPERTY_CATEGORIES = [
  'Residential Properties',
  'Flats and Apartments',
  'Independent Houses',
  'Villas',
  'Residential Plots',
  'Agricultural Land',
  'Commercial Properties',
  'Shops',
  'Offices',
  'Warehouses',
  'Rental Properties',
  'Property Buying',
  'Property Selling',
  'Property Leasing',
] as const;

export const INSURANCE_CATEGORIES = [
  'Health Insurance',
  'Family Health Insurance',
  'Life Insurance',
  'Term Insurance',
  'Car Insurance',
  'Bike Insurance',
  'Travel Insurance',
  'Home Insurance',
  'Business Insurance',
  'Personal Accident Insurance',
] as const;

export const AFFILIATE_CATEGORIES = [
  'Electronics',
  'Smartphones',
  'Laptops',
  'Fashion',
  'Clothing',
  'Footwear',
  'Home Appliances',
  'Furniture',
  'Kitchen Products',
  'Beauty and Lifestyle',
  'Travel and Hotels',
  'Flight Booking',
  'Education and Online Courses',
  'Website Hosting',
  'Domains',
  'Software and SaaS',
  'Business Tools',
  'Automotive Accessories',
  'Fitness Equipment',
] as const;

export const REFERRAL_CATEGORIES = [
  'Finance Referrals',
  'Property Referrals',
  'Insurance Referrals',
  'Business Referrals',
  'Education Referrals',
  'Job Referrals',
  'Travel Referrals',
  'Professional Services',
  'Digital Services',
] as const;

export const BUSINESS_SERVICES = [
  {
    title: 'Business Finance Assistance',
    classification: 'Coordination & referral',
    summary:
      'Preparation support and referral introductions to authorized lending institutions and DSA partners for working capital, MSME, and business loans.',
  },
  {
    title: 'Documentation Assistance',
    classification: 'Information support',
    summary:
      'Guidance on standard document checklists needed before submitting directly to a bank, NBFC, insurer, or registrar. We do not collect PAN, Aadhaar, or bank statements online.',
  },
  {
    title: 'Property Valuation Coordination',
    classification: 'Referral coordination',
    summary:
      'Connecting property owners and buyers in Dehradun and Uttarakhand with independent registered valuers and surveyors prior to formal agreements.',
  },
  {
    title: 'Real Estate Consultation',
    classification: 'Advisory & referral',
    summary:
      'Neighbourhood research, RERA registration verification checklists, and buyer-seller introductions subject to applicable Uttarakhand RERA rules.',
  },
  {
    title: 'Insurance Information',
    classification: 'Educational information',
    summary:
      'Plain-language comparison frameworks for coverage terms, waiting periods, exclusions, and claim readiness. Policy solicitation occurs solely via IRDAI-authorized intermediaries.',
  },
  {
    title: 'Business Registration Partner Referrals',
    classification: 'Partner referral',
    summary:
      'Introductions to independent professionals handling GST, Udyam MSME, LLP, and Private Limited incorporation filings.',
  },
  {
    title: 'CA Services',
    classification: 'Regulated professional referral',
    summary:
      'Connections to practising Chartered Accountants for tax compliance, audits, and statutory filings. Regulated opinions come exclusively from the licensed CA.',
  },
  {
    title: 'Legal Professional Referrals',
    classification: 'Regulated professional referral',
    summary:
      'Introductions to enrolled advocates for property title diligence, drafting, and business agreements. Legal advice is delivered only by qualified counsel.',
  },
  {
    title: 'Architect and Construction Professional Referrals',
    classification: 'Partner referral',
    summary:
      'Coordinating introductions with registered architects, structural engineers, and builders for residential and commercial projects across Uttarakhand.',
  },
  {
    title: 'Digital Business Services',
    classification: 'Partner & affiliate referral',
    summary:
      'Referrals for websites, local SEO, cloud hosting, SaaS tooling, and CRM setups to help local businesses scale efficiently.',
  },
] as const;

export const FINANCE_DOC_CHECKLISTS: Record<string, string[]> = {
  'Personal Loan': [
    'Identity and address proof (submit directly to the lender)',
    'Recent salary slips or income proof',
    'Bank statement copy requested by the lender portal',
    'Active employment or business continuity proof',
  ],
  'Business Loan': [
    'Business registration certificate (GST / Udyam / Shop Act)',
    'Financial statements prepared by your CA',
    'Business bank account statements for lender verification',
    'KYC of proprietor, partners, or directors (submitted to lender only)',
  ],
  'Home Loan': [
    'Identity, address, and income documents (shared with the bank)',
    'Sale agreement or allotment letter',
    'Approved building plan and Uttarakhand RERA details where applicable',
    'Chain of title documents requested by the lender legal team',
  ],
  'Credit Cards': [
    'Identity and address proof submitted directly on the issuer page',
    'Recent income statement or ITR summary if requested by issuer',
    'Existing credit profile check performed directly by the card issuer',
  ],
};

export const DEHRADUN_LOCATIONS = [
  'Rajpur Road',
  'Sahastradhara Road',
  'Jakhan',
  'GMS Road',
  'Ballupur',
  'Mussoorie Road',
  'Dalanwala',
  'Haridwar Bypass',
  'Prem Nagar',
  'Vikasnagar',
  'Rishikesh',
  'Haridwar',
  'Haldwani',
  'Nainital',
];

export const CONSENT_NOTICE =
  'I agree to be contacted by DoonCrest Advisory regarding this enquiry and acknowledge that this platform does not collect Aadhaar, PAN, OTPs, passwords, or bank statements online.';

export const DEFAULT_SETTINGS: Record<string, string> = {
  brand_name: 'DoonCrest Advisory',
  tagline: 'Independent finance, property, insurance, referral, and affiliate platform for Uttarakhand and India.',
  whatsapp_number: '',
  contact_email: 'contact@dooncrestadvisory.example',
  contact_phone: '',
  office_location: 'Dehradun, Uttarakhand, India',
  grievance_officer: 'DoonCrest Advisory Grievance Desk',
  affiliate_disclosure:
    'Some links on this platform are affiliate links. If you click and make a qualifying purchase, we may earn a commission at no additional cost to you. Prices, discounts, and availability are controlled by the respective merchants.',
  seo_title: 'DoonCrest Advisory – Finance, Property & Insurance Platform',
  seo_description:
    'Independent advisory, referral, and affiliate platform connecting Dehradun and Uttarakhand with finance guidance, property listings, insurance support, and verified deals.',
  social_linkedin: '',
  social_instagram: '',
  social_youtube: '',
};

export const LEGAL_SECTIONS = {
  privacy: {
    title: 'Privacy Policy',
    updated: '2026',
    paragraphs: [
      'DoonCrest Advisory respects your privacy in line with applicable Indian data protection principles, including the Digital Personal Data Protection Act framework.',
      'We collect only minimal enquiry details such as your name, contact number, optional email address, city, enquiry category, and message when you voluntarily submit a form with explicit consent.',
      'We do not request, store, or process Aadhaar numbers, PAN details, bank statements, card numbers, passwords, or OTPs through any website form. Any regulated KYC or document verification occurs directly with the authorized lender, insurer, registrar, or professional.',
      'Your enquiry details are used solely to respond to your request, connect you with an appropriate verified partner if you opt in, and maintain referral tracking records. You may request access, correction, or deletion of your enquiry data by contacting our grievance desk.',
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    updated: '2026',
    paragraphs: [
      'This platform operates as an independent information, referral, and affiliate ecosystem serving Dehradun, Uttarakhand, and India.',
      'Use of calculators (such as the EMI Calculator and indicative Loan Eligibility Estimator) is strictly for educational and planning purposes. Actual loan rates, eligibility, sanctions, premiums, and property pricing are determined exclusively by the respective lenders, insurers, developers, or sellers.',
      'Users must not submit unlawful, fraudulent, or misleading information through enquiry, listing, or partner registration forms. We reserve the right to remove unverified or non-compliant submissions without prior notice.',
      'Commission or brokerage records are logged only after verified confirmation from the respective authorized partner or merchant; no estimated amount is treated as guaranteed or payable.',
    ],
  },
  disclaimer: {
    title: 'Regulatory Disclaimer',
    updated: '2026',
    paragraphs: [
      'Finance: DoonCrest Advisory is not a bank, Non-Banking Financial Company (NBFC), or credit institution. All credit approvals, interest rates, fees, and RBI-regulated lending activities are executed directly by authorized banks or NBFCs. Referral facilitation occurs strictly through approved DSA or partnership arrangements where applicable.',
      'Insurance: DoonCrest Advisory provides general informational resources and enquiry routing. Solicitation, advice, or distribution of insurance policies is conducted exclusively by IRDAI-authorized agents, POSPs, or licensed intermediaries as permitted under applicable IRDAI regulations.',
      'Property: Property listings and advisory coordination are subject to applicable Uttarakhand RERA registration and verification checks. Buyers and tenants should independently verify title deeds, RERA registration numbers, and statutory approvals before executing transactions.',
      'Professional Services: Referrals to Chartered Accountants, advocates, architects, or valuers do not constitute legal, tax, or engineering advice by DoonCrest Advisory.',
    ],
  },
  affiliate: {
    title: 'Affiliate Disclosure',
    updated: '2026',
    paragraphs: [
      'DoonCrest Advisory participates in approved affiliate marketing programs across electronics, software, hosting, education, travel, and business categories.',
      'When you follow an outbound affiliate link from our Affiliate Deals section and complete a qualifying purchase, the merchant may pay us a referral commission at no additional cost to you.',
      'We never fabricate product prices, discounts, stock availability, star ratings, or customer reviews. Because merchant pricing changes frequently, always confirm final terms, warranty, and pricing on the merchant checkout page.',
    ],
  },
  refund: {
    title: 'Refund & Cancellation Policy',
    updated: '2026',
    paragraphs: [
      'Standard website enquiries, calculators, and referral introductions made through this platform are free for customers.',
      'Any products purchased through third-party affiliate merchant links are governed exclusively by the respective merchant’s cancellation, return, and refund policies.',
      'If a permitted independent consultancy engagement carries a written fee agreement in the future, applicable refund and cancellation milestones will be stated clearly in that signed agreement prior to payment.',
    ],
  },
  grievance: {
    title: 'Contact & Grievance Information',
    updated: '2026',
    paragraphs: [
      'If you have questions about data privacy, an enquiry submission, a listed property verification status, or an affiliate disclosure, please reach out through the Contact Us form or write to our designated grievance desk email configured in site settings.',
      'All complaints receive a tracked reference ID when submitted via the platform form so follow-ups remain transparent and auditable.',
    ],
  },
} as const;
