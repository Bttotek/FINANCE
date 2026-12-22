import React from 'react';
import { LEGAL_SECTIONS } from '../lib/constants.ts';

interface LegalPageProps {
  sectionKey: keyof typeof LEGAL_SECTIONS;
  navigate: (path: string) => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ sectionKey, navigate }) => {
  const section = LEGAL_SECTIONS[sectionKey] || LEGAL_SECTIONS.privacy;
  const navItems: Array<{ key: keyof typeof LEGAL_SECTIONS; label: string }> = [
    { key: 'privacy', label: 'Privacy Policy' },
    { key: 'terms', label: 'Terms & Conditions' },
    { key: 'disclaimer', label: 'Regulatory Disclaimer' },
    { key: 'affiliate', label: 'Affiliate Disclosure' },
    { key: 'refund', label: 'Refund Policy' },
    { key: 'grievance', label: 'Grievance Information' },
  ];

  return (
    <div className="bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
        <aside className="lg:col-span-3">
          <p className="text-xs font-medium text-slate-500">Legal &amp; Compliance</p>
          <nav className="mt-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => navigate(`/legal/${item.key}`)}
                className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${
                  sectionKey === item.key
                    ? 'bg-slate-100 font-medium text-[#0F1F38]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#0F1F38]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        <article className="max-w-3xl space-y-5 lg:col-span-9">
          <p className="text-xs text-slate-500">Updated {section.updated}</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#0F1F38]">
            {section.title}
          </h1>
          <div className="space-y-4 text-base leading-relaxed text-slate-700">
            {section.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
};
