import React from 'react';
import { MEDIA_ASSETS } from '../lib/constants.ts';
import { SmartImage } from '../components/SmartImage.tsx';

interface AboutPageProps {
  settings: Record<string, string>;
  navigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ settings, navigate }) => {
  const brandName = settings['brand_name'] || 'DoonCrest Advisory';
  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-medium text-emerald-700">About {brandName}</p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-[#0F1F38] sm:text-4xl">
            Built for transparent referrals in Dehradun, Uttarakhand, and across India.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            {brandName} is an independent advisory, referral, and affiliate platform created to
            simplify how individuals and local businesses discover finance information, real estate
            coordination, insurance intermediaries, professional services, and approved merchant
            deals.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          <div className="overflow-hidden rounded-xl bg-slate-100 lg:col-span-6">
            <SmartImage
              src={MEDIA_ASSETS.hero}
              alt="Dehradun advisory workspace overlooking the Himalayan foothills"
              fallbackIcon="business"
              fallbackTitle={brandName}
            />
          </div>
          <div className="flex flex-col justify-center space-y-5 lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-[#0F1F38]">Our Operating Principles</h2>
            <div className="divide-y divide-slate-200 border-t border-slate-200 text-sm text-slate-600">
              <div className="py-4">
                <p className="font-semibold text-slate-900">No Fabricated Listings or Reviews</p>
                <p className="mt-1">
                  We publish verified products, properties, and partner records only. If a directory
                  category has no verified entry yet, we say so plainly.
                </p>
              </div>
              <div className="py-4">
                <p className="font-semibold text-slate-900">Clear Regulatory Boundaries</p>
                <p className="mt-1">
                  We are not a bank, NBFC, insurer, or statutory authority. Regulated transactions
                  proceed exclusively through authorized lenders, IRDAI intermediaries, and
                  RERA-compliant counterparties.
                </p>
              </div>
              <div className="py-4">
                <p className="font-semibold text-slate-900">Minimal Data Collection</p>
                <p className="mt-1">
                  Enquiry forms never ask for Aadhaar, PAN, bank statements, OTPs, or passwords.
                  All KYC happens directly with the regulated institution.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="rounded-lg bg-[#0F1F38] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#162C4E]"
              >
                Contact Our Desk
              </button>
              <button
                type="button"
                onClick={() => navigate('/legal/disclaimer')}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:border-slate-400"
              >
                Read Regulatory Disclaimer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
