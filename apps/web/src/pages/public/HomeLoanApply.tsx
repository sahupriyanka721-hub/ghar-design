import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Building2, ArrowRight, ArrowLeft } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { saveHomeLoanApplication } from '../../data/homeLoanStore';

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    Math.round(val || 0)
  );

export const HomeLoanApply: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { success } = useToast();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [pan, setPan] = useState('');
  const [city, setCity] = useState('');

  const [loanPurpose, setLoanPurpose] = useState(searchParams.get('type') || 'CONSTRUCTION');
  const [siteCity, setSiteCity] = useState('');
  const [plotArea, setPlotArea] = useState('');
  const [estCost, setEstCost] = useState('');
  const [loanAmount, setLoanAmount] = useState(Number(searchParams.get('amount')) || 3500000);
  const [tenureYears, setTenureYears] = useState(Number(searchParams.get('tenure')) || 20);
  const [coApplicant, setCoApplicant] = useState<'No' | 'Yes'>('No');

  const [empType, setEmpType] = useState(searchParams.get('emp') || 'SALARIED');
  const [employer, setEmployer] = useState('');
  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [existingEmis, setExistingEmis] = useState('0');
  const [bankAccount, setBankAccount] = useState('SBI');
  const [consent, setConsent] = useState(true);

  const estEmi = useMemo(() => {
    const r = 8.45 / 12 / 100;
    const n = tenureYears * 12;
    const f = Math.pow(1 + r, n);
    return (loanAmount * r * f) / (f - 1);
  }, [loanAmount, tenureYears]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveHomeLoanApplication({
      fullName,
      email,
      phone,
      dob,
      pan,
      city,
      loanPurpose,
      siteCity,
      plotArea,
      estimatedCost: estCost,
      loanAmount,
      tenureYears,
      coApplicant,
      employmentType: empType,
      employerName: employer,
      monthlyIncome,
      existingEmis,
      preferredBank: bankAccount,
    });
    setSubmittedRef(saved.applicationCode);
    success(`Application ${saved.applicationCode} submitted! Partner bank offers are being generated.`);
  };

  if (submittedRef) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Loan Application Submitted!</h2>
          <p className="text-sm text-slate-600">
            Your application reference ID is <strong className="font-mono text-slate-900">{submittedRef}</strong>. Our
            Home Loan Desk will share personalized offers from partner banks shortly.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link to="/home-loan/calculator" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">
              Back to Calculator
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      {/* Breadcrumb & Quick Switcher */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5 mb-8">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-slate-500">
            <Link to="/" className="hover:text-slate-900">Home</Link> / <span>Home Loan</span> / <strong className="text-slate-900">Apply</strong>
          </div>
          <div className="flex items-center gap-2 font-bold">
            <Link to="/home-loan/calculator" className="px-2.5 py-1 rounded-lg text-slate-600 hover:bg-slate-100">Calculator</Link>
            <Link to="/home-loan/apply" className="px-2.5 py-1 rounded-lg bg-slate-900 text-white">Apply</Link>
            <Link to="/home-loan/enquiry" className="px-2.5 py-1 rounded-lg text-slate-600 hover:bg-slate-100">Enquiry</Link>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Apply for Home Loan &amp; Construction Finance</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { n: 1, label: '1. Personal Details' },
              { n: 2, label: '2. Loan & Property' },
              { n: 3, label: '3. Income & Employment' },
              { n: 4, label: '4. Review & Submit' },
            ].map((s) => (
              <button
                key={s.n}
                type="button"
                onClick={() => setStep(s.n as any)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                  step === s.n ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSubmit} className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
            {step === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                  <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Email Address *</label>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mobile Number *</label>
                  <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date of Birth</label>
                  <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">PAN Number</label>
                  <input type="text" maxLength={10} value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono uppercase" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Current Address City</label>
                  <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Loan Purpose</label>
                  <select value={loanPurpose} onChange={(e) => setLoanPurpose(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                    <option value="CONSTRUCTION">Home Construction</option>
                    <option value="PLOT">Plot Purchase</option>
                    <option value="RENOVATION">Home Renovation</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Property Location / Site City</label>
                  <input type="text" value={siteCity} onChange={(e) => setSiteCity(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Plot Area (sq.ft)</label>
                  <input type="number" value={plotArea} onChange={(e) => setPlotArea(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Estimated Construction Cost (₹)</label>
                  <input type="number" value={estCost} onChange={(e) => setEstCost(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Requested Loan Amount (₹)</label>
                  <input type="number" value={loanAmount} onChange={(e) => setLoanAmount(Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Desired Loan Tenure (Years)</label>
                  <input type="number" min={5} max={30} value={tenureYears} onChange={(e) => setTenureYears(Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-mono" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Co-Applicant Joining?</label>
                  <select value={coApplicant} onChange={(e) => setCoApplicant(e.target.value as any)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Employment Type</label>
                  <select value={empType} onChange={(e) => setEmpType(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                    <option value="SALARIED">Salaried</option>
                    <option value="SELF_EMPLOYED">Self-Employed</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Employer / Company Name</label>
                  <input type="text" value={employer} onChange={(e) => setEmployer(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Monthly Net Income (₹)</label>
                  <input type="number" value={monthlyIncome} onChange={(e) => setMonthlyIncome(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Existing Monthly EMIs (₹)</label>
                  <input type="number" value={existingEmis} onChange={(e) => setExistingEmis(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Primary Bank Account</label>
                  <select value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                    <option>SBI</option>
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>Axis Bank</option>
                    <option>PNB</option>
                  </select>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="font-bold text-slate-900">Review Your Application</div>
                  <div>Applicant: <strong>{fullName || '—'}</strong> • {phone || '—'} • {email || '—'}</div>
                  <div>Loan: <strong>{formatINR(loanAmount)}</strong> for <strong>{tenureYears} Years</strong> ({loanPurpose})</div>
                  <div>Employment: <strong>{empType}</strong> • Bank: <strong>{bankAccount}</strong></div>
                </div>
                <label className="flex items-start gap-2 text-slate-600 cursor-pointer">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
                  <span>I authorize BuildGhar Home Loan Desk to run a soft CIBIL eligibility check &amp; share my request with partner banks.</span>
                </label>
              </div>
            )}

            <div className="flex justify-between pt-4 border-t border-slate-100">
              {step > 1 ? (
                <button type="button" onClick={() => setStep((step - 1) as any)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> Previous Step
                </button>
              ) : (
                <div />
              )}
              {step < 4 ? (
                <button type="button" onClick={() => setStep((step + 1) as any)} className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5">
                  Next Step <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button type="submit" disabled={!consent} className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
                  Submit Application &amp; Get Bank Offers <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>

          {/* Right Sticky Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Your Estimated Offer Summary</div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">Loan Amount</span><strong className="font-mono">{formatINR(loanAmount)}</strong></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">Expected Tenure</span><strong className="font-mono">{tenureYears} Years</strong></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">Estimated Monthly EMI</span><strong className="font-mono text-sky-700">{formatINR(estEmi)}</strong></div>
              <div className="flex justify-between text-xs"><span className="text-slate-500">Lowest Rate Available</span><strong className="text-emerald-700">8.40% p.a.</strong></div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-2 text-xs text-slate-600">
              <div className="font-bold text-slate-900 flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-600" /> Secure &amp; Trusted Process</div>
              <div>• Zero impact on CIBIL score</div>
              <div>• 100% digital document upload</div>
              <div>• Direct bank sanction</div>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-2">
              <div className="text-xs font-bold text-slate-900">Top Partner Lenders</div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold text-slate-700">
                {['SBI', 'HDFC', 'ICICI', 'Axis', 'LIC HFL', 'PNB'].map((b) => (
                  <span key={b} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">
                    <Building2 className="w-3 h-3 text-sky-600" /> {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default HomeLoanApply;
