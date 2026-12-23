import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, Phone, KeyRound, ArrowRight, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getVendorByPhone, type RegisteredVendor } from '../../data/vendorStore';

export const VendorLogin: React.FC = () => {
  const navigate = useNavigate();
  const { loginVendorWithOtp } = useAuth();
  const { success, error } = useToast();

  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('123456');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendingVendor, setPendingVendor] = useState<RegisteredVendor | null>(null);

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = phone.replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) {
      error('Please enter a valid 10-digit registered mobile number.');
      return;
    }
    setOtpSent(true);
    success('OTP sent to your registered mobile number (Demo OTP: 123456).');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = phone.replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) {
      error('Please enter a valid 10-digit mobile number.');
      return;
    }

    const matched = getVendorByPhone(clean);
    if (!matched) {
      error('No vendor account found with this mobile number. Please register first.');
      return;
    }

    const status = String(matched.status || '').toUpperCase();
    if (status !== 'APPROVED' && !matched.isVerified) {
      setPendingVendor(matched);
      return;
    }

    setLoading(true);
    try {
      await loginVendorWithOtp(clean, otp || '123456', matched.businessName || matched.ownerName);
      success(`Welcome back, ${matched.businessName || matched.ownerName}!`);
      navigate('/vendor');
    } catch (err: any) {
      error(err?.message || 'Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (pendingVendor) {
    const isRejected = String(pendingVendor.status || '').toUpperCase() === 'REJECTED';
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center space-y-4">
          <div
            className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${
              isRejected ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
            }`}
          >
            {isRejected ? <AlertCircle className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
          </div>
          <h2 className="text-xl font-black text-slate-900">
            {isRejected ? 'Application Rejected' : 'Application Under Admin Verification'}
          </h2>
          <p className="text-sm text-slate-600">
            {isRejected
              ? `Your vendor application for ${pendingVendor.businessName} was declined by Admin.`
              : `Your depot application for ${pendingVendor.businessName} is currently pending Admin approval. You can access the Vendor Panel once approved.`}
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setPendingVendor(null)}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
            >
              Try Another Number
            </button>
            <Link to="/vendor-partner" className="text-xs font-semibold text-sky-700 hover:underline">
              Back to Vendor Portal Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600">
            <Store className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">Vendor Depot Sign In</h1>
          <p className="text-xs text-slate-500">
            Sign in with your registered mobile number to manage material orders, inventory &amp; payouts.
          </p>
        </div>

        <form onSubmit={otpSent ? handleLogin : handleSendOtp} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Registered Mobile Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {otpSent && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">OTP Verification Code</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter 6-digit OTP"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:border-sky-500 focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[11px] text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Demo OTP pre-filled: 123456
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            <span>{loading ? 'Signing In...' : otpSent ? 'Verify & Open Vendor Panel' : 'Send OTP'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-500 space-y-2">
          <div>
            New material supplier?{' '}
            <Link to="/vendor/register" className="font-bold text-sky-700 hover:underline">
              Register your Depot
            </Link>
          </div>
          <div>
            <Link to="/vendor-partner" className="text-slate-400 hover:text-slate-600">
              ← Back to Vendor Overview
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
export default VendorLogin;
