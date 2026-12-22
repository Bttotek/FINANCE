import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Download, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import type {
  AdminOverviewData,
  AffiliateProduct,
  CommissionRecord,
  FinanceProduct,
  InsurancePlan,
  LeadRecord,
  PartnerRecord,
  PropertyListing,
  RenewalRecord,
  UserProfile,
} from '../types.ts';
import { authFetch } from '../lib/firebase.ts';
import { formatInr } from '../lib/validators.ts';
import {
  AFFILIATE_CATEGORIES,
  FINANCE_CATEGORIES,
  INSURANCE_CATEGORIES,
  PROPERTY_CATEGORIES,
} from '../lib/constants.ts';

type AdminTab =
  | 'overview'
  | 'leads'
  | 'finance'
  | 'properties'
  | 'insurance'
  | 'affiliate'
  | 'partners'
  | 'commissions'
  | 'customers'
  | 'settings';

interface AdminDashboardProps {
  user: UserProfile | null;
  settings: Record<string, string>;
  onSignIn: () => void;
  onSettingsUpdated: (settings: Record<string, string>) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  settings,
  onSignIn,
  onSettingsUpdated,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [finance, setFinance] = useState<FinanceProduct[]>([]);
  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [insurance, setInsurance] = useState<InsurancePlan[]>([]);
  const [renewals, setRenewals] = useState<RenewalRecord[]>([]);
  const [affiliate, setAffiliate] = useState<AffiliateProduct[]>([]);
  const [partners, setPartners] = useState<PartnerRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [leadDeptFilter, setLeadDeptFilter] = useState('');

  // Quick form states
  const [finForm, setFinForm] = useState({
    title: '',
    category: FINANCE_CATEGORIES[0] as string,
    providerName: '',
    interestRateText: '',
    tenureText: '',
    maxAmountText: '',
    feesText: '',
    referralUrl: '',
    isVerifiedPartner: false,
  });

  const [propForm, setPropForm] = useState({
    title: '',
    category: PROPERTY_CATEGORIES[0] as string,
    listingType: 'buy' as 'buy' | 'sell' | 'rent',
    priceInr: '',
    priceLabel: 'Price on enquiry',
    areaSqFt: '',
    locationArea: '',
    city: 'Dehradun',
    reraNumber: '',
    verificationStatus: 'pending' as 'pending' | 'verified' | 'rejected',
    imageUrl: '',
    videoUrl: '',
    description: '',
  });

  const [insForm, setInsForm] = useState({
    title: '',
    category: INSURANCE_CATEGORIES[0] as string,
    insurerName: '',
    coverageSummary: '',
    featuresText: '',
    claimAssistanceNote: '',
    isAuthorized: false,
  });

  const [renForm, setRenForm] = useState({
    customerName: '',
    customerPhone: '',
    policyCategory: INSURANCE_CATEGORIES[0] as string,
    insurerName: '',
    renewalDate: new Date().toISOString().slice(0, 10),
  });

  const [affForm, setAffForm] = useState({
    title: '',
    category: AFFILIATE_CATEGORIES[0] as string,
    merchantName: '',
    originalPriceInr: '',
    currentPriceInr: '',
    discountPct: '',
    affiliateUrl: '',
    imageUrl: '',
    description: '',
    isFeatured: false,
    isTrending: false,
  });

  const [partnerForm, setPartnerForm] = useState({
    name: '',
    email: '',
    phone: '',
    organization: '',
    category: 'finance',
    registrationRef: '',
    city: 'Dehradun',
    agreementStatus: 'active' as 'pending' | 'active' | 'suspended',
  });

  const [commForm, setCommForm] = useState({
    category: 'referral' as 'referral' | 'affiliate' | 'property_brokerage' | 'consultancy',
    referenceLabel: '',
    amountInr: '',
    partnerId: '',
    periodMonth: new Date().toISOString().slice(0, 7),
    status: 'pending' as 'pending' | 'approved' | 'paid' | 'rejected',
    notes: '',
  });

  const [siteForm, setSiteForm] = useState<Record<string, string>>({ ...settings });

  useEffect(() => {
    setSiteForm({ ...settings });
  }, [settings]);

