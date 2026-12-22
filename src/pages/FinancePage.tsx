import React, { useEffect, useState } from 'react';
import { ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';
import { FINANCE_CATEGORIES, FINANCE_DOC_CHECKLISTS, MEDIA_ASSETS } from '../lib/constants.ts';
import type { FinanceProduct, PartnerRecord } from '../types.ts';
import { FinanceCalculators } from '../components/FinanceCalculators.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';
import { SmartImage } from '../components/SmartImage.tsx';
import { sanitizeExternalUrl } from '../lib/validators.ts';

interface FinancePageProps {
  navigate: (path: string) => void;
}

export const FinancePage: React.FC<FinancePageProps> = ({ navigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [products, setProducts] = useState<FinanceProduct[]>([]);
  const [partners, setPartners] = useState<PartnerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [openChecklist, setOpenChecklist] = useState<string>('Home Loan');
  const [selectedApplyCat, setSelectedApplyCat] = useState<string>('Personal Loan');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const q = selectedCategory ? `?category=${encodeURIComponent(selectedCategory)}` : '';
        const [pRes, dirRes] = await Promise.all([
          fetch(`/api/finance/products${q}`),
          fetch('/api/partners/directory?category=finance'),
        ]);
        const pData = await pRes.json();
        const dirData = await dirRes.json();
        if (active) {
          setProducts(Array.isArray(pData.products) ? pData.products : []);
          setPartners(Array.isArray(dirData.partners) ? dirData.partners : []);
        }
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  const scrollToEnquiry = (cat: string) => {
    setSelectedApplyCat(cat);
    document.getElementById('finance-enquiry-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-emerald-700">Finance Department</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F1F38] sm:text-4xl">
              Loan planning, comparisons, and referral assistance
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              We help you estimate repayments, organize standard document checklists, and connect
              with authorized lending institutions or DSA partners. We are not a bank, lender, or
              NBFC and do not make credit approval decisions.
            </p>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 lg:col-span-5">
            <SmartImage
              src={MEDIA_ASSETS.finance}
              alt="Minimalist finance planning desk"
              fallbackIcon="finance"
              fallbackTitle="Finance Advisory"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* Calculators */}
        <FinanceCalculators />

        {/* Category Filters & Comparison Directory */}
        <section>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1F38]">
                Finance Products &amp; Credit Card Directory
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Only admin-verified offerings added to the platform database appear below.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === ''
                  ? 'bg-[#0F1F38] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Categories
            </button>
            {FINANCE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[#0F1F38] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-8">
            {loading ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[1, 2].map((i) => (
                  <div key={i} className="h-44 animate-pulse rounded-xl border border-slate-200 bg-slate-50" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-8 text-center">
                <h3 className="text-base font-semibold text-slate-900">
                  No published partner products in this category yet
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                  To keep information accurate and avoid fabricated rates, products are displayed
                  only after being added and verified in the Admin Panel. You can still submit a
                  direct enquiry below for {selectedCategory || 'any finance category'}.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToEnquiry(selectedCategory || 'Personal Loan')}
                    className="rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white hover:bg-[#162C4E]"
                  >
                    Submit Finance Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-slate-400"
                  >
                    Manage in Admin Panel
                  </button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Product &amp; Provider</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Rate / Fees</th>
                      <th className="px-4 py-3">Tenure / Limit</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {products.map((p) => {
                      const extUrl = sanitizeExternalUrl(p.referralUrl);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-4">
                            <p className="font-semibold text-slate-900">{p.title}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {p.providerName}
                              {p.isVerifiedPartner ? ' · Verified Partner' : ' · Informational'}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-slate-700">{p.category}</td>
                          <td className="px-4 py-4 font-mono text-xs text-slate-800 tabular-nums">
                            {p.interestRateText || 'Per lender policy'}
                            {p.feesText ? <span className="block text-slate-500">{p.feesText}</span> : null}
                          </td>
                          <td className="px-4 py-4 font-mono text-xs text-slate-700 tabular-nums">
                            {p.tenureText || '—'}
                            {p.maxAmountText ? (
                              <span className="block text-slate-500">{p.maxAmountText}</span>
                            ) : null}
                          </td>
                          <td className="px-4 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => scrollToEnquiry(p.category)}
                                className="rounded-lg bg-[#0F1F38] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#162C4E] whitespace-nowrap"
                              >
                                Apply / Enquire
                              </button>
                              {extUrl && (
                                <a
                                  href={extUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`Visit ${p.providerName}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:text-[#0F1F38]"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* Partner Directory + Document Checklist */}
        <section className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1F38]">
              Standard Document Checklists
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Prepare these documents directly for the authorized lender portal—never upload PAN,
              Aadhaar, or bank statements on this website.
            </p>
            <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {Object.entries(FINANCE_DOC_CHECKLISTS).map(([title, items]) => {
                const isOpen = openChecklist === title;
                return (
                  <div key={title}>
                    <button
                      type="button"
                      onClick={() => setOpenChecklist(isOpen ? '' : title)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-slate-900 hover:bg-slate-50"
                    >
                      <span>{title}</span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-slate-500" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                      )}
                    </button>
                    {isOpen && (
                      <ul className="space-y-2 border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-sm text-slate-700 list-disc list-inside">
                        {items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1F38]">
              Active Finance Partners
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Verified bank, NBFC, or DSA partners approved by the administrator.
            </p>
            {partners.length === 0 ? (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/60 p-6 text-sm text-slate-600">
                No active bank or NBFC partner listings published yet. Authorized institutions and
                DSAs can apply via our{' '}
                <button
                  type="button"
                  onClick={() => navigate('/referrals')}
                  className="font-medium text-emerald-700 underline underline-offset-4"
                >
                  Partner Registration
                </button>{' '}
                page.
              </div>
            ) : (
              <div className="mt-5 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {partners.map((partner) => (
                  <div key={partner.id} className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {partner.organization || partner.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {partner.city}
                        {partner.registrationRef ? ` · Ref: ${partner.registrationRef}` : ''}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-emerald-700">Active Partner</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Enquiry Form */}
        <section id="finance-enquiry-form" className="scroll-mt-24">
          <EnquiryForm
            key={selectedApplyCat}
            department="finance"
            categories={FINANCE_CATEGORIES}
            defaultCategory={selectedApplyCat}
            heading="Submit a Finance Enquiry"
            subheading="Tell us the loan or credit card category you are exploring. A unique referral tracking ID will be generated on submission."
            amountLabel="Required Amount (optional)"
            amountPlaceholder="e.g. ₹15,00,000"
            submitLabel="Submit Finance Enquiry"
            source="finance-page"
          />
        </section>
      </div>
    </div>
  );
};
