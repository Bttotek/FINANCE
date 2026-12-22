import React, { useMemo, useState } from 'react';
import { formatInr } from '../lib/validators.ts';

export const FinanceCalculators: React.FC = () => {
  const [mode, setMode] = useState<'emi' | 'eligibility'>('emi');

  // EMI state
  const [principal, setPrincipal] = useState(1500000);
  const [annualRate, setAnnualRate] = useState(9.25);
  const [tenureYears, setTenureYears] = useState(10);

  // Eligibility state
  const [monthlyIncome, setMonthlyIncome] = useState(75000);
  const [existingEmis, setExistingEmis] = useState(10000);
  const [eligRate, setEligRate] = useState(9.5);
  const [eligTenureYears, setEligTenureYears] = useState(15);

  const emiResult = useMemo(() => {
    const r = annualRate / 12 / 100;
    const n = Math.max(1, tenureYears * 12);
    const emi =
      r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPayable = emi * n;
    const totalInterest = Math.max(0, totalPayable - principal);
    const principalShare = totalPayable > 0 ? (principal / totalPayable) * 100 : 100;
    return { emi, totalPayable, totalInterest, principalShare, months: n };
  }, [principal, annualRate, tenureYears]);

  const eligibilityResult = useMemo(() => {
    // Indicative 50% fixed obligation to income ratio (FOIR) heuristic
    const maxAffordableEmi = Math.max(0, monthlyIncome * 0.5 - existingEmis);
    const r = eligRate / 12 / 100;
    const n = Math.max(1, eligTenureYears * 12);
    const maxLoan =
      r === 0
        ? maxAffordableEmi * n
        : (maxAffordableEmi * (Math.pow(1 + r, n) - 1)) / (r * Math.pow(1 + r, n));
    return { maxAffordableEmi, maxLoan };
  }, [monthlyIncome, existingEmis, eligRate, eligTenureYears]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-slate-900">
            Interactive Planning Calculators
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Indicative estimates only. Final rates and eligibility are determined solely by lenders.
          </p>
        </div>
        <div
          className="inline-flex rounded-lg bg-slate-100 p-1"
          role="tablist"
          aria-label="Calculator type"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'emi'}
            onClick={() => setMode('emi')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'emi'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            EMI Calculator
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'eligibility'}
            onClick={() => setMode('eligibility')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              mode === 'eligibility'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Eligibility Estimator
          </button>
        </div>
      </div>

      {mode === 'emi' ? (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div>
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <label className="text-sm font-medium text-slate-700">Loan Amount</label>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatInr(principal)}
                </span>
              </div>
              <input
                type="range"
                min={50000}
                max={20000000}
                step={50000}
                value={principal}
                onChange={(e) => setPrincipal(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="mt-1 flex justify-between text-xs text-slate-400 tabular-nums">
                <span>₹50K</span>
                <span>₹2 Cr</span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <label className="text-sm font-medium text-slate-700">
                  Illustrative Interest Rate (p.a.)
                </label>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {annualRate.toFixed(2)}%
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={24}
                step={0.25}
                value={annualRate}
                onChange={(e) => setAnnualRate(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="mt-1 flex justify-between text-xs text-slate-400 tabular-nums">
                <span>6%</span>
                <span>24%</span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <label className="text-sm font-medium text-slate-700">Tenure</label>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {tenureYears} {tenureYears === 1 ? 'year' : 'years'} ({emiResult.months} mo)
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                step={1}
                value={tenureYears}
                onChange={(e) => setTenureYears(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="mt-1 flex justify-between text-xs text-slate-400 tabular-nums">
                <span>1 yr</span>
                <span>30 yrs</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg bg-slate-50 p-6 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-slate-500">Estimated Monthly EMI</p>
              <p className="mt-1 font-mono text-3xl font-semibold tracking-tight text-[#0F1F38] tabular-nums">
                {formatInr(Math.round(emiResult.emi))}
              </p>
            </div>

            <div className="my-5">
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-[#0F1F38] transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.max(0, emiResult.principalShare))}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                <span>Principal ({emiResult.principalShare.toFixed(0)}%)</span>
                <span>Interest ({(100 - emiResult.principalShare).toFixed(0)}%)</span>
              </div>
            </div>

            <dl className="divide-y divide-slate-200 border-t border-slate-200 text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-slate-600">Principal Amount</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatInr(principal)}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-slate-600">Total Interest</dt>
                <dd className="font-mono font-medium text-emerald-700 tabular-nums">
                  {formatInr(Math.round(emiResult.totalInterest))}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="font-medium text-slate-800">Total Repayment</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatInr(Math.round(emiResult.totalPayable))}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div>
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <label className="text-sm font-medium text-slate-700">Net Monthly Income</label>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatInr(monthlyIncome)}
                </span>
              </div>
              <input
                type="range"
                min={15000}
                max={500000}
                step={5000}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <label className="text-sm font-medium text-slate-700">Existing Monthly EMIs</label>
                <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                  {formatInr(existingEmis)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={200000}
                step={2500}
                value={existingEmis}
                onChange={(e) => setExistingEmis(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Assumed Rate (% p.a.)
                </label>
                <input
                  type="number"
                  min={5}
                  max={28}
                  step={0.25}
                  value={eligRate}
                  onChange={(e) => setEligRate(Number(e.target.value) || 9)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-navy-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Tenure (Years)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={eligTenureYears}
                  onChange={(e) => setEligTenureYears(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums focus:border-navy-800 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg bg-slate-50 p-6 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Indicative Borrowing Capacity (50% FOIR heuristic)
              </p>
              <p className="mt-1 font-mono text-3xl font-semibold tracking-tight text-[#0F1F38] tabular-nums">
                {formatInr(Math.round(eligibilityResult.maxLoan))}
              </p>
            </div>

            <dl className="mt-6 divide-y divide-slate-200 border-t border-slate-200 text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-slate-600">Indicative EMI Headroom</dt>
                <dd className="font-mono font-medium text-emerald-700 tabular-nums">
                  {formatInr(Math.round(eligibilityResult.maxAffordableEmi))} / mo
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-slate-600">Existing Commitments</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatInr(existingEmis)} / mo
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              This calculation does not constitute a loan offer, sanction, or credit check. Actual
              lender decisions depend on credit bureau scores, policies, and property valuation.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