  const showMsg = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const loadTab = async (target: AdminTab) => {
    if (!user || user.role !== 'admin') return;
    try {
      if (target === 'overview') {
        const res = await authFetch('/api/admin/overview');
        if (res.ok) setOverview(await res.json());
      } else if (target === 'leads') {
        const [lRes, pRes] = await Promise.all([
          authFetch(`/api/admin/leads${leadDeptFilter ? `?department=${encodeURIComponent(leadDeptFilter)}` : ''}`),
          authFetch('/api/admin/partners'),
        ]);
        if (lRes.ok) setLeads((await lRes.json()).leads || []);
        if (pRes.ok) setPartners((await pRes.json()).partners || []);
      } else if (target === 'finance') {
        const res = await authFetch('/api/admin/finance');
        if (res.ok) setFinance((await res.json()).products || []);
      } else if (target === 'properties') {
        const res = await authFetch('/api/admin/properties');
        if (res.ok) setProperties((await res.json()).properties || []);
      } else if (target === 'insurance') {
        const [iRes, rRes] = await Promise.all([
          authFetch('/api/admin/insurance'),
          authFetch('/api/admin/renewals'),
        ]);
        if (iRes.ok) setInsurance((await iRes.json()).plans || []);
        if (rRes.ok) setRenewals((await rRes.json()).renewals || []);
      } else if (target === 'affiliate') {
        const res = await authFetch('/api/admin/affiliate');
        if (res.ok) setAffiliate((await res.json()).products || []);
      } else if (target === 'partners') {
        const res = await authFetch('/api/admin/partners');
        if (res.ok) setPartners((await res.json()).partners || []);
      } else if (target === 'commissions') {
        const [cRes, pRes] = await Promise.all([
          authFetch('/api/admin/commissions'),
          authFetch('/api/admin/partners'),
        ]);
        if (cRes.ok) setCommissions((await cRes.json()).commissions || []);
        if (pRes.ok) setPartners((await pRes.json()).partners || []);
      } else if (target === 'customers') {
        const res = await authFetch('/api/admin/customers');
        if (res.ok) setCustomers((await res.json()).customers || []);
      }
    } catch {
      showMsg('err', 'Unable to load section data.');
    }
  };

  useEffect(() => {
    loadTab(tab);
  }, [tab, user, leadDeptFilter]);

