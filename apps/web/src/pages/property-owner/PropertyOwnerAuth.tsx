import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Landmark,
  Lock,
  Mail,
  MapPin,
  Phone,
  QrCode,
  ShieldCheck,
  Upload,
  User,
} from 'lucide-react';
import {
  getPropertyVendors,
  PropertyVendorAccount,
  savePropertyVendor,
  setPropertyOwnerSession,
} from '../../data/propertyStore.js';

interface Props {
  initialMode?: 'LOGIN' | 'REGISTER';
}

const STEPS = [
  '1. Account Setup',
  '2. Profile & Location',
  '3. KYC Documents',
  '4. Onboarding Fee ₹500',
  '5. Review & Submit',
];

export const PropertyOwnerAuth: React.FC<Props> = ({ initialMode = 'LOGIN' }) => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>(initialMode);
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [submittedVendor, setSubmittedVendor] = useState<PropertyVendorAccount | null>(null);

  // Login state
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Step 1: Account Setup
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Step 2: Profile & Location
  const [vendorType, setVendorType] = useState<
    'Individual Owner' | 'Real Estate Broker' | 'Builder / Developer'
  >('Individual Owner');
  const [firmName, setFirmName] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [locality, setLocality] = useState('');
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [experienceYears, setExperienceYears] = useState('2');

  // Step 3: KYC Documents
  const [panNumber, setPanNumber] = useState('');
  const [panFileName, setPanFileName] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [aadhaarFileName, setAadhaarFileName] = useState('');
  const [reraNumber, setReraNumber] = useState('');
  const [bankOrUpi, setBankOrUpi] = useState('');

  // Step 4: Onboarding Fee ₹500
  const [paymentMethod, setPaymentMethod] = useState<'UPI / QR Code' | 'Credit / Debit Card' | 'Net Banking'>('UPI / QR Code');
  const [upiId, setUpiId] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [onboardingFeeStatus, setOnboardingFeeStatus] = useState<'PENDING' | 'PAID'>('PENDING');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!loginPhone.trim()) {
      setError('Please enter your 10-digit mobile number.');
      return;
    }
    const vendors = getPropertyVendors();
    const matched = vendors.find((v) => v.phone === loginPhone.trim());
    setPropertyOwnerSession({
      id: matched?.id || `vnd-prop-${loginPhone.trim()}`,
      name: matched?.name || 'Property Vendor',
      phone: loginPhone.trim(),
      email: matched?.email || 'vendor@buildghar.in',
      role: 'PROPERTY_OWNER',
    });
    navigate('/property-owner/dashboard');
  };

  const handleNextStep = () => {
    setError('');
    if (step === 1) {
      if (!name.trim() || phone.trim().length < 10 || !email.trim() || !password) {
        setError('Please fill Full Name, 10-digit Mobile Number, Email, and Password.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    } else if (step === 2) {
      if (!city.trim() || !stateName.trim() || !pincode.trim() || !address.trim()) {
        setError('Please fill City, State, PIN Code, and Full Address.');
        return;
      }
    } else if (step === 3) {
      if (!panNumber.trim() || !aadhaarNumber.trim()) {
        setError('Please enter PAN Number and Aadhaar Number.');
        return;
      }
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handlePayFeeAndContinue = () => {
    setError('');
    const ref = paymentRef.trim() || `UTR-${Math.floor(100000000000 + Math.random() * 899999999999)}`;
    setPaymentRef(ref);
    setOnboardingFeeStatus('PAID');
    setStep(5);
  };

  const handleFinalSubmit = () => {
    const id = `PVND-${Date.now().toString().slice(-6)}`;
    const newVendor: PropertyVendorAccount = {
      id,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      password,
      vendorType,
      firmName: firmName.trim() || undefined,
      city: city.trim(),
      state: stateName.trim(),
      locality: locality.trim(),
      pincode: pincode.trim(),
      address: address.trim(),
      experienceYears,
      panNumber: panNumber.trim().toUpperCase(),
      panFileName: panFileName || 'pan_uploaded.pdf',
      aadhaarNumber: aadhaarNumber.trim(),
      aadhaarFileName: aadhaarFileName || 'aadhaar_uploaded.pdf',
      reraNumber: reraNumber.trim() || undefined,
      bankOrUpi: bankOrUpi.trim() || undefined,
      onboardingFeeStatus: 'PAID',
      onboardingFeeAmount: 500,
      paymentRef: paymentRef || `BG-PVND-${Date.now().toString().slice(-6)}`,
      paymentMethod,
      status: 'PENDING_APPROVAL',
      createdAt: new Date().toISOString(),
    };
    savePropertyVendor(newVendor);
    setPropertyOwnerSession({
      id: newVendor.id,
      name: newVendor.name,
      phone: newVendor.phone,
      email: newVendor.email,
      role: 'PROPERTY_OWNER',
    });
    setSubmittedVendor(newVendor);
  };

  if (submittedVendor) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] py-12 px-4 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white rounded-3xl border border-amber-200/70 shadow-xl p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            Property Vendor Registration Submitted!
          </h1>
          <p className="text-sm text-slate-600">
            Your Property Vendor account (<span className="font-mono font-bold">{submittedVendor.id}</span>) is now{' '}
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-xs">
              PENDING_APPROVAL
            </span>{' '}
            for Admin verification. Your ₹500 Onboarding Fee is confirmed.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              to="/property-owner/dashboard"
              className="px-6 py-3 rounded-xl bg-[#D95A2B] hover:bg-[#c24d22] text-white text-sm font-bold shadow-sm transition"
            >
              Go to Property Vendor Dashboard →
            </Link>
            <Link
              to="/properties"
              className="px-6 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50 transition"
            >
              Browse Properties
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6EE] py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100/80 text-amber-900 text-xs font-bold mb-2">
              <Building2 className="w-3.5 h-3.5 text-[#D95A2B]" />
              BuildGhar Property Vendor Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              {mode === 'LOGIN' ? 'Property Vendor Sign In' : 'Register as Property Vendor'}
            </h1>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-white border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => {
                setMode('LOGIN');
                setError('');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                mode === 'LOGIN' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('REGISTER');
                setError('');
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
                mode === 'REGISTER' ? 'bg-[#D95A2B] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register as Property Vendor
            </button>
          </div>
        </div>

        {mode === 'LOGIN' ? (
          <form
            onSubmit={handleLogin}
            className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200/80 shadow-xl p-7 space-y-4"
          >
            <h2 className="text-lg font-black text-slate-900">Welcome back, Property Vendor</h2>
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Mobile Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#D95A2B] hover:bg-[#c24d22] text-white text-sm font-bold transition shadow-sm"
            >
              Sign In to Property Vendor Portal →
            </button>
          </form>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl p-6 sm:p-8 space-y-6">
            {/* 5-Step Horizontal Progress Stepper */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {STEPS.map((label, idx) => {
                const sNum = idx + 1;
                const isDone = step > sNum;
                const isActive = step === sNum;
                return (
                  <div
                    key={label}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition ${
                      isActive
                        ? 'border-[#D95A2B] bg-orange-50/70 text-[#D95A2B] ring-2 ring-[#D95A2B]/20'
                        : isDone
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-50 text-slate-400'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                        isDone
                          ? 'bg-emerald-600 text-white'
                          : isActive
                          ? 'bg-[#D95A2B] text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {isDone ? <Check className="w-3 h-3" /> : sNum}
                    </span>
                    <span className="truncate">{label.replace(/^\d+\.\s/, '')}</span>
                  </div>
                );
              })}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {error}
              </div>
            )}

            {/* Step 1: Account Setup */}
            {step === 1 && (
              <div className="space-y-4">
                <h2 className="text-lg font-black text-slate-900">Step 1: Account Setup</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Full Name / Authorized Person *
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Rajesh Kumar"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Mobile Number (10-digit) *
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="vendor@email.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Password *</label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Confirm Password *
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Profile & Location */}
            {step === 2 && (
              <div className="space-y-4">
                <h2 className="text-lg font-black text-slate-900">Step 2: Profile &amp; Location</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Property Vendor Type *
                    </label>
                    <select
                      value={vendorType}
                      onChange={(e) => setVendorType(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="Individual Owner">Individual Owner</option>
                      <option value="Real Estate Broker">Real Estate Broker</option>
                      <option value="Builder / Developer">Builder / Developer</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Agency / Firm Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={firmName}
                      onChange={(e) => setFirmName(e.target.value)}
                      placeholder="e.g., SkyLine Estates"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">City *</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">State *</label>
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="Karnataka"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Locality</label>
                    <input
                      type="text"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="Whitefield"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">PIN Code *</label>
                    <input
                      type="text"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="560066"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Full Address *
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Office / Residential street address"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Experience (Years)
                    </label>
                    <input
                      type="number"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: KYC Documents */}
            {step === 3 && (
              <div className="space-y-4">
                <h2 className="text-lg font-black text-slate-900">Step 3: KYC Documents</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      PAN Number *
                    </label>
                    <input
                      type="text"
                      value={panNumber}
                      onChange={(e) => setPanNumber(e.target.value)}
                      placeholder="ABCDE1234F"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 uppercase"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Upload PAN Card
                    </label>
                    <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 cursor-pointer text-xs font-semibold text-slate-700">
                      <Upload className="w-4 h-4 text-[#D95A2B]" />
                      <span className="truncate">{panFileName || 'Choose PAN File (JPG/PDF)'}</span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => setPanFileName(e.target.files?.[0]?.name || '')}
                      />
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Aadhaar Number *
                    </label>
                    <input
                      type="text"
                      value={aadhaarNumber}
                      onChange={(e) => setAadhaarNumber(e.target.value)}
                      placeholder="12-digit Aadhaar Number"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Upload Aadhaar Card
                    </label>
                    <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 cursor-pointer text-xs font-semibold text-slate-700">
                      <Upload className="w-4 h-4 text-[#D95A2B]" />
                      <span className="truncate">
                        {aadhaarFileName || 'Choose Aadhaar File (JPG/PDF)'}
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => setAadhaarFileName(e.target.files?.[0]?.name || '')}
                      />
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      RERA Registration No. (Optional)
                    </label>
                    <input
                      type="text"
                      value={reraNumber}
                      onChange={(e) => setReraNumber(e.target.value)}
                      placeholder="PRM/KA/RERA/..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Bank / UPI Details (Optional)
                    </label>
                    <input
                      type="text"
                      value={bankOrUpi}
                      onChange={(e) => setBankOrUpi(e.target.value)}
                      placeholder="UPI ID or Bank A/C for payouts"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Onboarding Fee Payment (₹500) */}
            {step === 4 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Summary Card */}
                <div className="lg:col-span-5 bg-[#FAF6EE] rounded-2xl border border-amber-200/80 p-5 space-y-4">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-[#D95A2B]">
                      Property Vendor Onboarding Fee
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">
                      One-time Verification &amp; Listing Activation Fee
                    </p>
                  </div>
                  <div className="space-y-2 text-sm border-y border-amber-200/70 py-3">
                    <div className="flex justify-between text-slate-600">
                      <span>Base Fee</span>
                      <span>₹423.73</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST (18%)</span>
                      <span>₹76.27</span>
                    </div>
                    <div className="flex justify-between font-black text-slate-900 text-base pt-1">
                      <span>Total Payable</span>
                      <span className="text-[#D95A2B]">₹500</span>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs text-slate-700">
                    {[
                      'Lifetime Vendor Account Activation',
                      'Verified Partner Badge on Listings',
                      'Direct Buyer & Tenant Lead Notifications',
                      'Dedicated Admin Review in 24 Hours',
                    ].map((b) => (
                      <div key={b} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Payment Panel */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {(['UPI / QR Code', 'Credit / Debit Card', 'Net Banking'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                          paymentMethod === m
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {m === 'UPI / QR Code' && <QrCode className="w-3.5 h-3.5" />}
                        {m === 'Credit / Debit Card' && <CreditCard className="w-3.5 h-3.5" />}
                        {m === 'Net Banking' && <Landmark className="w-3.5 h-3.5" />}
                        {m}
                      </button>
                    ))}
                  </div>

                  {paymentMethod === 'UPI / QR Code' ? (
                    <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3">
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                          <QrCode className="w-12 h-12 text-slate-800" />
                        </div>
                        <div className="text-xs text-slate-600">
                          <div className="font-bold text-slate-900">Scan &amp; Pay ₹500 via UPI</div>
                          <div>UPI ID: buildghar@icici</div>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="Your UPI ID (VPA), e.g., name@okaxis"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                      <input
                        type="text"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        placeholder="Transaction Reference ID / UTR (12-digit)"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-3 text-sm">
                      <div className="text-xs font-bold text-slate-700">
                        {paymentMethod} Gateway Ready — ₹500.00
                      </div>
                      <input
                        type="text"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        placeholder="Optional Reference / Transaction ID"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handlePayFeeAndContinue}
                    className="w-full py-3 rounded-xl bg-[#D95A2B] hover:bg-[#c24d22] text-white text-sm font-bold transition shadow-sm"
                  >
                    Pay ₹500 &amp; Continue →
                  </button>
                </div>
              </div>
            )}

            {/* Step 5: Review & Submit */}
            {step === 5 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-black text-slate-900">Step 5: Review &amp; Submit</h2>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                    ₹500 {onboardingFeeStatus}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="text-xs font-bold uppercase text-slate-400">Account</div>
                    <div className="font-bold text-slate-900">{name}</div>
                    <div className="text-xs text-slate-600">{phone} • {email}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="text-xs font-bold uppercase text-slate-400">Profile &amp; Location</div>
                    <div className="font-bold text-slate-900">{vendorType} {firmName ? `(${firmName})` : ''}</div>
                    <div className="text-xs text-slate-600">{city}, {stateName} - {pincode}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="text-xs font-bold uppercase text-slate-400">KYC Documents</div>
                    <div className="text-xs text-slate-700">PAN: {panNumber} • Aadhaar: {aadhaarNumber}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                    <div className="text-xs font-bold uppercase text-emerald-700">Onboarding Fee</div>
                    <div className="font-bold text-emerald-900">₹500 Paid ({paymentMethod})</div>
                    <div className="text-xs text-emerald-700">Ref: {paymentRef}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold disabled:opacity-40 inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              {step < 4 && (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="px-5 py-2.5 rounded-xl bg-[#D95A2B] hover:bg-[#c24d22] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {step === 5 && (
                <button
                  type="button"
                  onClick={handleFinalSubmit}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Submit Property Vendor Application
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
