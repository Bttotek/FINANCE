import React, { useEffect, useState } from 'react';
import type { CommissionRecord, LeadRecord, PartnerRecord, UserProfile } from '../types.ts';
import { authFetch } from '../lib/firebase.ts';
import { formatInr } from '../lib/validators.ts';

interface PartnerDashboardProps {
  user: UserProfile | null;
  onSignIn: () => void;
}

export const PartnerDashboard: React.FC<PartnerDashboardProps> = ({ user, onSignIn }) => {
  const [partner, setPartner] = useState<PartnerRecord | null>(null);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [commissions, setCommissions] = useState<CommissionRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch('/api/partner/overview');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Partner portal access not linked yet.');
        return;
      }
      setPartner(data.partner);
      setLeads(Array.isArray(data.leads) ? data.leads : []);
      setCommissions(Array.isArray(data.commissions) ? data.commissions : []);
    } catch {
      setError('Unable to load partner portal.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const updateLeadStatus = async (leadId: number, status: LeadRecord['status']) => {
    const res = await authFetch(`/api/partner/leads/${leadId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#0F1F38]">Partner Portal</h1>
        <p className="mt-3 text-sm text-slate-600">
          Authorized partners can sign in to manage assigned leads and review verified commission
          records.
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-6 rounded-lg bg-[#0F1F38] px-6 py-2.5 text-sm font-medium text-white"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs text-slate-500">Partner Portal · Strictly Scoped Access</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[#0F1F38]">
          {partner ? partner.organization || partner.name : 'Partner Workspace'}
        </h1>
        {partner && (
          <p className="mt-1 text-sm capitalize text-slate-600">
            {partner.category} · {partner.city}
            {partner.registrationRef ? ` · Ref: ${partner.registrationRef}` : ''}
          </p>
        )}
      </div>

      {loading ? (
        <div className="mt-8 h-48 animate-pulse rounded-xl bg-slate-50" />
      ) : error ? (
        <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-8 text-sm text-slate-700">
          {error}
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 p-5">
              <p className="text-xs text-slate-500">Assigned Leads</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0F1F38] tabular-nums">
                {leads.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-5">
              <p className="text-xs text-slate-500">Converted</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                {leads.filter((l) => l.status === 'converted').length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-5">
              <p className="text-xs text-slate-500">Pending Commission</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {formatInr(
                  commissions
                    .filter((c) => c.status === 'pending')
                    .reduce((a, b) => a + b.amountInr, 0),
                )}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 p-5">
              <p className="text-xs text-slate-500">Verified Paid</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
                {formatInr(
                  commissions
                    .filter((c) => c.status === 'paid')
                    .reduce((a, b) => a + b.amountInr, 0),
                )}
              </p>
            </div>
          </div>

          <section>
            <h2 className="text-lg font-semibold text-[#0F1F38]">Assigned Leads</h2>
            {leads.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">No leads have been assigned to you yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Referral ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">City</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {leads.map((lead) => (
                      <tr key={lead.id}>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums">
                          {lead.referralCode}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{lead.customerName}</p>
                          <p className="font-mono text-xs text-slate-500 tabular-nums">
                            {lead.customerPhone}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {lead.department} · {lead.subCategory}
                        </td>
                        <td className="px-4 py-3 text-slate-600">{lead.city}</td>
                        <td className="px-4 py-3">
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              updateLeadStatus(lead.id, e.target.value as LeadRecord['status'])
                            }
                            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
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
          </section>

          <section>
            <h2 className="text-lg font-semibold text-[#0F1F38]">Commission Ledger</h2>
            {commissions.length === 0 ? (
              <p className="mt-3 text-sm text-slate-600">No verified commission records yet.</p>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Month</th>
                      <th className="px-4 py-3">Reference</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {commissions.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 font-mono text-xs tabular-nums">{c.periodMonth}</td>
                        <td className="px-4 py-3 text-slate-800">{c.referenceLabel}</td>
                        <td className="px-4 py-3 capitalize text-slate-600">
                          {c.category.replace('_', ' ')}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-medium tabular-nums">
                          {formatInr(c.amountInr)}
                        </td>
                        <td className="px-4 py-3 capitalize text-slate-700">{c.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
