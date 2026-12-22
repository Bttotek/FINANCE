import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { MEDIA_ASSETS } from '../lib/constants.ts';
import { SmartImage } from '../components/SmartImage.tsx';
import { FinanceCalculators } from '../components/FinanceCalculators.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';

interface HomePageProps {
  settings: Record<string, string>;
  navigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ settings, navigate }) => {
  const brandName = settings['brand_name'] || 'DoonCrest Advisory';
  const whatsappDigits = (settings['whatsapp_number'] || '').replace(/[^0-9]/g, '');
  const whatsappHref =
    whatsappDigits.length >= 10
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
          `Hello ${brandName}, I would like guidance on your services.`,
        )}`
      : null;

  const departments = [
    {
      index: '01',
      title: 'Finance Services',
      meta: 'Loans · Credit Cards · MSME',
      summary:
        'Structured loan enquiries, balance transfers, indicative EMI and eligibility calculators, and document checklists before you approach authorized lenders.',
      image: MEDIA_ASSETS.finance,
      path: '/finance',
      action: 'Explore Finance',
      fallback: 'finance' as const,
    },
    {
      index: '02',
      title: 'Property Advisory',
      meta: 'Dehradun · Uttarakhand · Buy, Sell & Rent',
      summary:
        'Residential homes, plots, villas, agricultural land, and commercial spaces with RERA verification tracking and direct owner-to-buyer coordination.',
      image: MEDIA_ASSETS.property,
      path: '/property',
      action: 'Explore Property',
      fallback: 'property' as const,
    },
    {
      index: '03',
      title: 'Insurance Support',
      meta: 'Health · Life · Motor · Commercial',
      summary:
        'Plain-language coverage guidance, renewal tracking, claim assistance checklists, and referrals to IRDAI-authorized intermediaries.',
      image: MEDIA_ASSETS.insurance,
      path: '/insurance',
      action: 'Explore Insurance',
      fallback: 'insurance' as const,
    },
    {
      index: '04',
      title: 'Affiliate Deals',
      meta: 'Tech · Hosting · Education · Home',
      summary:
        'Curated links from approved merchant programs with transparent affiliate disclosures. Zero fabricated pricing, discounts, or fake ratings.',
      image: MEDIA_ASSETS.affiliate,
      path: '/affiliate',
      action: 'Browse Deals',
      fallback: 'affiliate' as const,
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-emerald-700">
                Dehradun · Uttarakhand · Serving India
              </p>
              <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-[#0F1F38] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                Independent advisory for finance, property, and protection.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                One trustworthy desk connecting individuals and businesses with authorized loan
                partners, RERA-checked property referrals, IRDAI-compliant insurance intermediaries,
                and curated digital deals.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0F1F38] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#162C4E] whitespace-nowrap"
                >
                  Start an Enquiry
                  <ArrowRight className="h-4 w-4" />
                </button>
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-emerald-700 hover:text-emerald-800 whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-700" />
                    WhatsApp Desk
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate('/referrals')}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-800 transition-colors hover:border-[#0F1F38] whitespace-nowrap"
                  >
                    Become a Partner
                  </button>
                )}
              </div>

              <div className="mt-10 grid grid-cols-2 gap-6 border-t border-slate-200 pt-6 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-lg font-semibold text-[#0F1F38] tabular-nums">7</p>
                  <p className="mt-0.5 text-xs text-slate-600">Advisory &amp; referral verticals</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-semibold text-[#0F1F38] tabular-nums">₹0</p>
                  <p className="mt-0.5 text-xs text-slate-600">Customer enquiry fee</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="font-mono text-lg font-semibold text-emerald-700 tabular-nums">
                    Tracked
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">Unique referral ID per lead</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-72 overflow-hidden rounded-2xl bg-slate-100 sm:h-96 lg:h-full lg:min-h-[460px]">
                <SmartImage
                  src={MEDIA_ASSETS.hero}
                  alt="Modern advisory office overlooking the green foothills of Dehradun, Uttarakhand"
                  className="h-full w-full object-cover"
                  fallbackIcon="finance"
                  fallbackTitle="DoonCrest Advisory · Dehradun"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Departments */}
      <section className="bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F1F38]">
              Four core departments under one roof
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Every listing, partner connection, and referral is routed transparently with clear
              regulatory disclosures—no fabricated offers, fake testimonials, or hidden terms.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {departments.map((dept) => (
              <article
                key={dept.path}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <SmartImage
                    src={dept.image}
                    alt={dept.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    fallbackIcon={dept.fallback}
                    fallbackTitle={dept.title}
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs text-slate-500">{dept.meta}</p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-[#0F1F38]">
                    {dept.index}. {dept.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                    {dept.summary}
                  </p>
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => navigate(dept.path)}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800"
                    >
                      {dept.action}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Calculator Preview */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <FinanceCalculators />
        </div>
      </section>

      {/* Business Consultancy & Referral Network */}
      <section className="border-t border-slate-200 bg-slate-50/70 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl bg-slate-100 lg:col-span-5">
              <SmartImage
                src={MEDIA_ASSETS.business}
                alt="Minimalist strategy room for business consultancy and professional referrals"
                className="h-full min-h-[280px] w-full object-cover"
                fallbackIcon="business"
                fallbackTitle="Business Consultancy"
              />
            </div>
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-xs font-medium text-emerald-700">
                Consultancy &amp; Professional Connections
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#0F1F38]">
                Direct access to specialists without the guesswork
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Beyond finance, property, and insurance, our referral desk connects businesses and
                families in Uttarakhand with independent Chartered Accountants, advocates, registered
                valuers, architects, and digital service partners. Regulated professional advice is
                always provided solely by the respective licensed specialist.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/business-services')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F1F38] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#162C4E] whitespace-nowrap"
                >
                  View Business Services
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/referrals')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:border-[#0F1F38] whitespace-nowrap"
                >
                  Referral Partner Program
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Enquiry Capture */}
      <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0F1F38]">
              Request a callback from our advisory desk
            </h2>
            <p className="text-base leading-relaxed text-slate-600">
              Share basic requirement details and receive a unique tracking reference ID. We respect
              minimal data collection principles and never ask for sensitive identity numbers or
              banking credentials online.
            </p>
            <div className="divide-y divide-slate-200 border-t border-slate-200 pt-2 text-sm text-slate-600">
              <p className="py-3">RBI-aware lending referral process — not a bank or NBFC.</p>
              <p className="py-3">Uttarakhand RERA checks prior to facilitating property deals.</p>
              <p className="py-3">IRDAI-authorized partners only for insurance solicitation.</p>
            </div>
          </div>
          <div className="lg:col-span-7">
            <EnquiryForm
              department="contact"
              categories={[
                'Finance Enquiry',
                'Property Buying / Selling / Rental',
                'Insurance Information',
                'Business Consultancy Referral',
                'Affiliate Partner Enquiry',
                'General Question',
              ]}
              source="homepage"
              submitLabel="Request Callback"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
