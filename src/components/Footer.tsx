import React from 'react';
import { MessageCircle } from 'lucide-react';

interface FooterProps {
  settings: Record<string, string>;
  navigate: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, navigate }) => {
  const brandName = settings['brand_name'] || 'DoonCrest Advisory';
  const whatsappDigits = (settings['whatsapp_number'] || '').replace(/[^0-9]/g, '');
  const whatsappHref =
    whatsappDigits.length >= 10
      ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
          `Hello ${brandName}, I would like to submit an enquiry.`,
        )}`
      : null;

  return (
    <footer className="border-t border-slate-200 bg-slate-50/70">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-3">
            <p className="font-display text-lg font-bold tracking-tight text-[#0F1F38]">
              {brandName}
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              {settings['tagline'] ||
                'Independent advisory, referral, and affiliate platform serving Dehradun, Uttarakhand, and India.'}
            </p>
            <p className="text-xs text-slate-500">
              {settings['office_location'] || 'Dehradun, Uttarakhand, India'}
            </p>
            <div className="pt-2">
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-emerald-700 px-4 py-2 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-50 whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  Contact &amp; Enquiry Desk
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-medium text-slate-900">Departments</p>
            <ul className="space-y-2 text-slate-600">
              {[
                { label: 'Finance Services', path: '/finance' },
                { label: 'Property Advisory', path: '/property' },
                { label: 'Insurance Support', path: '/insurance' },
                { label: 'Affiliate Deals', path: '/affiliate' },
                { label: 'Referral Partners', path: '/referrals' },
                { label: 'Business Services', path: '/business-services' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="hover:text-[#0F1F38] hover:underline underline-offset-4"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="font-medium text-slate-900">Platform</p>
            <ul className="space-y-2 text-slate-600">
              {[
                { label: 'About Us', path: '/about' },
                { label: 'Contact Us', path: '/contact' },
                { label: 'Customer Portal', path: '/dashboard' },
                { label: 'Partner Portal', path: '/partner' },
                { label: 'Admin Panel', path: '/admin' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="hover:text-[#0F1F38] hover:underline underline-offset-4"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-medium text-slate-900">Legal &amp; Compliance</p>
            <ul className="space-y-2 text-slate-600">
              {[
                { label: 'Privacy Policy', path: '/legal/privacy' },
                { label: 'Terms & Conditions', path: '/legal/terms' },
                { label: 'Regulatory Disclaimer', path: '/legal/disclaimer' },
                { label: 'Affiliate Disclosure', path: '/legal/affiliate' },
                { label: 'Refund Policy', path: '/legal/refund' },
                { label: 'Grievance Desk', path: '/legal/grievance' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => navigate(link.path)}
                    className="hover:text-[#0F1F38] hover:underline underline-offset-4"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-200 pt-6 text-xs leading-relaxed text-slate-500 space-y-2">
          <p>
            Disclosure: {brandName} is an independent advisory, referral, and affiliate platform. We
            are not a bank, NBFC, lender, insurer, or statutory authority. Regulated lending,
            insurance solicitation (IRDAI), and property transactions (Uttarakhand RERA) occur
            exclusively through authorized institutions and registered professionals.
          </p>
          <p>
            © {new Date().getFullYear()} {brandName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
