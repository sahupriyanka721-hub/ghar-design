import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Phone, Mail, Lock, User, ArrowRight } from 'lucide-react';
import { Header } from '../../components/common/Header.js';
import { setPropertyOwnerSession } from '../../data/propertyStore.js';
import { useToast } from '../../context/ToastContext.js';

interface PropertyOwnerAuthProps {
  initialMode?: 'LOGIN' | 'REGISTER';
}

export const PropertyOwnerAuth: React.FC<PropertyOwnerAuthProps> = ({ initialMode = 'LOGIN' }) => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>(initialMode);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { success, error } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
      error('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (mode === 'REGISTER' && !name.trim()) {
      error('Please enter your full name.');
      return;
    }
    setPropertyOwnerSession({
      id: `owner-${cleanPhone}`,
      name: name.trim() || `Property Owner (${cleanPhone.slice(-4)})`,
      phone: `+91 ${cleanPhone}`,
      email: email.trim() || `${cleanPhone}@buildghar.in`,
      role: 'PROPERTY_OWNER',
    });
    success(mode === 'LOGIN' ? 'Signed in to Property Owner Desk!' : 'Property Owner account created!');
    navigate('/property-owner/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col font-sans">
      <Header />
      <main className="flex-1 flex items-center justify-center p-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-md w-full p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-[#C85A32]/10 text-[#C85A32] mx-auto flex items-center justify-center">
              <Building2 className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black text-[#1E293B]">
              {mode === 'LOGIN' ? 'Property Owner Sign In' : 'Register as Property Owner'}
            </h1>
            <p className="text-xs text-slate-500">
              List Residential or Commercial properties for Sale &amp; Rent on BuildGhar.
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('LOGIN')}
              className={`py-2 rounded-lg transition ${mode === 'LOGIN' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-500'}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('REGISTER')}
              className={`py-2 rounded-lg transition ${mode === 'REGISTER' ? 'bg-white text-[#1E293B] shadow-xs' : 'text-slate-500'}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            {mode === 'REGISTER' && (
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="font-bold text-slate-700 block mb-1">Mobile Number *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            {mode === 'REGISTER' && (
              <div>
                <label className="font-bold text-slate-700 block mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="font-bold text-slate-700 block mb-1">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#C85A32] hover:bg-[#b04d29] text-white font-black flex items-center justify-center gap-2 shadow-md transition"
            >
              <span>{mode === 'LOGIN' ? 'Sign In to Owner Dashboard' : 'Create Owner Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center text-[11px] text-slate-500">
            <Link to="/properties" className="font-bold text-[#C85A32] hover:underline">
              ← Back to Properties Marketplace
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};