  const downloadCsv = async (type: 'leads' | 'commissions') => {
    try {
      const res = await authFetch(`/api/admin/reports/export?type=${type}`);
      if (!res.ok) {
        showMsg('err', 'Export failed.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-report.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      showMsg('err', 'Export failed.');
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0F1F38]">Admin Panel</h1>
        <p className="mt-3 text-sm text-slate-600">
          Sign in with your verified administrator Google account to manage listings, leads,
          partners, commissions, and site settings.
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

  if (user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0F1F38]">Restricted Area</h1>
        <p className="mt-3 text-sm text-slate-600">
          Your account ({user.email}) is signed in with role <span className="font-medium">{user.role}</span>.
          Admin access is reserved strictly for verified administrators.
        </p>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'leads', label: 'Leads & Referrals' },
    { id: 'finance', label: 'Finance' },
    { id: 'properties', label: 'Properties' },
    { id: 'insurance', label: 'Insurance' },
    { id: 'affiliate', label: 'Affiliate' },
    { id: 'partners', label: 'Partners' },
    { id: 'commissions', label: 'Commissions' },
    { id: 'customers', label: 'Customers & Reports' },
    { id: 'settings', label: 'Website Settings' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-5 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs text-slate-500">Administration · {user.email}</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F1F38] sm:text-3xl">
            Platform Management Console
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => downloadCsv('leads')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export Leads CSV
          </button>
          <button
            type="button"
            onClick={() => downloadCsv('commissions')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            Export Commissions CSV
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-4 flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {feedback.text}
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-1.5 border-b border-slate-200 pb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              tab === t.id
                ? 'bg-[#0F1F38] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {/* A. OVERVIEW */}
        {tab === 'overview' && overview && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                { label: 'Total Enquiries', value: overview.leads.total },
                { label: 'New Leads', value: overview.leads.new },
                { label: 'Active Leads', value: overview.leads.active + overview.leads.contacted },
                { label: 'Converted Leads', value: overview.leads.converted },
                { label: 'Affiliate Clicks', value: overview.affiliateClicks },
                { label: 'Active Partners', value: overview.activePartners },
                { label: 'Verified Properties', value: `${overview.verifiedProperties}/${overview.propertiesCount}` },
                { label: 'Verified Paid Commission', value: formatInr(overview.commissions.paid) },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs text-slate-500">{stat.label}</p>
                  <p className="mt-1 font-mono text-2xl font-semibold text-[#0F1F38] tabular-nums">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-semibold text-[#0F1F38]">Monthly Enquiries &amp; Conversions</h2>
              {overview.monthlySeries.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">
                  No enquiries recorded yet. Chart populates automatically as leads arrive.
                </p>
              ) : (
                <div className="mt-4 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.monthlySeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="enquiries" name="Enquiries" fill="#0F1F38" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="converted" name="Converted" fill="#059669" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        )}

        {/* B. LEADS & REFERRALS */}
        {tab === 'leads' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-[#0F1F38]">Leads &amp; Referral Tracking</h2>
              <select
                value={leadDeptFilter}
                onChange={(e) => setLeadDeptFilter(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="">All Departments</option>
                <option value="finance">Finance</option>
                <option value="property">Property</option>
                <option value="insurance">Insurance</option>
                <option value="referral">Referral</option>
                <option value="business">Business</option>
                <option value="contact">Contact</option>
              </select>
            </div>
            {leads.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-sm text-slate-600">
                No enquiries recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-3">Referral ID</th>
                      <th className="px-3 py-3">Customer</th>
                      <th className="px-3 py-3">Department</th>
                      <th className="px-3 py-3">City / Budget</th>
                      <th className="px-3 py-3">Assign Partner</th>
                      <th className="px-3 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {leads.map((lead) => (
                      <tr key={lead.id}>
                        <td className="px-3 py-3 font-mono font-medium tabular-nums">
                          {lead.referralCode}
                        </td>
                        <td className="px-3 py-3">
                          <p className="font-medium text-slate-900">{lead.customerName}</p>
                          <p className="font-mono text-slate-500 tabular-nums">{lead.customerPhone}</p>
                        </td>
                        <td className="px-3 py-3 capitalize">
                          {lead.department}
                          <span className="block text-slate-500">{lead.subCategory}</span>
                        </td>
                        <td className="px-3 py-3">
                          {lead.city}
                          <span className="block text-slate-500">{lead.budgetOrAmount || '—'}</span>
                        </td>
                        <td className="px-3 py-3">
                          <select
                            value={lead.assignedPartnerId ?? ''}
                            onChange={async (e) => {
                              const pid = e.target.value ? Number(e.target.value) : null;
                              const res = await authFetch(`/api/admin/leads/${lead.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ assignedPartnerId: pid }),
                              });
                              if (res.ok) {
                                setLeads((prev) =>
                                  prev.map((l) =>
                                    l.id === lead.id ? { ...l, assignedPartnerId: pid } : l,
                                  ),
                                );
                                showMsg('ok', 'Partner assignment updated.');
                              }
                            }}
                            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                          >
                            <option value="">Unassigned</option>
                            {partners.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.organization || p.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-3">
                          <select
                            value={lead.status}
                            onChange={async (e) => {
                              const status = e.target.value as LeadRecord['status'];
                              const res = await authFetch(`/api/admin/leads/${lead.id}`, {
                                method: 'PATCH',
                                body: JSON.stringify({ status }),
                              });
                              if (res.ok) {
                                setLeads((prev) =>
                                  prev.map((l) => (l.id === lead.id ? { ...l, status } : l)),
                                );
                                showMsg('ok', 'Lead status updated.');
                              }
                            }}
                            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="active">Active</option>
                            <option value="converted">Converted</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* C. FINANCE */}
        {tab === 'finance' && (
          <div className="space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await authFetch('/api/admin/finance', {
                  method: 'POST',
                  body: JSON.stringify(finForm),
                });
                const data = await res.json();
                if (res.ok) {
                  setFinance((prev) => [data.product, ...prev]);
                  setFinForm({
                    title: '',
                    category: FINANCE_CATEGORIES[0],
                    providerName: '',
                    interestRateText: '',
                    tenureText: '',
                    maxAmountText: '',
                    feesText: '',
                    referralUrl: '',
                    isVerifiedPartner: false,
                  });
                  showMsg('ok', 'Finance product added.');
                } else showMsg('err', data.error || 'Failed to add product.');
              }}
              className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:grid-cols-3"
            >
              <input required placeholder="Product Title *" value={finForm.title} onChange={(e) => setFinForm({ ...finForm, title: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <select value={finForm.category} onChange={(e) => setFinForm({ ...finForm, category: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                {FINANCE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input required placeholder="Bank / NBFC Provider *" value={finForm.providerName} onChange={(e) => setFinForm({ ...finForm, providerName: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input placeholder="Interest Rate (verified text)" value={finForm.interestRateText} onChange={(e) => setFinForm({ ...finForm, interestRateText: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input placeholder="Tenure (e.g. Up to 20 yrs)" value={finForm.tenureText} onChange={(e) => setFinForm({ ...finForm, tenureText: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input placeholder="Max Amount" value={finForm.maxAmountText} onChange={(e) => setFinForm({ ...finForm, maxAmountText: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input placeholder="Processing Fees" value={finForm.feesText} onChange={(e) => setFinForm({ ...finForm, feesText: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input placeholder="Official Referral URL (https://...)" value={finForm.referralUrl} onChange={(e) => setFinForm({ ...finForm, referralUrl: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input type="checkbox" checked={finForm.isVerifiedPartner} onChange={(e) => setFinForm({ ...finForm, isVerifiedPartner: e.target.checked })} />
                Verified Partner
              </label>
              <div className="sm:col-span-3 flex justify-end">
                <button type="submit" className="rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white">Add Finance Product</button>
              </div>
            </form>

            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {finance.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">No finance products added yet.</p>
              ) : (
                finance.map((f) => (
                  <div key={f.id} className="flex items-center justify-between px-5 py-4 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{f.title}</p>
                      <p className="text-xs text-slate-500">{f.providerName} · {f.category} {f.interestRateText ? `· ${f.interestRateText}` : ''}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/finance/${f.id}`, { method: 'DELETE' });
                        setFinance((prev) => prev.filter((x) => x.id !== f.id));
                      }}
                      className="p-2 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* D. PROPERTIES */}
        {tab === 'properties' && (
          <div className="space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await authFetch('/api/admin/properties', {
                  method: 'POST',
                  body: JSON.stringify({
                    ...propForm,
                    priceInr: propForm.priceInr ? Number(propForm.priceInr) : null,
                  }),
                });
                const data = await res.json();
                if (res.ok) {
                  setProperties((prev) => [data.property, ...prev]);
                  setPropForm({
                    title: '',
                    category: PROPERTY_CATEGORIES[0],
                    listingType: 'buy',
                    priceInr: '',
                    priceLabel: 'Price on enquiry',
                    areaSqFt: '',
                    locationArea: '',
                    city: 'Dehradun',
                    reraNumber: '',
                    verificationStatus: 'pending',
                    imageUrl: '',
                    videoUrl: '',
                    description: '',
                  });
                  showMsg('ok', 'Property listing added.');
                } else showMsg('err', data.error || 'Failed to save listing.');
              }}
              className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:grid-cols-3"
            >
              <input required placeholder="Property Title *" value={propForm.title} onChange={(e) => setPropForm({ ...propForm, title: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <select value={propForm.category} onChange={(e) => setPropForm({ ...propForm, category: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                {PROPERTY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={propForm.listingType} onChange={(e) => setPropForm({ ...propForm, listingType: e.target.value as 'buy' | 'sell' | 'rent' })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="buy">For Sale / Buy</option>
                <option value="rent">For Rent / Lease</option>
                <option value="sell">Owner Listing</option>
              </select>
              <input required placeholder="Locality (e.g. Jakhan) *" value={propForm.locationArea} onChange={(e) => setPropForm({ ...propForm, locationArea: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input type="number" placeholder="Price INR (optional)" value={propForm.priceInr} onChange={(e) => setPropForm({ ...propForm, priceInr: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input placeholder="Area (e.g. 1800 sq ft)" value={propForm.areaSqFt} onChange={(e) => setPropForm({ ...propForm, areaSqFt: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input placeholder="Uttarakhand RERA Number" value={propForm.reraNumber} onChange={(e) => setPropForm({ ...propForm, reraNumber: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <select value={propForm.verificationStatus} onChange={(e) => setPropForm({ ...propForm, verificationStatus: e.target.value as 'pending' | 'verified' | 'rejected' })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="pending">Verification Pending</option>
                <option value="verified">Verification Checked</option>
                <option value="rejected">Rejected</option>
              </select>
              <input placeholder="Image URL (https://...)" value={propForm.imageUrl} onChange={(e) => setPropForm({ ...propForm, imageUrl: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input placeholder="Video URL (https://...)" value={propForm.videoUrl} onChange={(e) => setPropForm({ ...propForm, videoUrl: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-3" />
              <textarea rows={2} placeholder="Verified property description" value={propForm.description} onChange={(e) => setPropForm({ ...propForm, description: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-3" />
              <div className="sm:col-span-3 flex justify-end">
                <button type="submit" className="rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white">Add Property</button>
              </div>
            </form>

            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {properties.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">No properties listed yet.</p>
              ) : (
                properties.map((p) => (
                  <div key={p.id} className="flex items-center justify-between px-5 py-4 text-sm">
                    <div>
                      <p className="font-medium text-slate-900">{p.title}</p>
                      <p className="text-xs text-slate-500">
                        {p.locationArea}, {p.city} · {p.verificationStatus} {p.reraNumber ? `· RERA: ${p.reraNumber}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await authFetch(`/api/admin/properties/${p.id}`, { method: 'DELETE' });
                        setProperties((prev) => prev.filter((x) => x.id !== p.id));
                      }}
                      className="p-2 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* E. INSURANCE & RENEWALS */}
        {tab === 'insurance' && (
          <div className="space-y-10">
            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-[#0F1F38]">Insurance Plans</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/insurance', {
                    method: 'POST',
                    body: JSON.stringify(insForm),
                  });
                  const data = await res.json();
                  if (res.ok) {
                    setInsurance((prev) => [data.plan, ...prev]);
                    setInsForm({ title: '', category: INSURANCE_CATEGORIES[0], insurerName: '', coverageSummary: '', featuresText: '', claimAssistanceNote: '', isAuthorized: false });
                    showMsg('ok', 'Insurance plan added.');
                  } else showMsg('err', data.error || 'Failed.');
                }}
                className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:grid-cols-3"
              >
                <input required placeholder="Plan Title *" value={insForm.title} onChange={(e) => setInsForm({ ...insForm, title: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                <select value={insForm.category} onChange={(e) => setInsForm({ ...insForm, category: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  {INSURANCE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <input required placeholder="Insurer Name *" value={insForm.insurerName} onChange={(e) => setInsForm({ ...insForm, insurerName: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                <input placeholder="Coverage Summary" value={insForm.coverageSummary} onChange={(e) => setInsForm({ ...insForm, coverageSummary: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2" />
                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={insForm.isAuthorized} onChange={(e) => setInsForm({ ...insForm, isAuthorized: e.target.checked })} />
                  IRDAI Authorized Distribution
                </label>
                <div className="sm:col-span-3 flex justify-end">
                  <button type="submit" className="rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white">Add Plan</button>
                </div>
              </form>
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {insurance.length === 0 ? <p className="p-5 text-sm text-slate-500">No plans published.</p> : insurance.map((p) => (
                  <div key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <span>{p.title} · <span className="text-slate-500">{p.insurerName}</span></span>
                    <button type="button" onClick={async () => { await authFetch(`/api/admin/insurance/${p.id}`, { method: 'DELETE' }); setInsurance((prev) => prev.filter((x) => x.id !== p.id)); }} className="text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-lg font-semibold text-[#0F1F38]">Policy Renewal Reminders</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await authFetch('/api/admin/renewals', { method: 'POST', body: JSON.stringify(renForm) });
                  const data = await res.json();
                  if (res.ok) {
                    setRenewals((prev) => [data.renewal, ...prev]);
                    setRenForm({ customerName: '', customerPhone: '', policyCategory: INSURANCE_CATEGORIES[0], insurerName: '', renewalDate: new Date().toISOString().slice(0, 10) });
                    showMsg('ok', 'Renewal reminder scheduled.');
                  }
                }}
                className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:grid-cols-5"
              >
                <input required placeholder="Customer *" value={renForm.customerName} onChange={(e) => setRenForm({ ...renForm, customerName: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                <input required placeholder="Phone *" value={renForm.customerPhone} onChange={(e) => setRenForm({ ...renForm, customerPhone: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                <select value={renForm.policyCategory} onChange={(e) => setRenForm({ ...renForm, policyCategory: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                  {INSURANCE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <input required type="date" value={renForm.renewalDate} onChange={(e) => setRenForm({ ...renForm, renewalDate: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
                <button type="submit" className="rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white">Add Reminder</button>
              </form>
              <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
                {renewals.length === 0 ? <p className="p-5 text-sm text-slate-500">No renewal reminders scheduled.</p> : renewals.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                    <span>{r.customerName} · {r.policyCategory} · <span className="font-mono text-xs tabular-nums">{r.renewalDate}</span></span>
                    <select value={r.reminderStatus} onChange={async (e) => {
                      const reminderStatus = e.target.value as RenewalRecord['reminderStatus'];
                      await authFetch(`/api/admin/renewals/${r.id}`, { method: 'PATCH', body: JSON.stringify({ reminderStatus }) });
                      setRenewals((prev) => prev.map((x) => (x.id === r.id ? { ...x, reminderStatus } : x)));
                    }} className="rounded border border-slate-300 bg-white px-2 py-1 text-xs">
                      <option value="scheduled">Scheduled</option>
                      <option value="contacted">Contacted</option>
                      <option value="renewed">Renewed</option>
                      <option value="lapsed">Lapsed</option>
                    </select>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* F. AFFILIATE */}
        {tab === 'affiliate' && (
          <div className="space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await authFetch('/api/admin/affiliate', {
                  method: 'POST',
                  body: JSON.stringify({
                    ...affForm,
                    originalPriceInr: affForm.originalPriceInr ? Number(affForm.originalPriceInr) : null,
                    currentPriceInr: affForm.currentPriceInr ? Number(affForm.currentPriceInr) : null,
                    discountPct: affForm.discountPct ? Number(affForm.discountPct) : null,
                  }),
                });
                const data = await res.json();
                if (res.ok) {
                  setAffiliate((prev) => [data.product, ...prev]);
                  setAffForm({ title: '', category: AFFILIATE_CATEGORIES[0], merchantName: '', originalPriceInr: '', currentPriceInr: '', discountPct: '', affiliateUrl: '', imageUrl: '', description: '', isFeatured: false, isTrending: false });
                  showMsg('ok', 'Affiliate product added.');
                } else showMsg('err', data.error || 'Failed to add product.');
              }}
              className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:grid-cols-3"
            >
              <input required placeholder="Product Title *" value={affForm.title} onChange={(e) => setAffForm({ ...affForm, title: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <select value={affForm.category} onChange={(e) => setAffForm({ ...affForm, category: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                {AFFILIATE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input required placeholder="Approved Merchant Name *" value={affForm.merchantName} onChange={(e) => setAffForm({ ...affForm, merchantName: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input required placeholder="Affiliate URL (https://...) *" value={affForm.affiliateUrl} onChange={(e) => setAffForm({ ...affForm, affiliateUrl: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2" />
              <input placeholder="Image URL (https://...)" value={affForm.imageUrl} onChange={(e) => setAffForm({ ...affForm, imageUrl: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input type="number" placeholder="Current Price INR (verified)" value={affForm.currentPriceInr} onChange={(e) => setAffForm({ ...affForm, currentPriceInr: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input type="number" placeholder="Original Price INR (optional)" value={affForm.originalPriceInr} onChange={(e) => setAffForm({ ...affForm, originalPriceInr: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input type="number" placeholder="Discount % (optional)" value={affForm.discountPct} onChange={(e) => setAffForm({ ...affForm, discountPct: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <div className="flex items-center gap-4 text-xs sm:col-span-2">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={affForm.isFeatured} onChange={(e) => setAffForm({ ...affForm, isFeatured: e.target.checked })} /> Featured</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={affForm.isTrending} onChange={(e) => setAffForm({ ...affForm, isTrending: e.target.checked })} /> Trending</label>
              </div>
              <div className="flex justify-end">
                <button type="submit" className="rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white">Add Affiliate Deal</button>
              </div>
            </form>

            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {affiliate.length === 0 ? <p className="p-6 text-sm text-slate-500">No affiliate products added yet.</p> : affiliate.map((a) => (
                <div key={a.id} className="flex items-center justify-between px-5 py-4 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{a.title}</p>
                    <p className="text-xs text-slate-500">
                      {a.merchantName} · {a.category} · <span className="font-mono tabular-nums">{a.clickCount} clicks</span>
                    </p>
                  </div>
                  <button type="button" onClick={async () => { await authFetch(`/api/admin/affiliate/${a.id}`, { method: 'DELETE' }); setAffiliate((prev) => prev.filter((x) => x.id !== a.id)); }} className="text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* G. PARTNERS */}
        {tab === 'partners' && (
          <div className="space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await authFetch('/api/admin/partners', { method: 'POST', body: JSON.stringify(partnerForm) });
                const data = await res.json();
                if (res.ok) {
                  setPartners((prev) => [data.partner, ...prev]);
                  setPartnerForm({ name: '', email: '', phone: '', organization: '', category: 'finance', registrationRef: '', city: 'Dehradun', agreementStatus: 'active' });
                  showMsg('ok', 'Partner saved.');
                } else showMsg('err', data.error || 'Failed.');
              }}
              className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:grid-cols-3"
            >
              <input required placeholder="Partner Name *" value={partnerForm.name} onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input required type="email" placeholder="Partner Google Email *" value={partnerForm.email} onChange={(e) => setPartnerForm({ ...partnerForm, email: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input placeholder="Organization" value={partnerForm.organization} onChange={(e) => setPartnerForm({ ...partnerForm, organization: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <select value={partnerForm.category} onChange={(e) => setPartnerForm({ ...partnerForm, category: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="finance">Finance</option><option value="property">Property</option><option value="insurance">Insurance</option><option value="business">Business</option><option value="ca">CA</option><option value="legal">Legal</option><option value="architect">Architect</option><option value="affiliate">Affiliate</option><option value="education">Education</option><option value="digital">Digital</option>
              </select>
              <input placeholder="RERA / IRDAI / Registration Ref" value={partnerForm.registrationRef} onChange={(e) => setPartnerForm({ ...partnerForm, registrationRef: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <button type="submit" className="rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white">Add Partner</button>
            </form>

            <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {partners.length === 0 ? <p className="p-6 text-sm text-slate-500">No partners registered yet.</p> : partners.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{p.organization || p.name} <span className="text-xs font-normal text-slate-500">({p.email})</span></p>
                    <p className="text-xs capitalize text-slate-500">{p.category} · {p.city} {p.registrationRef ? `· ${p.registrationRef}` : ''}</p>
                  </div>
                  <select value={p.agreementStatus} onChange={async (e) => {
                    const agreementStatus = e.target.value as 'pending' | 'active' | 'suspended';
                    const res = await authFetch(`/api/admin/partners/${p.id}`, { method: 'PATCH', body: JSON.stringify({ agreementStatus }) });
                    if (res.ok) {
                      setPartners((prev) => prev.map((x) => (x.id === p.id ? { ...x, agreementStatus } : x)));
                      showMsg('ok', 'Partner agreement status updated.');
                    }
                  }} className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs">
                    <option value="pending">Pending</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* H. COMMISSIONS */}
        {tab === 'commissions' && (
          <div className="space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await authFetch('/api/admin/commissions', {
                  method: 'POST',
                  body: JSON.stringify({
                    ...commForm,
                    amountInr: Number(commForm.amountInr || 0),
                    partnerId: commForm.partnerId ? Number(commForm.partnerId) : null,
                  }),
                });
                const data = await res.json();
                if (res.ok) {
                  setCommissions((prev) => [data.commission, ...prev]);
                  setCommForm({ category: 'referral', referenceLabel: '', amountInr: '', partnerId: '', periodMonth: new Date().toISOString().slice(0, 7), status: 'pending', notes: '' });
                  showMsg('ok', 'Commission record created.');
                } else showMsg('err', data.error || 'Failed.');
              }}
              className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:grid-cols-3"
            >
              <select value={commForm.category} onChange={(e) => setCommForm({ ...commForm, category: e.target.value as CommissionRecord['category'] })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="referral">Referral Commission</option>
                <option value="affiliate">Affiliate Commission</option>
                <option value="property_brokerage">Property Brokerage</option>
                <option value="consultancy">Consultancy Fee</option>
              </select>
              <input required placeholder="Reference Label *" value={commForm.referenceLabel} onChange={(e) => setCommForm({ ...commForm, referenceLabel: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <input required type="number" min={0} placeholder="Amount INR *" value={commForm.amountInr} onChange={(e) => setCommForm({ ...commForm, amountInr: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <select value={commForm.partnerId} onChange={(e) => setCommForm({ ...commForm, partnerId: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="">No Partner Linked</option>
                {partners.map((p) => <option key={p.id} value={p.id}>{p.organization || p.name}</option>)}
              </select>
              <input required placeholder="Month YYYY-MM" value={commForm.periodMonth} onChange={(e) => setCommForm({ ...commForm, periodMonth: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
              <button type="submit" className="rounded-lg bg-[#0F1F38] px-4 py-2 text-xs font-medium text-white">Log Verified Record</button>
            </form>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <tr><th className="px-4 py-3">Month</th><th className="px-4 py-3">Reference</th><th className="px-4 py-3">Category</th><th className="px-4 py-3 text-right">Amount</th><th className="px-4 py-3">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {commissions.length === 0 ? <tr><td colSpan={5} className="px-4 py-6 text-slate-500">No commission records yet.</td></tr> : commissions.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">{c.periodMonth}</td>
                      <td className="px-4 py-3">{c.referenceLabel}</td>
                      <td className="px-4 py-3 capitalize text-slate-600">{c.category.replace('_', ' ')}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">{formatInr(c.amountInr)}</td>
                      <td className="px-4 py-3">
                        <select value={c.status} onChange={async (e) => {
                          const status = e.target.value as CommissionRecord['status'];
                          const res = await authFetch(`/api/admin/commissions/${c.id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
                          if (res.ok) setCommissions((prev) => prev.map((x) => (x.id === c.id ? { ...x, status } : x)));
                        }} className="rounded border border-slate-300 bg-white px-2 py-1 text-xs">
                          <option value="pending">Pending</option><option value="approved">Approved</option><option value="paid">Paid</option><option value="rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* I. CUSTOMERS */}
        {tab === 'customers' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-[#0F1F38]">Registered Accounts</h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                  <tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">City</th><th className="px-4 py-3">Role</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-medium text-slate-900">{c.fullName || '—'}</td>
                      <td className="px-4 py-3 text-slate-600">{c.email}</td>
                      <td className="px-4 py-3 text-slate-600">{c.city}</td>
                      <td className="px-4 py-3 capitalize font-medium text-[#0F1F38]">{c.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* J. SETTINGS */}
        {tab === 'settings' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const entries = Object.entries(siteForm).map(([settingKey, settingValue]) => ({
                settingKey,
                settingValue: String(settingValue ?? ''),
              }));
              const res = await authFetch('/api/admin/settings', {
                method: 'PUT',
                body: JSON.stringify({ settings: entries }),
              });
              const data = await res.json();
              if (res.ok && data.settings) {
                onSettingsUpdated(data.settings);
                showMsg('ok', 'Website settings saved.');
              } else showMsg('err', data.error || 'Could not save settings.');
            }}
            className="max-w-3xl space-y-4 rounded-xl border border-slate-200 bg-white p-6"
          >
            {[
              { key: 'brand_name', label: 'Brand Name' },
              { key: 'whatsapp_number', label: 'WhatsApp Business Number (with country code, e.g. 9198XXXXXXXX)' },
              { key: 'contact_email', label: 'Public Contact / Grievance Email' },
              { key: 'contact_phone', label: 'Public Contact Phone' },
              { key: 'office_location', label: 'Office Location' },
              { key: 'grievance_officer', label: 'Grievance Desk / Officer Name' },
              { key: 'seo_title', label: 'Homepage SEO Title' },
              { key: 'seo_description', label: 'Homepage SEO Meta Description' },
              { key: 'affiliate_disclosure', label: 'Affiliate Disclosure Statement' },
            ].map((field) => (
              <div key={field.key}>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">{field.label}</label>
                <input
                  type="text"
                  value={siteForm[field.key] || ''}
                  onChange={(e) => setSiteForm({ ...siteForm, [field.key]: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                />
              </div>
            ))}
            <button type="submit" className="rounded-lg bg-[#0F1F38] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#162C4E]">
              Save Website Settings
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
