import React from 'react';
import { BUSINESS_SERVICES, MEDIA_ASSETS } from '../lib/constants.ts';
import { SmartImage } from '../components/SmartImage.tsx';
import { EnquiryForm } from '../components/EnquiryForm.tsx';

export const BusinessServicesPage: React.FC = () => {
  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium text-emerald-700">Business Consultancy &amp; Coordination</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F1F38] sm:text-4xl">
              Connecting your business with verified professionals
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              We clearly distinguish between general information services, coordination support, and
              regulated professional advice. Legal, tax, valuation, insurance, and architectural
              opinions are delivered solely by licensed professionals.
            </p>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 lg:col-span-5">
            <SmartImage
              src={MEDIA_ASSETS.business}
              alt="Executive business consultancy room"
              fallbackIcon="business"
              fallbackTitle="Business Services"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {BUSINESS_SERVICES.map((service, idx) => (
            <article
              key={service.title}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <p className="text-xs text-slate-500">
                {String(idx + 1).padStart(2, '0')} · {service.classification}
              </p>
              <h2 className="mt-2 font-display text-lg font-semibold text-[#0F1F38]">
                {service.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{service.summary}</p>
            </article>
          ))}
        </section>

        <EnquiryForm
          department="business"
          categories={BUSINESS_SERVICES.map((s) => s.title)}
          heading="Request a Professional Connection"
          subheading="Tell us the service you need and our desk will coordinate an appropriate introduction."
          amountLabel="Business Type / Location (optional)"
          amountPlaceholder="e.g. Retail store, Dehradun"
          submitLabel="Submit Business Enquiry"
          source="business-services-page"
        />
      </div>
    </div>
  );
};
