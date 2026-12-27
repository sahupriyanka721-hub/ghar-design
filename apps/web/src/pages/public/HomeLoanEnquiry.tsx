import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { PhoneCall, CheckCircle2, Clock, Building2, ShieldCheck, ArrowRight } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { saveHomeLoanEnquiry } from '../../data/homeLoanStore';

export const HomeLoanEnquiry: React.FC = () => {
  const { success } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [callbackTime, setCallbackTime] = useState('Within 2 Hours');
  const [loanType, setLoanType] = useState('Home Construction Loan');
  const [estLoan, setEstLoan] = useState('₹35,00,000');
  const [empType, setEmpType] = useState('Salaried');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveHomeLoanEnquiry({
      fullName,
      phone,
      email,
      city: location,
      loanType,
      estimatedAmount: estLoan,
      preferredTime: callbackTime,
      employmentType: empType,
      message,
    });
    setSubmitted(true);
    success('Enquiry submitted! Our Home Loan Advisor will call you within 120 minutes.');
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Breadcrumb & Quick Switcher */}
      <div className="bg-white border-b border-slate-200 px-4 py-2.5">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-slate-500">
            <Link to="/" className="hover:text-slate-900">Home</Link> / <span>Home Loan</span> / <strong className="text-slate-900">Enquiry</strong>
          </div>
          <div className="flex items-center gap-2 font-bold">
            <Link to="/home-loan/calculator" className="px-2.5 py-1 rounded-lg text-slate-600 hover:bg-slate-100">Calculator</Link>
            <Link to="/home-loan/apply" className="px-2.5 py-1 rounded-lg text-slate-600 hover:bg-slate-100">Apply</Link>
            <Link to="/home-loan/enquiry" className="px-2.5 py-1 rounded-lg bg-slate-900 text-white">Enquiry</Link>
          </div>
        </div>
      </div>
      <section className="bg-gradient-to-br from-slate-900 via-navy-950 to-slate-900 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold uppercase tracking-wider">
            EXPERT FINANCIAL GUIDANCE
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Enquiry for Home Loan &amp; Construction Finance
          </h1>
          <div className="flex flex-wrap justify-center gap-2.5 text-xs font-semibold pt-2">
            {['Free Advisory', '15+ Partner Banks', 'Construction & Plot Specialists', 'Dedicated Callback in 120 Mins'].map((p) => (
              <span key={p} className="px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15">
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3 text-xs">
            <h3 className="text-sm font-black text-slate-900">How Our Home Loan Desk Assists You</h3>
            {[
              '1. Quick Enquiry Submission',
              '2. Dedicated Advisor Call (within 120 mins)',
              '3. Multi-Bank Rate & Offer Comparison',
              '4. Hassle-Free Doorstep Documentation',
            ].map((s) => (
              <div key={s} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 font-semibold text-slate-700">
                {s}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-2 text-xs text-slate-600">
            <div className="font-bold text-slate-900 flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-600" /> Key Benefits</div>
            <div>• Lowest interest rates starting 8.40% p.a.</div>
            <div>• Tranche-linked construction disbursal</div>
            <div>• Zero hidden processing charges</div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-1.5 text-xs text-slate-600">
            <div className="font-bold text-slate-900 flex items-center gap-1.5"><Clock className="w-4 h-4 text-sky-600" /> Immediate Support</div>
            <div>Mon–Sat: 9:30 AM – 7:30 PM</div>
            <div>Email: loans@buildghar.com</div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          {submitted ? (
            <div className="text-center py-10 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="text-xl font-black text-slate-900">Callback Request Confirmed!</h3>
              <p className="text-sm text-slate-600">Thank you, {fullName}. Our Home Loan Advisor will contact you on {phone} ({callbackTime}).</p>
              <button type="button" onClick={() => setSubmitted(false)} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <PhoneCall className="w-5 h-5 text-sky-600" />
                <span>Request Call Back &amp; Expert Loan Assistance</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input type="text" required placeholder="Full Name *" value={fullName} onChange={(e) => setFullName(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300" />
                <input type="tel" required placeholder="Mobile Number *" value={phone} onChange={(e) => setPhone(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300" />
                <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300" />
                <select value={callbackTime} onChange={(e) => setCallbackTime(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                  <option>Within 2 Hours</option>
                  <option>Morning (10 AM - 1 PM)</option>
                  <option>Afternoon (1 PM - 4 PM)</option>
                  <option>Evening (4 PM - 7 PM)</option>
                </select>
                <select value={loanType} onChange={(e) => setLoanType(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                  <option>Home Construction Loan</option>
                  <option>Plot Purchase Loan</option>
                  <option>Renovation Loan</option>
                </select>
                <input type="text" placeholder="Estimated Loan Required" value={estLoan} onChange={(e) => setEstLoan(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300" />
                <select value={empType} onChange={(e) => setEmpType(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white">
                  <option>Salaried</option>
                  <option>Self-Employed</option>
                </select>
                <input type="text" placeholder="Property / Site Location" value={location} onChange={(e) => setLocation(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-300" />
              </div>
              <textarea rows={3} placeholder="Detailed Inquiry / Message" value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>I consent to receive a callback via Phone / WhatsApp / SMS from BuildGhar Home Loan Desk.</span>
              </label>
              <button type="submit" disabled={!consent} className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50">
                <span>Submit Inquiry &amp; Request Callback</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
export default HomeLoanEnquiry;
