import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calculator,
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  ShieldCheck,
  Clock,
  Percent,
  Building2,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    Math.round(val || 0)
  );

export const HomeLoanCalculator: React.FC = () => {
  const navigate = useNavigate();
  const { success } = useToast();

  const [loanTab, setLoanTab] = useState<'CONSTRUCTION' | 'PLOT' | 'RENOVATION'>('CONSTRUCTION');
  const [loanAmount, setLoanAmount] = useState<number>(3500000);
  const [interestRate, setInterestRate] = useState<number>(8.45);
  const [tenureYears, setTenureYears] = useState<number>(20);
  const [employmentType, setEmploymentType] = useState<'SALARIED' | 'SELF_EMPLOYED'>('SALARIED');

  const TAB_DEFAULTS = {
    CONSTRUCTION: { amount: 3500000, rate: 8.45, tenure: 20 },
    PLOT: { amount: 2000000, rate: 8.85, tenure: 15 },
    RENOVATION: { amount: 800000, rate: 9.25, tenure: 10 },
  } as const;

  const handleTabChange = (nextTab: 'CONSTRUCTION' | 'PLOT' | 'RENOVATION') => {
    setLoanTab(nextTab);
    const cfg = TAB_DEFAULTS[nextTab];
    setLoanAmount(cfg.amount);
    setInterestRate(Number((cfg.rate + (employmentType === 'SELF_EMPLOYED' ? 0.25 : 0)).toFixed(2)));
    setTenureYears(cfg.tenure);
  };

  const handleEmploymentChange = (nextEmp: 'SALARIED' | 'SELF_EMPLOYED') => {
    if (nextEmp === employmentType) return;
    setEmploymentType(nextEmp);
    setInterestRate((prev) => Number((prev + (nextEmp === 'SELF_EMPLOYED' ? 0.25 : -0.25)).toFixed(2)));
  };

  // Quick Apply mini-form
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickPurpose, setQuickPurpose] = useState('Home Construction Loan');
  const [quickIncome, setQuickIncome] = useState('');

  // Quick Callback mini-form
  const [cbTime, setCbTime] = useState('Morning (10 AM - 1 PM)');
  const [cbAmount, setCbAmount] = useState('₹35,00,000');
  const [cbMsg, setCbMsg] = useState('');

  const emiData = useMemo(() => {
    const P = Math.max(0, loanAmount);
    const r = interestRate / 12 / 100;
    const n = tenureYears * 12;
    if (r === 0 || n === 0) {
      return { emi: P / (n || 1), totalPayable: P, totalInterest: 0, principalPct: 100 };
    }
    const factor = Math.pow(1 + r, n);
    const emi = (P * r * factor) / (factor - 1);
    const totalPayable = emi * n;
    const totalInterest = Math.max(0, totalPayable - P);
    const principalPct = totalPayable > 0 ? Math.round((P / totalPayable) * 100) : 100;
    return { emi, totalPayable, totalInterest, principalPct };
  }, [loanAmount, interestRate, tenureYears]);

  const handleApplyOnline = () => {
    navigate(
      `/home-loan/apply?amount=${loanAmount}&rate=${interestRate}&tenure=${tenureYears}&type=${loanTab}&emp=${employmentType}`
    );
  };

  const handleQuickApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim() || quickPhone.replace(/\D/g, '').length < 10) return;
    success(`Loan application received for ${quickName}! Our Home Loan Desk will contact you shortly.`);
    setQuickName('');
    setQuickPhone('');
    setQuickIncome('');
  };

  const handleQuickCallback = (e: React.FormEvent) => {
    e.preventDefault();
    success(`Callback scheduled for ${cbTime}. A Home Loan Advisor will reach out within 2 hours.`);
    setCbMsg('');
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Breadcrumb & Quick Switcher */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-slate-500">
            <Link to="/" className="hover:text-slate-900">Home</Link> / <span>Home Loan</span> / <strong className="text-slate-900">Calculator</strong>
          </div>
          <div className="flex items-center gap-2 font-bold">
            <Link to="/home-loan/calculator" className="px-2.5 py-1 rounded-lg bg-slate-900 text-white">Calculator</Link>
            <Link to="/home-loan/apply" className="px-2.5 py-1 rounded-lg text-slate-600 hover:bg-slate-100">Apply</Link>
            <Link to="/home-loan/enquiry" className="px-2.5 py-1 rounded-lg text-slate-600 hover:bg-slate-100">Enquiry</Link>
          </div>
        </div>
      </div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-navy-950 to-slate-900 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-200 text-xs font-bold uppercase tracking-wider">
            <Calculator className="w-3.5 h-3.5" />
            BUILDGHAR HOME LOAN DESK
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Hassle-Free Home Loans &amp; Construction Finance
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto">
            Pre-approved home &amp; construction loans starting at <strong className="text-emerald-400">8.40% p.a.</strong> with
            instant eligibility check across 15+ partner banks &amp; NBFCs.
          </p>
          <div className="pt-3 flex flex-wrap justify-center gap-3 text-xs font-semibold">
            {[
              { icon: ShieldCheck, label: '100% Digital & Paperless' },
              { icon: Percent, label: 'High Loan-to-Value (up to 85%)' },
              { icon: Clock, label: 'Fast Disbursal in 5–7 Days' },
              { icon: CheckCircle2, label: 'Zero Prepayment Charges' },
            ].map((b) => (
              <div
                key={b.label}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-slate-100"
              >
                <b.icon className="w-3.5 h-3.5 text-emerald-400" />
                <span>{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Interactive Calculator */}
      <section className="max-w-6xl mx-auto px-4 -mt-8">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
            {[
              { key: 'CONSTRUCTION', label: 'Home Loan / Construction' },
              { key: 'PLOT', label: 'Plot Purchase Loan' },
              { key: 'RENOVATION', label: 'Renovation Loan' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => handleTabChange(t.key as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                  loanTab === t.key
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-2">
                {(['SALARIED', 'SELF_EMPLOYED'] as const).map((emp) => (
                  <button
                    key={emp}
                    type="button"
                    onClick={() => handleEmploymentChange(emp)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                      employmentType === emp
                        ? 'bg-sky-50 border-sky-400 text-sky-900'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {emp === 'SALARIED' ? 'Salaried' : 'Self-Employed'}
                  </button>
                ))}
              </div>

              {/* Loan Amount */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-700">Required Loan Amount</label>
                  <span className="font-mono text-sm font-black text-slate-900">{formatINR(loanAmount)}</span>
                </div>
                <input
                  type="range"
                  min={500000}
                  max={20000000}
                  step={100000}
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>₹5 Lakhs</span>
                  <span>₹2 Crore</span>
                </div>
              </div>

              {/* Interest Rate */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-700">Interest Rate (% p.a.)</label>
                  <span className="font-mono text-sm font-black text-slate-900">{interestRate.toFixed(2)}%</span>
                </div>
                <input
                  type="range"
                  min={7.5}
                  max={15}
                  step={0.05}
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>7.5%</span>
                  <span>15.0%</span>
                </div>
              </div>

              {/* Tenure */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-700">Loan Tenure (Years)</label>
                  <span className="font-mono text-sm font-black text-slate-900">{tenureYears} Years</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={30}
                  step={1}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>5 Years</span>
                  <span>30 Years</span>
                </div>
              </div>
            </div>

            {/* Right Summary */}
            <div className="lg:col-span-5 bg-slate-50 rounded-2xl border border-slate-200 p-6 space-y-5">
              <div className="text-center">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Estimated Monthly EMI</div>
                <div className="mt-1 text-3xl font-black font-mono text-slate-900">{formatINR(emiData.emi)}</div>
              </div>

              {/* Donut Chart */}
              <div className="flex items-center justify-center">
                <div
                  className="w-32 h-32 rounded-full flex items-center justify-center"
                  style={{
                    background: `conic-gradient(#0284c7 0% ${emiData.principalPct}%, #f59e0b ${emiData.principalPct}% 100%)`,
                  }}
                >
                  <div className="w-20 h-20 rounded-full bg-slate-50 flex flex-col items-center justify-center text-[10px] font-bold text-slate-700">
                    <span>{emiData.principalPct}%</span>
                    <span className="text-slate-400">Principal</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Principal Amount</span>
                  <span className="font-bold font-mono text-slate-900">{formatINR(loanAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Interest Payable</span>
                  <span className="font-bold font-mono text-amber-700">{formatINR(emiData.totalInterest)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-200">
                  <span className="font-bold text-slate-800">Total Amount Payable</span>
                  <span className="font-black font-mono text-slate-900">{formatINR(emiData.totalPayable)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleApplyOnline}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-600 to-blue-700 hover:from-sky-500 hover:to-blue-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition"
              >
                <span>Apply Online Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Below Calculator: 2-Column Quick Section */}
      <section className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleQuickApply} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-black text-slate-900">Quick Apply for Loan</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-300"
            />
            <input
              type="tel"
              required
              placeholder="Mobile Number *"
              value={quickPhone}
              onChange={(e) => setQuickPhone(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-300"
            />
            <select
              value={quickPurpose}
              onChange={(e) => setQuickPurpose(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
            >
              <option>Home Construction Loan</option>
              <option>Plot Purchase Loan</option>
              <option>Renovation Loan</option>
            </select>
            <input
              type="number"
              placeholder="Monthly Net Income (₹)"
              value={quickIncome}
              onChange={(e) => setQuickIncome(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-300"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
          >
            <span>Submit Loan Application</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <form onSubmit={handleQuickCallback} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-sky-600" />
            <span>Request Call Back &amp; Enquiry</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <select
              value={cbTime}
              onChange={(e) => setCbTime(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white"
            >
              <option>Morning (10 AM - 1 PM)</option>
              <option>Afternoon (1 PM - 4 PM)</option>
              <option>Evening (4 PM - 7 PM)</option>
            </select>
            <input
              type="text"
              placeholder="Estimated Loan Needed"
              value={cbAmount}
              onChange={(e) => setCbAmount(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-slate-300"
            />
          </div>
          <input
            type="text"
            placeholder="Your Query / Message"
            value={cbMsg}
            onChange={(e) => setCbMsg(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
          >
            Schedule Call Back
          </button>
        </form>
      </section>

      {/* Partner Banks Strip */}
      <section className="max-w-6xl mx-auto px-4 mt-10">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 text-center space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Our Trusted Banking &amp; Lending Partners
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs font-bold text-slate-700">
            {['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'LIC Housing Finance', 'PNB'].map((bank) => (
              <span key={bank} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200">
                <Building2 className="w-3.5 h-3.5 text-sky-600" />
                {bank}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
export default HomeLoanCalculator;
