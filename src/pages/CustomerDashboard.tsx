import React, { useEffect, useState } from 'react';
import { Bookmark, CheckCircle2, Trash2 } from 'lucide-react';
import type { AffiliateProduct, LeadRecord, PropertyListing, UserProfile } from '../types.ts';
import { authFetch } from '../lib/firebase.ts';
import { formatInr } from '../lib/validators.ts';

interface CustomerDashboardProps {
  user: UserProfile | null;
  onSignIn: () => void;
  onProfileUpdated: (user: UserProfile) => void;
  navigate: (path: string) => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({
  user,
  onSignIn,
  onProfileUpdated,
  navigate,
}) => {
  const [tab, setTab] = useState<'enquiries' | 'saved' | 'profile'>('enquiries');
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [savedProps, setSavedProps] = useState<PropertyListing[]>([]);
  const [savedAffs, setSavedAffs] = useState<AffiliateProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Dehradun');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.phone);
    setCity(user.city);
    setLoading(true);
    Promise.all([
      authFetch('/api/customer/leads').then((r) => r.json()),
      authFetch('/api/customer/saved').then((r) => r.json()),
    ])
      .then(([lData, sData]) => {
        setLeads(Array.isArray(lData.leads) ? lData.leads : []);
        setSavedProps(Array.isArray(sData.properties) ? sData.properties : []);
        setSavedAffs(Array.isArray(sData.affiliateProducts) ? sData.affiliateProducts : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0F1F38]">Customer Dashboard</h1>
        <p className="mt-3 text-sm text-slate-600">
          Sign in with your Google account to view your enquiry history, track referral IDs, and
          manage saved properties or deals.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-6 rounded-lg bg-[#0F1F38] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#162C4E]"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  const removeSaved = async (itemType: 'property' | 'affiliate', itemId: number) => {
    await authFetch('/api/customer/saved', {
      method: 'POST',
      body: JSON.stringify({ itemType, itemId }),
    });
    if (itemType === 'property') setSavedProps((p) => p.filter((x) => x.id !== itemId));
    else setSavedAffs((a) => a.filter((x) => x.id !== itemId));
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    const res = await authFetch('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ fullName, phone, city }),
    });
    const data = await res.json();
    if (res.ok && data.user) {
      onProfileUpdated(data.user);
      setProfileMsg('Profile saved.');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs text-slate-500">Customer Portal · {user.email}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0F1F38]">
            Welcome{user.fullName ? `, ${user.fullName}` : ''}
          </h1>
        </div>
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          {([
            { id: 'enquiries', label: 'My Enquiries' },
            { id: 'saved', label: 'Saved Items' },
            { id: 'profile', label: 'Profile' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap ${
                tab === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {tab === 'enquiries' && (
          loading ? (
            <div className="h-40 animate-pulse rounded-xl bg-slate-50" />
          ) : leads.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-8 text-center">
              <p className="text-sm font-medium text-slate-900">No enquiries linked yet</p>
              <p className="mt-1 text-sm text-slate-600">
                Submit a finance, property, insurance, or referral enquiry while signed in to track
                its status here.
              </p>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="mt-4 rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white"
              >
                New Enquiry
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Referral ID</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {leads.map((lead) => (
                    <tr key={lead.id}>
                      <td className="px-4 py-3 font-mono text-xs font-medium text-[#0F1F38] tabular-nums">
                        {lead.referralCode}
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-700">{lead.department}</td>
                      <td className="px-4 py-3 text-slate-600">{lead.subCategory || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{lead.city}</td>
                      <td className="px-4 py-3 capitalize font-medium text-emerald-700">
                        {lead.status}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                        {new Date(lead.createdAt).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {tab === 'saved' && (
          <div className="space-y-8">
            <section>
              <h2 className="text-lg font-semibold text-[#0F1F38]">Saved Properties</h2>
              {savedProps.length === 0 ? (
                <p className="mt-2 text-sm text-slate-600">No saved properties yet.</p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {savedProps.map((p) => (
                    <div key={p.id} className="flex items-start justify-between rounded-xl border border-slate-200 p-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                        <p className="text-xs text-slate-500">{p.locationArea}, {p.city}</p>
                        <p className="mt-1 font-mono text-xs font-medium text-[#0F1F38] tabular-nums">
                          {p.priceInr ? formatInr(p.priceInr) : p.priceLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSaved('property', p.id)}
                        aria-label="Remove saved property"
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="text-lg font-semibold text-[#0F1F38]">Saved Affiliate Products</h2>
              {savedAffs.length === 0 ? (
                <p className="mt-2 text-sm text-slate-600">No saved affiliate products yet.</p>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {savedAffs.map((a) => (
                    <div key={a.id} className="flex items-start justify-between rounded-xl border border-slate-200 p-4">
                      <div>
                        <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Bookmark className="h-3 w-3" />
                          {a.merchantName}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-slate-900">{a.title}</p>
                        <p className="mt-1 font-mono text-xs font-medium text-[#0F1F38] tabular-nums">
                          {a.currentPriceInr !== null ? formatInr(a.currentPriceInr) : 'Check merchant'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSaved('affiliate', a.id)}
                        aria-label="Remove saved product"
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {tab === 'profile' && (
          <form onSubmit={saveProfile} className="max-w-lg space-y-4 rounded-xl border border-slate-200 p-6">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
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
            {profileMsg && (
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {profileMsg}
              </p>
            )}
            <div>
              <button
                type="submit"
                className="rounded-lg bg-[#0F1F38] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#162C4E]"
              >
                Save Profile
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
