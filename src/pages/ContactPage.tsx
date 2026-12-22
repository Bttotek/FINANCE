import React from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { EnquiryForm } from '../components/EnquiryForm.tsx';

interface ContactPageProps {
  settings: Record<string, string>;
}

export const ContactPage: React.FC<ContactPageProps> = ({ settings }) => {
  const brandName = settings['brand_name'] || 'DoonCrest Advisory';
  const whatsappDigits = (settings['whatsapp_number'] || '').replace(/[^0-9]/g, '');
  const whatsappHref =
    whatsappDigits.length >= 10
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
          `Hello ${brandName}, I have an enquiry.`,
        )}`
      : null;

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-medium text-emerald-700">Contact Us</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F1F38] sm:text-4xl">
            Reach our advisory and grievance desk
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Every enquiry receives a unique referral ID for transparent follow-up.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
        <div className="space-y-6 lg:col-span-4">
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            <div className="flex items-start gap-3 p-5">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0F1F38]" />
              <div>
                <p className="text-xs font-medium text-slate-500">Location</p>
                <p className="mt-0.5 text-sm text-slate-900">
                  {settings['office_location'] || 'Dehradun, Uttarakhand, India'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-5">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#0F1F38]" />
              <div>
                <p className="text-xs font-medium text-slate-500">Email Desk</p>
                <p className="mt-0.5 break-all text-sm text-slate-900">
                  {settings['contact_email'] || 'Configured in Admin Settings'}
                </p>
              </div>
            </div>
            {settings['contact_phone'] && (
              <div className="flex items-start gap-3 p-5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#0F1F38]" />
                <div>
                  <p className="text-xs font-medium text-slate-500">Phone</p>
                  <p className="mt-0.5 font-mono text-sm text-slate-900 tabular-nums">
                    {settings['contact_phone']}
                  </p>
                </div>
              </div>
            )}
            <div className="p-5">
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              ) : (
                <p className="text-xs text-slate-500">
                  WhatsApp direct link becomes active once a business phone number is configured in
                  Admin Settings.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 text-xs leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-900">Grievance Officer</p>
            <p className="mt-1">{settings['grievance_officer'] || `${brandName} Grievance Desk`}</p>
            <p className="mt-2">
              Do not send Aadhaar, PAN, bank statements, OTPs, or passwords via email or chat.
            </p>
          </div>
        </div>

        <div className="lg:col-span-8">
          <EnquiryForm
            department="contact"
            categories={[
              'General Enquiry',
              'Finance Enquiry',
              'Property Advisory',
              'Insurance Information',
              'Affiliate Partner Enquiry',
              'Business Referral',
              'Grievance / Data Request',
            ]}
            heading="Send a Message"
            subheading="Complete the short form below and retain your generated tracking code."
            submitLabel="Send Enquiry"
            source="contact-page"
          />
        </div>
      </div>
    </div>
  );
};
