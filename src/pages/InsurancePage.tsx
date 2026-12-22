import React, { useEffect, useState } from 'react';
import { INSURANCE_CATEGORIES, MEDIA_ASSETS } from '../lib/constants.ts';
import type { InsurancePlan } from '../types.ts';
import { SmartImage } from '../components/SmartImage.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';

interface InsurancePageProps {
  navigate: (path: string) => void;
}

export const InsurancePage: React.FC<InsurancePageProps> = ({ navigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [plans, setPlans] = useState<InsurancePlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const q = selectedCategory ? `?category=${encodeURIComponent(selectedCategory)}` : '';
        const res = await fetch(`/api/insurance/plans${q}`);
        const data = await res.json();
        if (active) setPlans(Array.isArray(data.plans) ? data.plans : []);
      } catch {
        if (active) setPlans([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-emerald-700">Insurance Information Desk</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F1F38] sm:text-4xl">
              Clear coverage comparison and renewal coordination
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              Review protection categories, prepare claim documentation checklists, and request
              callbacks. Only authorized insurance agents, POSPs, and licensed intermediaries may
              solicit or distribute policies under applicable IRDAI regulations.
            </p>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 lg:col-span-5">
            <SmartImage
              src={MEDIA_ASSETS.insurance}
              alt="Calm modern family living room overlooking pine hills"
              fallbackIcon="insurance"
              fallbackTitle="Insurance Support"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1F38]">
            Coverage Categories &amp; Policy Directory
          </h2>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === '' ? 'bg-[#0F1F38] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Policies
            </button>
            {INSURANCE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#0F1F38] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="mt-7">
            {loading ? (
              <div className="h-40 animate-pulse rounded-xl border border-slate-200 bg-slate-50" />
            ) : plans.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-8 text-center">
                <h3 className="text-base font-semibold text-slate-900">
                  No insurer plans published yet
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
                  Authorized policy details and insurer comparisons appear here once added via the
                  Admin Panel. Submit a quote or renewal request below to connect with an authorized
                  intermediary.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-slate-400"
                >
                  Manage Plans in Admin Panel
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {plans.map((plan) => (
                  <article
                    key={plan.id}
                    className="rounded-xl border border-slate-200 bg-white p-6 space-y-2.5"
                  >
                    <p className="text-xs text-slate-500">
                      {plan.category} · {plan.insurerName} ·{' '}
                      <span className={plan.isAuthorized ? 'text-emerald-700 font-medium' : 'text-slate-600'}>
                        {plan.isAuthorized ? 'Authorized Intermediary' : 'Informational'}
                      </span>
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#0F1F38]">
                      {plan.title}
                    </h3>
                    {plan.coverageSummary && (
                      <p className="text-sm leading-relaxed text-slate-600">{plan.coverageSummary}</p>
                    )}
                    {plan.featuresText && (
                      <p className="text-xs text-slate-700">Key terms: {plan.featuresText}</p>
                    )}
                    {plan.claimAssistanceNote && (
                      <p className="text-xs text-slate-500">
                        Claim assistance: {plan.claimAssistanceNote}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Claim Assistance Guidance */}
        <section className="grid grid-cols-1 gap-8 border-t border-slate-200 pt-12 md:grid-cols-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#0F1F38]">
              01. Before You Buy
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Review waiting periods, room-rent sub-limits, co-payment clauses, deductibles, and
              network hospital coverage directly in the insurer’s official policy brochure.
            </p>
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-[#0F1F38]">
              02. Renewal Tracking
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Avoid continuity loss on health or motor policies. Request a renewal reminder via the
              enquiry form so our desk logs your preferred renewal date securely.
            </p>
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-[#0F1F38]">
              03. Claim Assistance
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              In the event of a claim, notify the insurer or TPA directly within the stipulated
              window. We assist with general documentation checklists—never share OTPs or passwords.
            </p>
          </div>
        </section>

        <section>
          <EnquiryForm
            department="insurance"
            categories={INSURANCE_CATEGORIES}
            heading="Request Insurance Quote or Renewal Reminder"
            subheading="Share your policy category and approximate renewal timeline (optional)."
            amountLabel="Sum Insured / Vehicle Type (optional)"
            amountPlaceholder="e.g. ₹10 Lakh Family Floater or Renewal date"
            submitLabel="Submit Insurance Enquiry"
            source="insurance-page"
          />
        </section>
      </div>
    </div>
  );
};
