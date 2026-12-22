import React, { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { CONSENT_NOTICE } from '../lib/constants.ts';
import { auth } from '../lib/firebase.ts';

export type EnquiryDepartment =
  | 'finance'
  | 'property'
  | 'insurance'
  | 'referral'
  | 'business'
  | 'contact'
  | 'affiliate';

interface EnquiryFormProps {
  department: EnquiryDepartment;
  categories?: readonly string[];
  defaultCategory?: string;
  heading?: string;
  subheading?: string;
  amountLabel?: string;
  amountPlaceholder?: string;
  submitLabel?: string;
  source?: string;
  compact?: boolean;
  onSuccess?: (referralCode: string) => void;
}

export const EnquiryForm: React.FC<EnquiryFormProps> = ({
  department,
  categories,
  defaultCategory = '',
  heading,
  subheading,
  amountLabel = 'Estimated Amount / Budget (optional)',
  amountPlaceholder = 'e.g. ₹10,00,000 or 2 BHK',
  submitLabel = 'Submit Enquiry',
  source = 'website',
  compact = false,
  onSuccess,
}) => {
  const [subCategory, setSubCategory] = useState(
    defaultCategory || (categories && categories.length > 0 ? categories[0] : ''),
  );
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [city, setCity] = useState('Dehradun');
  const [budgetOrAmount, setBudgetOrAmount] = useState('');
  const [message, setMessage] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(customerPhone.trim())) {
      setError('Please enter a valid contact phone number.');
      return;
    }
    if (!consentGiven) {
      setError('Please confirm the consent checkbox so our team may respond.');
      return;
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (auth.currentUser) {
        try {
          const token = await auth.currentUser.getIdToken();
          headers['Authorization'] = `Bearer ${token}`;
        } catch {
          // Proceed as guest submission if token unavailable
        }
      }
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          department,
          subCategory,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          city: city.trim() || 'Dehradun',
          budgetOrAmount: budgetOrAmount.trim(),
          message: message.trim(),
          source,
          consentGiven: true,
          website,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit your enquiry. Please try again.');
        return;
      }
      setReferralCode(data.lead?.referralCode || 'Recorded');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerEmail('');
      setBudgetOrAmount('');
      setMessage('');
      setConsentGiven(false);
      onSuccess?.(data.lead?.referralCode || '');
    } catch {
      setError('Network issue while submitting. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (referralCode) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-slate-900">Enquiry Received</h3>
            <p className="text-sm text-slate-700">
              Your request has been logged securely. Please save your tracking reference ID:
            </p>
            <p className="inline-block font-mono text-base font-semibold text-emerald-800 tabular-nums">
              {referralCode}
            </p>
            <p className="text-xs text-slate-600">
              If you are signed in, you can track progress in your Customer Dashboard. Never share
              OTPs, passwords, PAN, or Aadhaar over phone or email.
            </p>
            <button
              type="button"
              onClick={() => setReferralCode(null)}
              className="mt-2 inline-flex items-center text-sm font-medium text-navy-900 underline underline-offset-4 hover:text-emerald-700"
            >
              Submit another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-xl border border-slate-200 bg-white ${compact ? 'p-5' : 'p-6 sm:p-8'}`}
      noValidate
    >
      {(heading || subheading) && (
        <div className="mb-6 space-y-1.5">
          {heading && <h3 className="text-xl font-semibold tracking-tight text-slate-900">{heading}</h3>}
          {subheading && <p className="text-sm text-slate-600">{subheading}</p>}
        </div>
      )}

      {/* Anti-spam honeypot field */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {categories && categories.length > 0 && (
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Service Category
            </label>
            <select
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/15"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Full Name *
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/15"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Phone Number *
          </label>
          <input
            type="tel"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/15"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Email (optional)
          </label>
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/15"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">City</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Dehradun"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/15"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            {amountLabel}
          </label>
          <input
            type="text"
            value={budgetOrAmount}
            onChange={(e) => setBudgetOrAmount(e.target.value)}
            placeholder={amountPlaceholder}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/15"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Brief Requirement (do not include PAN, Aadhaar, or account numbers)
          </label>
          <textarea
            rows={compact ? 2 : 3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share basic details such as timeline, preferred locality, or product category..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-800/15"
          />
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-600">
        <input
          type="checkbox"
          checked={consentGiven}
          onChange={(e) => setConsentGiven(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
        />
        <span>{CONSENT_NOTICE}</span>
      </label>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">Free enquiry · Tracked referral ID generated</p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0F1F38] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#162C4E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F1F38] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          {submitting ? 'Submitting...' : submitLabel}
        </button>
      </div>
    </form>
  );
};
