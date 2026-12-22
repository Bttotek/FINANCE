import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { REFERRAL_CATEGORIES } from '../lib/constants.ts';
import type { PartnerRecord } from '../types.ts';
import { EnquiryForm } from '../components/EnquiryForm.tsx';

export const ReferralsPage: React.FC = () => {
  const [directory, setDirectory] = useState<PartnerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'referral' | 'partner'>('referral');

  // Partner registration form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [category, setCategory] = useState('finance');
  const [registrationRef, setRegistrationRef] = useState('');
  const [city, setCity] = useState('Dehradun');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch('/api/partners/directory')
      .then((r) => r.json())
      .then((d) => setDirectory(Array.isArray(d.partners) ? d.partners : []))
      .catch(() => setDirectory([]))
      .finally(() => setLoading(false));
  }, []);

  const submitPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/partners/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          organization,
          category,
          registrationRef,
          city,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Please review your application fields.');
        return;
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setOrganization('');
      setRegistrationRef('');
      setNotes('');
    } catch {
      setError('Network error while submitting application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
          <p className="text-xs font-medium text-emerald-700">Referral Network &amp; Partners</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0F1F38] sm:text-4xl">
            Tracked referrals and verified partner onboarding
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Submit a referral enquiry across finance, property, insurance, education, jobs, travel,
            or digital services—or register as a partner subject to verification and agreement
            approval.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-5 py-12 sm:px-6 lg:px-8 lg:py-16">
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1F38]">
              {mode === 'referral' ? 'Submit a Referral Enquiry' : 'Partner Registration'}
            </h2>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode('referral')}
                className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
                  mode === 'referral' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Customer Referral
              </button>
              <button
                type="button"
                onClick={() => setMode('partner')}
                className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
                  mode === 'partner' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Join as Partner
              </button>
            </div>
          </div>

          <div className="mt-6">
            {mode === 'referral' ? (
              <EnquiryForm
                department="referral"
                categories={REFERRAL_CATEGORIES}
                amountLabel="Requirement / Scope (optional)"
                amountPlaceholder="e.g. Education counselling, web project, business lead"
                submitLabel="Create Tracked Referral"
                source="referral-page"
              />
            ) : submitted ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-700" />
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-slate-900">
                      Partner Application Submitted
                    </h3>
                    <p className="text-sm text-slate-700">
                      Your application is pending administrator verification. Once approved, sign in
                      with the same Google email to access your Partner Portal.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="text-sm font-medium text-[#0F1F38] underline underline-offset-4"
                    >
                      Submit another application
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form
                onSubmit={submitPartner}
                className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Business Email (used for Partner Portal sign-in) *
                    </label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Organization / Firm
                    </label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Service Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                    >
                      <option value="finance">Finance / DSA</option>
                      <option value="property">Property / RERA Agent / Builder</option>
                      <option value="insurance">Insurance (IRDAI / POSP)</option>
                      <option value="business">Business Consultancy</option>
                      <option value="ca">Chartered Accountant</option>
                      <option value="legal">Legal Advocate</option>
                      <option value="architect">Architect / Construction</option>
                      <option value="education">Education</option>
                      <option value="affiliate">Affiliate Partner</option>
                      <option value="digital">Digital Services</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Registration / License Ref (RERA, IRDAI, ICAI, Bar, DSA)
                    </label>
                    <input
                      type="text"
                      value={registrationRef}
                      onChange={(e) => setRegistrationRef(e.target.value)}
                      placeholder="Optional reference number"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-slate-700">
                      Services &amp; Coverage Area
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {error && (
                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="mt-5 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[42px] rounded-lg bg-[#0F1F38] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#162C4E] disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit Partner Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Verified Partner Directory */}
        <section>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F1F38]">
            Approved Partner Directory
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Displays only active partners approved in the Admin Panel.
          </p>
          {loading ? (
            <div className="mt-5 h-32 animate-pulse rounded-xl border border-slate-200 bg-slate-50" />
          ) : directory.length === 0 ? (
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/60 p-8 text-sm text-slate-600">
              No active partners are publicly listed yet. Approved partners appear here once verified
              by the administrator.
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {directory.map((p) => (
                <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs capitalize text-emerald-700">{p.category} · Active Partner</p>
                  <h3 className="mt-1 font-semibold text-slate-900">
                    {p.organization || p.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {p.city}
                    {p.registrationRef ? ` · Ref: ${p.registrationRef}` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
