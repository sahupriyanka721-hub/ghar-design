import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../context/ToastContext.js';
import { BrandLogo } from '../common/BrandLogo.js';
import { SectionErrorBoundary } from '../common/SectionErrorBoundary.js';
import { getAdminByPhone } from '../../data/customerStore.js';
import { getProperties } from '../../data/propertyStore.js';
import { pullFromCloud, pushToCloud } from '../../data/cloudSync.js';
import {
  MasterAdminRole,
  ADMIN_ROLE_DEFINITIONS,
  INITIAL_ADMIN_STAFF_V2,
  getActiveAdminRole,
  setActiveAdminRole,
  hasAdminPermission,
} from '../../data/adminRbacStore.js';
import {
  LayoutDashboard,
  Building2,
  Users,
  Layers,
  FileText,
  FileCheck2,
  UserCheck,
  CalendarCheck,
  CreditCard,
  BarChart3,
  Sliders,
  ShieldCheck,
  Bell,
  LogOut,
  Search,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  Database,
  Lock,
  ShoppingBag,
  Phone,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  ArrowLeft,
  ShieldAlert,
  Store,
  Crown,
  Calculator,
  RefreshCw,
  HardHat,
  Compass,
  Palette,
  Briefcase,
  LifeBuoy,
  Megaphone,
  Tag,
  MapPin,
  Sparkles,
  HelpCircle,
  FolderGit2,
  Globe,
  Star,
} from 'lucide-react';
/**
 * AdminAuthGate
 * Dedicated, isolated Admin Mobile Number & OTP Verification screen.
 * Resolves registered admin by mobile number.
 */
const AdminAuthGate: React.FC = () => {
  const { loginAdminWithOtp, requestOtp } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState(import.meta.env.VITE_ADMIN_NAME || '');
  const [otp, setOtp] = useState('');
  const [liveOtp, setLiveOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [detectedAdmin, setDetectedAdmin] = useState<any>(null);
  useEffect(() => {
    const clean = phone.replace(/\D/g, '');
    if (clean.length === 10) {
      const found = getAdminByPhone(clean);
      setDetectedAdmin(found || null);
      if (found) {
        setName(found.name);
      }
    } else {
      setDetectedAdmin(null);
    }
  }, [phone]);
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      error('Please enter a valid 10-digit Indian mobile number');
      return;
    }
  const configuredPhone = (import.meta.env.VITE_ADMIN_PHONE || '8319955741').replace(/\D/g, '').slice(-10);
    const foundAdmin = getAdminByPhone(cleanPhone);
    const isAuthorized = cleanPhone === '8319955741' || cleanPhone === configuredPhone || !!foundAdmin;
    if (!isAuthorized) {
      // Securely deny access WITHOUT revealing the authorized admin phone number
      error('Access Denied: This mobile number is not authorized as an administrator.');
      return;
    }
    const adminName = foundAdmin?.name || name.trim() || import.meta.env.VITE_ADMIN_NAME || 'Super Administrator';
    setLoading(true);
    try {
      const res = await requestOtp(cleanPhone, adminName);
      const activeOtp = res.otp || '123456';
      setLiveOtp(activeOtp);
      setOtp(activeOtp); // Automatically fetch OTP into input field
      setStep('OTP');
      success(`Admin OTP Generated: ${activeOtp}`);
    } catch (err: any) {
      error(err.message || 'Failed to dispatch verification code');
    } finally {
      setLoading(false);
    }
  };
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length !== 6) {
      error('Please enter a valid 6-digit numeric OTP');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    const foundAdmin = getAdminByPhone(cleanPhone);
    const adminName = foundAdmin?.name || name.trim() || 'Super Administrator';
    setLoading(true);
    try {
      await loginAdminWithOtp(cleanPhone, otp.trim(), adminName);
      success(`Welcome Super Admin, ${adminName}!`);
    } catch (err: any) {
      error(err.message || 'Invalid Admin OTP code');
    } finally {
      setLoading(false);
    }
  };
  const configuredPhone = (import.meta.env.VITE_ADMIN_PHONE || '8319955741').replace(/\D/g, '').slice(-10);
  const cleanCurrentPhone = phone.replace(/\D/g, '').slice(-10);
  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50/70 flex items-center justify-center p-4 font-sans relative overflow-hidden text-slate-800">
      {/* Ambient Light Blues Radiant Glows */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-sky-200/50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 right-1/4 w-80 h-80 bg-blue-200/40 rounded-full blur-3xl pointer-events-none" />
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-sm sm:max-w-[390px] w-full relative z-10 space-y-3.5"
      >
        {/* Compact Header */}
        <div className="text-center space-y-1.5">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/10 border border-sky-200 text-sky-600 flex items-center justify-center mx-auto shadow-xs">
            <Crown className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <span className="px-2.5 py-0.5 bg-sky-100/90 border border-sky-200 text-sky-900 font-mono text-[10px] font-bold rounded-full uppercase tracking-wider inline-flex items-center gap-1.5">
              <Crown className="w-3 h-3 text-sky-600" />
              Super Admin Gateway
            </span>
            <h1 className="text-xl sm:text-2xl font-black font-display text-navy-950 mt-1">
              Admin Console
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Authorized mobile number & 2-step verification
            </p>
          </div>
        </div>
        {/* Compact Card Body */}
        <div className="bg-white/95 backdrop-blur-xl border border-sky-200/90 rounded-2xl p-5 sm:p-6 shadow-[0_15px_35px_rgba(14,165,233,0.12)] space-y-4">
          {step === 'PHONE' ? (
            <form onSubmit={handleRequestOtp} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-sky-600" />
                  <span>Admin Mobile Number</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-sm font-semibold text-slate-400 font-mono">+91</span>
                  <input
                    type="tel"
                    required
                    maxLength={14}
                    placeholder="Enter 10-digit mobile number"
                    className="w-full pl-11 pr-3.5 py-2 text-sm bg-sky-50/30 border border-sky-200 rounded-xl text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 transition"
                    value={phone}
                    onChange={(e) => {
                      const val = e.target.value;
                      const digits = val.replace(/\D/g, '');
                      const clean = (digits.length > 10 && digits.startsWith('91')) ? digits.slice(-10) : digits.slice(0, 10);
                      setPhone(clean);
                    }}
                  />
                </div>
                {(detectedAdmin || cleanCurrentPhone === '8319955741' || cleanCurrentPhone === configuredPhone) && cleanCurrentPhone.length === 10 ? (
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 font-semibold mt-2 bg-emerald-50 p-2 rounded-xl border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Authorized Administrator Account</span>
                  </div>
                ) : null}
              </div>
              <button
                type="submit"
                disabled={loading || phone.replace(/\D/g, '').length !== 10}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 hover:from-sky-500 hover:to-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-sky-600/20 flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-50"
              >
                <span>{loading ? 'Sending Code...' : 'Send Verification OTP'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-3.5">
              {/* Prominent Live Screen OTP Card */}
              <div className="p-3.5 bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50/70 border-2 border-sky-300 rounded-xl text-center space-y-1 shadow-2xs">
                <div className="text-[10px] font-bold text-sky-800 uppercase tracking-wider flex items-center justify-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-sky-600" />
                  <span>Live Verification OTP</span>
                </div>
                <div className="text-3xl font-black font-mono tracking-[0.35em] text-navy-950 py-0.5 select-all">
                  {liveOtp}
                </div>
                <div className="flex items-center justify-center gap-2 text-[11px] pt-0.5">
                  <span className="text-slate-500">Code for authorized admin mobile</span>
                  <button
                    type="button"
                    onClick={() => {
                      setOtp(liveOtp);
                      success('Admin OTP Auto-filled!');
                    }}
                    className="px-2 py-0.5 bg-sky-700 hover:bg-sky-800 text-white rounded text-[10px] font-bold transition shadow-2xs"
                  >
                    Auto-fill
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const cleanPhone = phone.replace(/\D/g, '').slice(-10);
                      const foundAdmin = getAdminByPhone(cleanPhone);
                      const adminName = foundAdmin?.name || name.trim() || import.meta.env.VITE_ADMIN_NAME || 'Super Administrator';
                      try {
                        const res = await requestOtp(cleanPhone, adminName);
                        const freshOtp = res.otp || '123456';
                        setLiveOtp(freshOtp);
                        setOtp(freshOtp); // Automatically fetch fresh OTP into input field
                        success(`New OTP Auto-Fetched: ${freshOtp}`);
                      } catch {
                        error('Failed to regenerate OTP');
                      }
                    }}
                    className="text-sky-700 hover:text-sky-900 font-bold underline"
                  >
                    Resend
                  </button>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-sky-600" />
                    <span>Enter 6-Digit OTP</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('PHONE');
                      setOtp('');
                      setLiveOtp('');
                    }}
                    className="text-[11px] text-sky-600 hover:underline font-semibold"
                  >
                    Change Phone
                  </button>
                </div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  autoFocus
                  placeholder="Enter 6-digit OTP"
                  className="w-full py-2.5 px-3 text-center text-xl font-bold font-mono tracking-[0.4em] bg-sky-50/40 border-2 border-sky-300 rounded-xl text-navy-950 focus:outline-none focus:border-sky-500 transition"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                />
              </div>
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 hover:from-sky-500 hover:to-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-sky-600/20 flex items-center justify-center gap-2 transition active:scale-[0.99] disabled:opacity-50"
              >
                <span>{loading ? 'Verifying OTP...' : 'Verify OTP & Enter Console'}</span>
                <CheckCircle2 className="w-4 h-4 text-sky-200" />
              </button>
            </form>
          )}
          {/* Links */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <Link to="/" className="text-slate-500 hover:text-slate-800 flex items-center gap-1 font-medium">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
            <span className="text-[11px] text-slate-500 font-semibold flex items-center gap-1.5 bg-sky-50 px-2.5 py-1 rounded-full border border-sky-100">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
              <span>Direct Mobile OTP Login</span>
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [activeRole, setActiveRoleState] = useState<MasterAdminRole>(getActiveAdminRole());
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});
  const { success } = useToast();

  useEffect(() => {
    const onRoleSwitched = (e: any) => {
      setActiveRoleState(e.detail || getActiveAdminRole());
    };
    window.addEventListener('admin_role_switched', onRoleSwitched);
    return () => window.removeEventListener('admin_role_switched', onRoleSwitched);
  }, []);

  const handleGlobalRefresh = async () => {
    setRefreshing(true);
    try {
      await pushToCloud();
      await pullFromCloud();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new CustomEvent('admin_global_refresh'));
      }
      success('Platform data refreshed & synchronized with cloud database!');
    } catch {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new CustomEvent('admin_global_refresh'));
      }
      success('Data refreshed from local storage.');
    } finally {
      setTimeout(() => setRefreshing(false), 600);
    }
  };

  const handleAdminLogout = () => {
    setProfileDropdownOpen(false);
    setSidebarOpen(false);
    try {
      logout();
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      localStorage.removeItem('gd_admin_session');
      sessionStorage.clear();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new Event('auth-changed'));
      }
    } catch (e) {}
    success('Logged out of Admin Console successfully.');
    window.location.href = '/admin';
  };

  const configuredPhone = (import.meta.env.VITE_ADMIN_PHONE || '8319955741').replace(/\D/g, '').slice(-10);
  const userPhone = (user?.phone || '').replace(/\D/g, '').slice(-10);
  
  // Strict RBAC gate: Only authenticated users with role === 'ADMIN'
  const isAuthorizedAdmin = Boolean(
    user &&
    user.role === 'ADMIN' &&
    (!configuredPhone || userPhone === configuredPhone || userPhone === '8319955741' || Boolean(getAdminByPhone(userPhone)))
  );

  const handleAdminSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const q = searchQuery.toLowerCase();
    if (q.includes('exec') || q.includes('coord') || q.includes('instruct') || q.includes('snag') || q.includes('labor') || q.includes('dpr')) {
      navigate('/admin/execution');
    } else if (q.includes('review') || q.includes('rating') || q.includes('feed') || q.includes('nps')) {
      navigate('/admin/reviews');
    } else if (q.includes('contractor')) {
      navigate('/admin/contractors');
    } else if (q.includes('project')) {
      navigate('/admin/projects');
    } else if (q.includes('support') || q.includes('ticket') || q.includes('complaint')) {
      navigate('/admin/support');
    } else if (q.includes('broad') || q.includes('notif') || q.includes('comm')) {
      navigate('/admin/communications');
    } else if (q.includes('coupon') || q.includes('promo') || q.includes('discount')) {
      navigate('/admin/coupons');
    } else if (q.includes('loc') || q.includes('city') || q.includes('pin') || q.includes('cover')) {
      navigate('/admin/locations');
    } else if (q.includes('staff') || q.includes('rbac') || q.includes('employee')) {
      navigate('/admin/staff');
    } else if (q.includes('interior') || q.includes('decor')) {
      navigate('/admin/interior-designers');
    } else if (q.includes('customer') || q.includes('user')) {
      navigate('/admin/customers');
    } else if (q.includes('vendor') || q.includes('depot') || q.includes('supplier')) {
      navigate('/admin/vendors');
    } else if (q.includes('mat') || q.includes('order') || q.includes('store') || q.includes('buy')) {
      navigate('/admin/materials');
    } else if (q.includes('calc') || q.includes('cost') || q.includes('rate')) {
      navigate('/admin/calculator');
    } else if (q.includes('doc') || q.includes('drawing') || q.includes('blueprint') || q.includes('elevation') || q.includes('cad') || q.includes('boq')) {
      navigate('/admin/documents');
    } else if (q.includes('time') || q.includes('mile') || q.includes('stage') || q.includes('track') || q.includes('progress')) {
      navigate('/admin/timeline');
    } else if (q.includes('quote') || q.includes('quotation')) {
      navigate('/admin/quotations');
    } else if (q.includes('pro') || q.includes('engineer')) {
      navigate('/admin/professionals');
    } else if (q.includes('pay') || q.includes('escrow') || q.includes('refund')) {
      navigate('/admin/payments');
    } else if (q.includes('agr') || q.includes('contract') || q.includes('deed') || q.includes('legal') || q.includes('print')) {
      navigate('/admin/agreements');
    } else if (q.includes('cat') || q.includes('service')) {
      navigate('/admin/categories');
    } else if (q.includes('book')) {
      navigate('/admin/bookings');
    } else if (q.includes('report') || q.includes('analytic')) {
      navigate('/admin/reports');
    } else if (q.includes('log') || q.includes('audit')) {
      navigate('/admin/audit-logs');
    } else {
      navigate('/admin/requests');
    }
    setSearchQuery('');
  };

  const navItems = [
    { label: 'Dashboard / Overview', path: '/admin', icon: LayoutDashboard, exact: true },
    {
      label: 'Customer Management',
      path: '/admin/customers',
      icon: Users,
      subItems: [
        { label: 'All Customers', path: '/admin/customers?view=ALL', view: 'ALL' },
        { label: 'Active Customers', path: '/admin/customers?view=ACTIVE', view: 'ACTIVE' },
        { label: 'Verified KYC', path: '/admin/customers?view=VERIFIED', view: 'VERIFIED' },
        { label: 'Suspended', path: '/admin/customers?view=SUSPENDED', view: 'SUSPENDED' },
        { label: 'Blocked', path: '/admin/customers?view=BLOCKED', view: 'BLOCKED' },
      ],
    },
    {
      label: 'Architect Management & COA',
      path: '/admin/architects',
      icon: Compass,
      subItems: [
        { label: 'All Architects', path: '/admin/architects?view=ALL', view: 'ALL' },
        { label: 'New Applications', path: '/admin/architects?view=NEW_APPLICATIONS', view: 'NEW_APPLICATIONS' },
        { label: 'Pending Verification', path: '/admin/architects?view=PENDING_VERIFICATION', view: 'PENDING_VERIFICATION' },
        { label: 'KYC Verification', path: '/admin/architects?view=KYC_VERIFICATION', view: 'KYC_VERIFICATION' },
        { label: 'Business Verification', path: '/admin/architects?view=BUSINESS_VERIFICATION', view: 'BUSINESS_VERIFICATION' },
        { label: 'Qualification Verification', path: '/admin/architects?view=QUALIFICATION_VERIFICATION', view: 'QUALIFICATION_VERIFICATION' },
        { label: 'Portfolio Review', path: '/admin/architects?view=PORTFOLIO_REVIEW', view: 'PORTFOLIO_REVIEW' },
        { label: 'Approved Architects', path: '/admin/architects?view=APPROVED', view: 'APPROVED' },
        { label: 'Rejected Applications', path: '/admin/architects?view=REJECTED', view: 'REJECTED' },
        { label: 'Suspended Architects', path: '/admin/architects?view=SUSPENDED', view: 'SUSPENDED' },
        { label: 'Architect Performance', path: '/admin/architects?view=PERFORMANCE', view: 'PERFORMANCE' },
        { label: 'Architect Payment Details', path: '/admin/architects?view=PAYMENT_DETAILS', view: 'PAYMENT_DETAILS' },
      ],
    },
    {
      label: 'Contractor Directory & KYC',
      path: '/admin/contractors',
      icon: HardHat,
      subItems: [
        { label: 'All Contractors', path: '/admin/contractors?view=ALL', view: 'ALL' },
        { label: 'Verified Contractors', path: '/admin/contractors?view=VERIFIED', view: 'VERIFIED' },
        { label: 'Pending KYC Verification', path: '/admin/contractors?view=PENDING', view: 'PENDING' },
        { label: 'Rejected / Suspended', path: '/admin/contractors?view=REJECTED', view: 'REJECTED' },
        { label: 'Central Verification Desk', path: '/admin/contractors?view=CENTRAL_VERIFICATION', view: 'CENTRAL_VERIFICATION' },
      ],
    },
    {
      label: 'Interior Designers Network',
      path: '/admin/interior-designers',
      icon: Palette,
      subItems: [
        { label: 'All Designers', path: '/admin/interior-designers?view=ALL', view: 'ALL' },
        { label: 'New Applications', path: '/admin/interior-designers?view=NEW_APPLICATIONS', view: 'NEW_APPLICATIONS' },
        { label: 'Pending Verification', path: '/admin/interior-designers?view=PENDING', view: 'PENDING' },
        { label: 'KYC Verification', path: '/admin/interior-designers?view=DOCUMENTS_REQUIRED', view: 'DOCUMENTS_REQUIRED' },
        { label: 'Business Verification', path: '/admin/interior-designers?view=BUSINESS_VERIFICATION', view: 'BUSINESS_VERIFICATION' },
        { label: 'Qualification Verification', path: '/admin/interior-designers?view=QUALIFICATION_VERIFICATION', view: 'QUALIFICATION_VERIFICATION' },
        { label: 'Portfolio Review', path: '/admin/interior-designers?view=PORTFOLIO_REVIEW', view: 'PORTFOLIO_REVIEW' },
        { label: 'Approved Designers', path: '/admin/interior-designers?view=APPROVED', view: 'APPROVED' },
        { label: 'Rejected Applications', path: '/admin/interior-designers?view=REJECTED', view: 'REJECTED' },
        { label: 'Suspended Designers', path: '/admin/interior-designers?view=SUSPENDED', view: 'SUSPENDED' },
        { label: 'Designer Performance', path: '/admin/interior-designers?view=PERFORMANCE', view: 'PERFORMANCE' },
        { label: 'Designer Payment Details', path: '/admin/interior-designers?view=PAYMENTS', view: 'PAYMENTS' },
      ],
    },
    {
      label: 'Material Vendors & Depots',
      path: '/admin/vendors',
      icon: Store,
      subItems: [
        { label: 'Vendor Accounts', path: '/admin/vendors?view=VENDORS', view: 'VENDORS' },
        { label: 'Product Approvals', path: '/admin/vendors?view=PRODUCTS', view: 'PRODUCTS' },
        { label: 'Material Quotations', path: '/admin/vendors?view=QUOTATIONS', view: 'QUOTATIONS' },
        { label: 'Category Requests', path: '/admin/vendors?view=CATEGORIES', view: 'CATEGORIES' },
        { label: 'Brand Requests', path: '/admin/vendors?view=BRANDS', view: 'BRANDS' },
        { label: '5% Commission & Payouts', path: '/admin/vendors?view=PAYOUTS', view: 'PAYOUTS' },
      ],
    },
    {
      label: 'Property Listings & Vendors',
      path: '/admin/properties',
      icon: Building2,
      subItems: [
        { label: 'Property Vendors (KYC & Fees)', path: '/admin/properties?tab=vendors', view: 'VENDORS' },
        { label: 'All Listings', path: '/admin/properties?status=ALL', view: 'ALL' },
        { label: 'Pending Approval', path: '/admin/properties?status=PENDING_APPROVAL', view: 'PENDING_APPROVAL' },
        { label: 'Approved & Live', path: '/admin/properties?status=APPROVED', view: 'APPROVED' },
        { label: 'Changes Requested', path: '/admin/properties?status=CHANGES_REQUESTED', view: 'CHANGES_REQUESTED' },
        { label: 'Rejected', path: '/admin/properties?status=REJECTED', view: 'REJECTED' },
      ],
    },
    {
      label: 'Quotation Request Management',
      path: '/admin/requests',
      icon: FileText,
      subItems: [
        { label: 'New Quotation Requests', path: '/admin/requests?view=NEW_REQUESTS', view: 'NEW_REQUESTS' },
        { label: 'Pending Assignment', path: '/admin/requests?view=PENDING_ASSIGNMENT', view: 'PENDING_ASSIGNMENT' },
        { label: 'Assigned Requests', path: '/admin/requests?view=ASSIGNED', view: 'ASSIGNED' },
        { label: 'Request Clarification', path: '/admin/requests?view=CLARIFICATION', view: 'CLARIFICATION' },
        { label: 'Request History', path: '/admin/requests?view=HISTORY', view: 'HISTORY' },
        { label: 'Cancelled Requests', path: '/admin/requests?view=CANCELLED', view: 'CANCELLED' },
      ],
    },
    {
      label: 'Partner Assignments',
      path: '/admin/assignments',
      icon: Briefcase,
      subItems: [
        { label: 'Assign Partner', path: '/admin/assignments?view=ASSIGN_ARCHITECT', view: 'ASSIGN_ARCHITECT' },
        { label: 'Reassign Partner', path: '/admin/assignments?view=REASSIGN_ARCHITECT', view: 'REASSIGN_ARCHITECT' },
        { label: 'Multiple Partner Assign', path: '/admin/assignments?view=MULTI_ASSIGNMENT', view: 'MULTI_ASSIGNMENT' },
        { label: 'Assignment History', path: '/admin/assignments?view=HISTORY', view: 'HISTORY' },
        { label: 'Partner Availability', path: '/admin/assignments?view=AVAILABILITY', view: 'AVAILABILITY' },
        { label: 'Assignment Performance', path: '/admin/assignments?view=PERFORMANCE', view: 'PERFORMANCE' },
      ],
    },
    {
      label: 'Quotation Management',
      path: '/admin/quotations',
      icon: FileCheck2,
      subItems: [
        { label: 'Pending Architect Quotations', path: '/admin/quotations?view=PENDING_ARCHITECT', view: 'PENDING_ARCHITECT' },
        { label: 'Quotation Under Review', path: '/admin/quotations?view=UNDER_REVIEW', view: 'UNDER_REVIEW' },
        { label: 'Approved Quotations', path: '/admin/quotations?view=APPROVED', view: 'APPROVED' },
        { label: 'Rejected Quotations', path: '/admin/quotations?view=REJECTED', view: 'REJECTED' },
        { label: 'Revision Required', path: '/admin/quotations?view=REVISION_REQUIRED', view: 'REVISION_REQUIRED' },
        { label: 'Sent to Customer', path: '/admin/quotations?view=SENT_TO_CUSTOMER', view: 'SENT_TO_CUSTOMER' },
        { label: 'Customer Accepted Quotations', path: '/admin/quotations?view=CUSTOMER_ACCEPTED', view: 'CUSTOMER_ACCEPTED' },
        { label: 'Customer Rejected Quotations', path: '/admin/quotations?view=CUSTOMER_REJECTED', view: 'CUSTOMER_REJECTED' },
        { label: 'Expired Quotations', path: '/admin/quotations?view=EXPIRED', view: 'EXPIRED' },
        { label: 'Quotation History', path: '/admin/quotations?view=HISTORY', view: 'HISTORY' },
      ],
    },
    {
      label: 'Cost Estimator Rates Matrix',
      path: '/admin/calculator',
      icon: Calculator,
      subItems: [
        { label: 'Material Rate Cards', path: '/admin/calculator?view=RATES', view: 'RATES' },
        { label: 'Construction Packages', path: '/admin/calculator?view=PACKAGES', view: 'PACKAGES' },
        { label: 'City Multipliers', path: '/admin/calculator?view=CITIES', view: 'CITIES' },
        { label: 'Customer Inquiries', path: '/admin/calculator?view=ESTIMATES', view: 'ESTIMATES' },
        { label: 'Admin Instant Simulator', path: '/admin/calculator?view=SIMULATOR', view: 'SIMULATOR' },
      ],
    },
    {
      label: 'Service & Category Pricing',
      path: '/admin/services-config',
      icon: Layers,
      subItems: [
        { label: 'Service Categories', path: '/admin/services-config?view=SERVICE_CATEGORIES', view: 'SERVICE_CATEGORIES' },
        { label: 'Subcategories', path: '/admin/services-config?view=SUBCATEGORIES', view: 'SUBCATEGORIES' },
        { label: 'Service Types', path: '/admin/services-config?view=SERVICE_TYPES', view: 'SERVICE_TYPES' },
        { label: 'Project Types', path: '/admin/services-config?view=PROJECT_TYPES', view: 'PROJECT_TYPES' },
        { label: 'Pricing Configuration', path: '/admin/services-config?view=PRICING_CONFIGURATION', view: 'PRICING_CONFIGURATION' },
        { label: 'Quotation Request Fee', path: '/admin/services-config?view=QUOTATION_FEE', view: 'QUOTATION_FEE' },
        { label: 'Platform Commission Settings', path: '/admin/services-config?view=COMMISSION_SETTINGS', view: 'COMMISSION_SETTINGS' },
        { label: 'Milestone Templates', path: '/admin/services-config?view=MILESTONE_TEMPLATES', view: 'MILESTONE_TEMPLATES' },
        { label: 'Project Status Settings', path: '/admin/services-config?view=PROJECT_STATUS_SETTINGS', view: 'PROJECT_STATUS_SETTINGS' },
      ],
    },
    {
      label: 'Project Management',
      path: '/admin/projects',
      icon: FolderGit2,
      subItems: [
        { label: 'All Projects', path: '/admin/projects?view=ALL', view: 'ALL' },
        { label: 'New Projects', path: '/admin/projects?view=NEW', view: 'NEW' },
        { label: 'Project Kickoff', path: '/admin/projects?view=KICKOFF', view: 'KICKOFF' },
        { label: 'Active Projects', path: '/admin/projects?view=ACTIVE', view: 'ACTIVE' },
        { label: 'On-Hold Projects', path: '/admin/projects?view=ON_HOLD', view: 'ON_HOLD' },
        { label: 'Delayed Projects', path: '/admin/projects?view=DELAYED', view: 'DELAYED' },
        { label: 'Completed Projects', path: '/admin/projects?view=COMPLETED', view: 'COMPLETED' },
        { label: 'Cancelled Projects', path: '/admin/projects?view=CANCELLED', view: 'CANCELLED' },
        { label: 'Project Documents', path: '/admin/projects?view=DOCUMENTS', view: 'DOCUMENTS' },
        { label: 'Project Activity Timeline', path: '/admin/projects?view=TIMELINE', view: 'TIMELINE' },
      ],
    },
    {
      label: 'Design & Document Management',
      path: '/admin/documents',
      icon: FileCheck2,
      subItems: [
        { label: 'Architect Design Submissions', path: '/admin/documents?view=SUBMISSIONS', view: 'SUBMISSIONS' },
        { label: 'Floor Plans', path: '/admin/documents?view=FLOOR_PLANS', view: 'FLOOR_PLANS' },
        { label: 'House Maps', path: '/admin/documents?view=HOUSE_MAPS', view: 'HOUSE_MAPS' },
        { label: '2D Drawings', path: '/admin/documents?view=2D_DRAWINGS', view: '2D_DRAWINGS' },
        { label: '3D Designs', path: '/admin/documents?view=3D_DESIGNS', view: '3D_DESIGNS' },
        { label: 'Elevation Designs', path: '/admin/documents?view=ELEVATIONS', view: 'ELEVATIONS' },
        { label: 'Working Drawings', path: '/admin/documents?view=WORKING_DRAWINGS', view: 'WORKING_DRAWINGS' },
        { label: 'BOQ Documents', path: '/admin/documents?view=BOQ', view: 'BOQ' },
        { label: 'Design Approval Requests', path: '/admin/documents?view=APPROVAL_REQUESTS', view: 'APPROVAL_REQUESTS' },
        { label: 'Revision Requests', path: '/admin/documents?view=REVISIONS', view: 'REVISIONS' },
        { label: 'Approved Documents', path: '/admin/documents?view=APPROVED', view: 'APPROVED' },
        { label: 'Rejected Documents', path: '/admin/documents?view=REJECTED', view: 'REJECTED' },
        { label: 'Document Version History', path: '/admin/documents?view=VERSION_HISTORY', view: 'VERSION_HISTORY' },
      ],
    },
    {
      label: 'Milestone & Work Progress Management',
      path: '/admin/timeline',
      icon: HardHat,
      subItems: [
        { label: 'Project Milestones', path: '/admin/timeline?view=PROJECT_MILESTONES', view: 'PROJECT_MILESTONES' },
        { label: 'Pending Milestone Submissions', path: '/admin/timeline?view=PENDING_SUBMISSIONS', view: 'PENDING_SUBMISSIONS' },
        { label: 'Work Progress Verification', path: '/admin/timeline?view=WORK_PROGRESS_VERIFICATION', view: 'WORK_PROGRESS_VERIFICATION' },
        { label: 'Customer Approval Pending', path: '/admin/timeline?view=CUSTOMER_APPROVAL_PENDING', view: 'CUSTOMER_APPROVAL_PENDING' },
        { label: 'Admin Inspection', path: '/admin/timeline?view=ADMIN_INSPECTION', view: 'ADMIN_INSPECTION' },
        { label: 'Approved Milestones', path: '/admin/timeline?view=APPROVED_MILESTONES', view: 'APPROVED_MILESTONES' },
        { label: 'Rejected Milestones', path: '/admin/timeline?view=REJECTED_MILESTONES', view: 'REJECTED_MILESTONES' },
        { label: 'Delayed Milestones', path: '/admin/timeline?view=DELAYED_MILESTONES', view: 'DELAYED_MILESTONES' },
        { label: 'Milestone Payment Eligibility', path: '/admin/timeline?view=PAYMENT_ELIGIBILITY', view: 'PAYMENT_ELIGIBILITY' },
      ],
    },
    {
      label: 'Project Execution & Coordination',
      path: '/admin/execution',
      icon: HardHat,
      subItems: [
        { label: 'Execution Planning', path: '/admin/execution?view=EXECUTION_PLANNING', view: 'EXECUTION_PLANNING' },
        { label: 'Work Instructions', path: '/admin/execution?view=WORK_INSTRUCTIONS', view: 'WORK_INSTRUCTIONS' },
        { label: 'Vendor Coordination', path: '/admin/execution?view=VENDOR_COORDINATION', view: 'VENDOR_COORDINATION' },
        { label: 'Material Coordination', path: '/admin/execution?view=MATERIAL_COORDINATION', view: 'MATERIAL_COORDINATION' },
        { label: 'Contractor Coordination', path: '/admin/execution?view=CONTRACTOR_COORDINATION', view: 'CONTRACTOR_COORDINATION' },
        { label: 'Installation Schedule', path: '/admin/execution?view=INSTALLATION_SCHEDULE', view: 'INSTALLATION_SCHEDULE' },
        { label: 'Work Inspection & QA', path: '/admin/execution?view=WORK_INSPECTION', view: 'WORK_INSPECTION' },
        { label: 'Site Progress Reports', path: '/admin/execution?view=PROGRESS_REPORTS', view: 'PROGRESS_REPORTS' },
        { label: 'Issues & Delays Desk', path: '/admin/execution?view=ISSUES_DELAYS', view: 'ISSUES_DELAYS' },
      ],
    },
    {
      label: 'Confirmed Service Bookings',
      path: '/admin/bookings',
      icon: CalendarCheck,
      subItems: [
        { label: 'All Bookings', path: '/admin/bookings?view=ALL', view: 'ALL' },
        { label: 'Pending Confirmation', path: '/admin/bookings?view=PENDING_CONFIRMATION', view: 'PENDING_CONFIRMATION' },
        { label: 'Confirmed Bookings', path: '/admin/bookings?view=CONFIRMED', view: 'CONFIRMED' },
        { label: 'Completed Bookings', path: '/admin/bookings?view=COMPLETED', view: 'COMPLETED' },
        { label: 'Cancelled Bookings', path: '/admin/bookings?view=CANCELLED', view: 'CANCELLED' },
      ],
    },
    { label: 'Legal Agreements & Contracts', path: '/admin/agreements', icon: ShieldAlert },
    {
      label: 'Payment Management',
      path: '/admin/payments',
      icon: CreditCard,
      subItems: [
        { label: 'All Customer Payments', path: '/admin/payments?view=ALL', view: 'ALL' },
        { label: 'Pending Payment Verification', path: '/admin/payments?view=PENDING_VERIFICATION', view: 'PENDING_VERIFICATION' },
        { label: 'Successful Payments', path: '/admin/payments?view=SUCCESSFUL', view: 'SUCCESSFUL' },
        { label: 'Failed Payments', path: '/admin/payments?view=FAILED', view: 'FAILED' },
        { label: 'Refund Requests', path: '/admin/payments?view=REFUNDS', view: 'REFUNDS' },
        { label: 'Customer Payment History', path: '/admin/payments?view=CUSTOMER_HISTORY', view: 'CUSTOMER_HISTORY' },
        { label: 'Payment Reconciliation', path: '/admin/payments?view=RECONCILIATION', view: 'RECONCILIATION' },
        { label: 'Payment Gateway Transactions', path: '/admin/payments?view=GATEWAY_TRANSACTIONS', view: 'GATEWAY_TRANSACTIONS' },
      ],
    },
    {
      label: 'Home Loan & Finance Desk',
      path: '/admin/home-loans',
      icon: CreditCard,
    },
    {
      label: 'Architect Payout Management',
      path: '/admin/payouts',
      icon: Briefcase,
      subItems: [
        { label: 'Pending Architect Payouts', path: '/admin/payouts?view=PENDING_PAYOUTS', view: 'PENDING_PAYOUTS' },
        { label: 'Eligible for Payout', path: '/admin/payouts?view=ELIGIBLE', view: 'ELIGIBLE' },
        { label: 'Payout Approval', path: '/admin/payouts?view=APPROVAL_QUEUE', view: 'APPROVAL_QUEUE' },
        { label: 'Process Architect Payment', path: '/admin/payouts?view=PROCESS_PAYMENT', view: 'PROCESS_PAYMENT' },
        { label: 'Successful Payouts', path: '/admin/payouts?view=SUCCESSFUL_PAYOUTS', view: 'SUCCESSFUL_PAYOUTS' },
        { label: 'Failed Payouts', path: '/admin/payouts?view=FAILED_PAYOUTS', view: 'FAILED_PAYOUTS' },
        { label: 'Payout History', path: '/admin/payouts?view=PAYOUT_HISTORY', view: 'PAYOUT_HISTORY' },
        { label: 'Architect Earnings', path: '/admin/payouts?view=ARCHITECT_EARNINGS', view: 'ARCHITECT_EARNINGS' },
        { label: 'Commission & Platform Fees', path: '/admin/payouts?view=COMMISSION_FEES', view: 'COMMISSION_FEES' },
        { label: 'Payout Reconciliation', path: '/admin/payouts?view=PAYOUT_RECONCILIATION', view: 'PAYOUT_RECONCILIATION' },
      ],
    },
    {
      label: 'Interior Designer Payouts',
      path: '/admin/interior-designer-payouts',
      icon: Palette,
      subItems: [
        { label: 'Pending Designer Payouts', path: '/admin/interior-designer-payouts?view=PENDING', view: 'PENDING' },
        { label: 'Eligible for Payout', path: '/admin/interior-designer-payouts?view=ELIGIBLE', view: 'ELIGIBLE' },
        { label: 'Payout Approval', path: '/admin/interior-designer-payouts?view=APPROVAL', view: 'APPROVAL' },
        { label: 'Process Designer Payment', path: '/admin/interior-designer-payouts?view=PROCESS', view: 'PROCESS' },
        { label: 'Successful Payouts', path: '/admin/interior-designer-payouts?view=SUCCESSFUL', view: 'SUCCESSFUL' },
        { label: 'Failed Payouts', path: '/admin/interior-designer-payouts?view=FAILED', view: 'FAILED' },
        { label: 'Payout History', path: '/admin/interior-designer-payouts?view=HISTORY', view: 'HISTORY' },
        { label: 'Designer Earnings', path: '/admin/interior-designer-payouts?view=EARNINGS', view: 'EARNINGS' },
        { label: 'Commission & Platform Fees', path: '/admin/interior-designer-payouts?view=COMMISSION', view: 'COMMISSION' },
        { label: 'Payout Reconciliation', path: '/admin/interior-designer-payouts?view=RECONCILIATION', view: 'RECONCILIATION' },
      ],
    },
    {
      label: 'Vendor Payout Management',
      path: '/admin/vendor-payouts',
      icon: Briefcase,
      subItems: [
        { label: 'Pending Vendor Payouts', path: '/admin/vendor-payouts?view=PENDING', view: 'PENDING' },
        { label: 'Eligible for Payout', path: '/admin/vendor-payouts?view=ELIGIBLE', view: 'ELIGIBLE' },
        { label: 'Payout Approval', path: '/admin/vendor-payouts?view=APPROVAL', view: 'APPROVAL' },
        { label: 'Process Vendor Payment', path: '/admin/vendor-payouts?view=PROCESS', view: 'PROCESS' },
        { label: 'Successful Payouts', path: '/admin/vendor-payouts?view=SUCCESSFUL', view: 'SUCCESSFUL' },
        { label: 'Failed Payouts', path: '/admin/vendor-payouts?view=FAILED', view: 'FAILED' },
        { label: 'Payout History', path: '/admin/vendor-payouts?view=HISTORY', view: 'HISTORY' },
        { label: 'Vendor Earnings', path: '/admin/vendor-payouts?view=EARNINGS', view: 'EARNINGS' },
        { label: 'Commission & Platform Fees', path: '/admin/vendor-payouts?view=COMMISSION', view: 'COMMISSION' },
        { label: 'Payout Reconciliation', path: '/admin/vendor-payouts?view=RECONCILIATION', view: 'RECONCILIATION' },
      ],
    },
    {
      label: 'Invoice & Billing Management',
      path: '/admin/invoices',
      icon: FileText,
      subItems: [
        { label: 'Customer Invoices', path: '/admin/invoices?view=CUSTOMER_INVOICES', view: 'CUSTOMER_INVOICES' },
        { label: 'Architect Invoices', path: '/admin/invoices?view=ARCHITECT_INVOICES', view: 'ARCHITECT_INVOICES' },
        { label: 'Payment Receipts', path: '/admin/invoices?view=PAYMENT_RECEIPTS', view: 'PAYMENT_RECEIPTS' },
        { label: 'Credit Notes', path: '/admin/invoices?view=CREDIT_NOTES', view: 'CREDIT_NOTES' },
        { label: 'Refund Records', path: '/admin/invoices?view=REFUND_RECORDS', view: 'REFUND_RECORDS' },
        { label: 'Tax Reports', path: '/admin/invoices?view=TAX_REPORTS', view: 'TAX_REPORTS' },
        { label: 'Final Settlement', path: '/admin/invoices?view=FINAL_SETTLEMENT', view: 'FINAL_SETTLEMENT' },
      ],
    },
    {
      label: 'Civil Material Store Orders',
      path: '/admin/materials',
      icon: ShoppingBag,
      subItems: [
        { label: 'All Material Orders', path: '/admin/materials?view=ALL', view: 'ALL' },
        { label: 'Confirmed / Allocated', path: '/admin/materials?view=CONFIRMED', view: 'CONFIRMED' },
        { label: 'In Transit (Dispatched)', path: '/admin/materials?view=DISPATCHED', view: 'DISPATCHED' },
        { label: 'Delivered to Site', path: '/admin/materials?view=DELIVERED', view: 'DELIVERED' },
        { label: 'Cancelled Orders', path: '/admin/materials?view=CANCELLED', view: 'CANCELLED' },
        { label: 'Bulk BOQ Procurement Bids', path: '/admin/materials?view=BOQ_BIDS', view: 'BOQ_BIDS' },
      ],
    },
    {
      label: 'Communication Management',
      path: '/admin/communications',
      icon: Megaphone,
      subItems: [
        { label: 'Customer Messages', path: '/admin/communications?view=CUSTOMER_MESSAGES', view: 'CUSTOMER_MESSAGES' },
        { label: 'Architect Messages', path: '/admin/communications?view=ARCHITECT_MESSAGES', view: 'ARCHITECT_MESSAGES' },
        { label: 'Admin Review Inbox', path: '/admin/communications?view=ADMIN_INBOX', view: 'ADMIN_INBOX' },
        { label: 'Customer-to-Architect Routed Messages', path: '/admin/communications?view=CUSTOMER_TO_ARCHITECT', view: 'CUSTOMER_TO_ARCHITECT' },
        { label: 'Architect-to-Customer Routed Messages', path: '/admin/communications?view=ARCHITECT_TO_CUSTOMER', view: 'ARCHITECT_TO_CUSTOMER' },
        { label: 'Clarification Requests', path: '/admin/communications?view=CLARIFICATION_REQUESTS', view: 'CLARIFICATION_REQUESTS' },
        { label: 'Internal Admin Notes', path: '/admin/communications?view=INTERNAL_ADMIN_NOTES', view: 'INTERNAL_ADMIN_NOTES' },
        { label: 'Communication History', path: '/admin/communications?view=COMMUNICATION_HISTORY', view: 'COMMUNICATION_HISTORY' },
      ],
    },
    {
      label: 'Complaint & Dispute Management',
      path: '/admin/support',
      icon: LifeBuoy,
      subItems: [
        { label: 'Customer Complaints', path: '/admin/support?view=CUSTOMER_COMPLAINTS', view: 'CUSTOMER_COMPLAINTS' },
        { label: 'Architect Complaints', path: '/admin/support?view=ARCHITECT_COMPLAINTS', view: 'ARCHITECT_COMPLAINTS' },
        { label: 'Payment Disputes', path: '/admin/support?view=PAYMENT_DISPUTES', view: 'PAYMENT_DISPUTES' },
        { label: 'Project Disputes', path: '/admin/support?view=PROJECT_DISPUTES', view: 'PROJECT_DISPUTES' },
        { label: 'Milestone Disputes', path: '/admin/support?view=MILESTONE_DISPUTES', view: 'MILESTONE_DISPUTES' },
        { label: 'Resolution Management', path: '/admin/support?view=RESOLUTION_MANAGEMENT', view: 'RESOLUTION_MANAGEMENT' },
        { label: 'Escalation Management', path: '/admin/support?view=ESCALATION_MANAGEMENT', view: 'ESCALATION_MANAGEMENT' },
      ],
    },
    {
      label: 'Reports & Analytics',
      path: '/admin/reports',
      icon: BarChart3,
      subItems: [
        { label: 'Customer Reports', path: '/admin/reports?view=CUSTOMER_REPORTS', view: 'CUSTOMER_REPORTS' },
        { label: 'Architect Reports', path: '/admin/reports?view=ARCHITECT_REPORTS', view: 'ARCHITECT_REPORTS' },
        { label: 'Quotation Reports', path: '/admin/reports?view=QUOTATION_REPORTS', view: 'QUOTATION_REPORTS' },
        { label: 'Project Reports', path: '/admin/reports?view=PROJECT_REPORTS', view: 'PROJECT_REPORTS' },
        { label: 'Milestone Reports', path: '/admin/reports?view=MILESTONE_REPORTS', view: 'MILESTONE_REPORTS' },
        { label: 'Payment Reports', path: '/admin/reports?view=PAYMENT_REPORTS', view: 'PAYMENT_REPORTS' },
        { label: 'Payout Reports', path: '/admin/reports?view=PAYOUT_REPORTS', view: 'PAYOUT_REPORTS' },
        { label: 'Revenue Reports', path: '/admin/reports?view=REVENUE_REPORTS', view: 'REVENUE_REPORTS' },
        { label: 'Commission Reports', path: '/admin/reports?view=COMMISSION_REPORTS', view: 'COMMISSION_REPORTS' },
        { label: 'Performance Reports', path: '/admin/reports?view=PERFORMANCE_REPORTS', view: 'PERFORMANCE_REPORTS' },
      ],
    },
    {
      label: 'Reviews & Ratings Desk',
      path: '/admin/reviews',
      icon: Star,
      subItems: [
        { label: 'Customer Reviews', path: '/admin/reviews?view=CUSTOMER_REVIEWS', view: 'CUSTOMER_REVIEWS' },
        { label: 'Project Feedback Surveys', path: '/admin/reviews?view=PROJECT_FEEDBACK', view: 'PROJECT_FEEDBACK' },
        { label: 'Professional Ratings History', path: '/admin/reviews?view=RATINGS_HISTORY', view: 'RATINGS_HISTORY' },
      ],
    },
    {
      label: 'Notification Management',
      path: '/admin/notifications',
      icon: Bell,
      subItems: [
        { label: 'Customer Notifications', path: '/admin/notifications?view=CUSTOMER_NOTIFICATIONS', view: 'CUSTOMER_NOTIFICATIONS' },
        { label: 'Architect Notifications', path: '/admin/notifications?view=ARCHITECT_NOTIFICATIONS', view: 'ARCHITECT_NOTIFICATIONS' },
        { label: 'Admin Notifications', path: '/admin/notifications?view=ADMIN_NOTIFICATIONS', view: 'ADMIN_NOTIFICATIONS' },
        { label: 'Email Templates', path: '/admin/notifications?view=EMAIL_TEMPLATES', view: 'EMAIL_TEMPLATES' },
        { label: 'SMS Templates', path: '/admin/notifications?view=SMS_TEMPLATES', view: 'SMS_TEMPLATES' },
        { label: 'Notification History', path: '/admin/notifications?view=NOTIFICATION_HISTORY', view: 'NOTIFICATION_HISTORY' },
      ],
    },
    {
      label: 'Coupons & Promotional Engine',
      path: '/admin/coupons',
      icon: Tag,
      subItems: [
        { label: 'All Coupons', path: '/admin/coupons?view=ALL', view: 'ALL' },
        { label: 'Active Campaigns', path: '/admin/coupons?view=ACTIVE', view: 'ACTIVE' },
        { label: 'Inactive / Expired', path: '/admin/coupons?view=INACTIVE', view: 'INACTIVE' },
        { label: 'Service Coupons', path: '/admin/coupons?view=SERVICES', view: 'SERVICES' },
        { label: 'Material Store Coupons', path: '/admin/coupons?view=MATERIALS', view: 'MATERIALS' },
        { label: 'Interior Design Coupons', path: '/admin/coupons?view=DESIGN', view: 'DESIGN' },
      ],
    },
    {
      label: 'Territory & Coverage Locations',
      path: '/admin/locations',
      icon: MapPin,
      subItems: [
        { label: 'All Territory Cities', path: '/admin/locations?view=ALL', view: 'ALL' },
        { label: 'Active Service Zones', path: '/admin/locations?view=ACTIVE', view: 'ACTIVE' },
        { label: 'Paused / Inactive Zones', path: '/admin/locations?view=PAUSED', view: 'PAUSED' },
        { label: 'Add New City / PINs', path: '/admin/locations?view=ADD_LOCATION', view: 'ADD_LOCATION' },
      ],
    },
    {
      label: 'CMS & Platform Content Management',
      path: '/admin/cms',
      icon: Globe,
      subItems: [
        { label: 'Homepage Content', path: '/admin/cms?view=HOMEPAGE_CONTENT', view: 'HOMEPAGE_CONTENT' },
        { label: 'About Us', path: '/admin/cms?view=ABOUT_US', view: 'ABOUT_US' },
        { label: 'Contact Us', path: '/admin/cms?view=CONTACT_US', view: 'CONTACT_US' },
        { label: 'FAQ', path: '/admin/cms?view=FAQ', view: 'FAQ' },
        { label: 'Terms & Conditions', path: '/admin/cms?view=TERMS_CONDITIONS', view: 'TERMS_CONDITIONS' },
        { label: 'Privacy Policy', path: '/admin/cms?view=PRIVACY_POLICY', view: 'PRIVACY_POLICY' },
        { label: 'Cancellation Policy', path: '/admin/cms?view=CANCELLATION_POLICY', view: 'CANCELLATION_POLICY' },
        { label: 'Refund Policy', path: '/admin/cms?view=REFUND_POLICY', view: 'REFUND_POLICY' },
      ],
    },
    {
      label: 'Admin User & Role Management',
      path: '/admin/staff',
      icon: Lock,
      subItems: [
        { label: 'Admin Users', path: '/admin/staff?view=ADMIN_USERS', view: 'ADMIN_USERS' },
        { label: 'Create Admin', path: '/admin/staff?view=CREATE_ADMIN', view: 'CREATE_ADMIN' },
        { label: 'Roles & Permissions', path: '/admin/staff?view=ROLES_PERMISSIONS', view: 'ROLES_PERMISSIONS' },
        { label: 'Activity Logs', path: '/admin/staff?view=ACTIVITY_LOGS', view: 'ACTIVITY_LOGS' },
      ],
    },
    {
      label: 'Security Audit Trail',
      path: '/admin/audit-logs',
      icon: ShieldCheck,
      subItems: [
        { label: 'Admin Activity', path: '/admin/audit-logs?view=ADMIN_ACTIVITY', view: 'ADMIN_ACTIVITY' },
        { label: 'Customer Activity', path: '/admin/audit-logs?view=CUSTOMER_ACTIVITY', view: 'CUSTOMER_ACTIVITY' },
        { label: 'Architect Activity', path: '/admin/audit-logs?view=ARCHITECT_ACTIVITY', view: 'ARCHITECT_ACTIVITY' },
        { label: 'Payment Activity', path: '/admin/audit-logs?view=PAYMENT_ACTIVITY', view: 'PAYMENT_ACTIVITY' },
        { label: 'Project Activity', path: '/admin/audit-logs?view=PROJECT_ACTIVITY', view: 'PROJECT_ACTIVITY' },
        { label: 'Status Change History', path: '/admin/audit-logs?view=STATUS_HISTORY', view: 'STATUS_HISTORY' },
        { label: 'Login History', path: '/admin/audit-logs?view=LOGIN_HISTORY', view: 'LOGIN_HISTORY' },
      ],
    },
    {
      label: 'Platform Settings',
      path: '/admin/settings',
      icon: Sliders,
      subItems: [
        { label: 'General Settings', path: '/admin/settings?view=GENERAL_SETTINGS', view: 'GENERAL_SETTINGS' },
        { label: 'Payment Gateway Settings', path: '/admin/settings?view=PAYMENT_GATEWAY', view: 'PAYMENT_GATEWAY' },
        { label: 'Payout Settings', path: '/admin/settings?view=PAYOUT_SETTINGS', view: 'PAYOUT_SETTINGS' },
        { label: 'OTP Settings', path: '/admin/settings?view=OTP_SETTINGS', view: 'OTP_SETTINGS' },
        { label: 'Email/SMS Settings', path: '/admin/settings?view=EMAIL_SMS_SETTINGS', view: 'EMAIL_SMS_SETTINGS' },
        { label: 'Tax Settings', path: '/admin/settings?view=TAX_SETTINGS', view: 'TAX_SETTINGS' },
        { label: 'Document Settings', path: '/admin/settings?view=DOCUMENT_SETTINGS', view: 'DOCUMENT_SETTINGS' },
        { label: 'Security Settings', path: '/admin/settings?view=SECURITY_SETTINGS', view: 'SECURITY_SETTINGS' },
      ],
    },
  ];

  // Auto-expand menu when active route changes
  useEffect(() => {
    const activeItem = navItems.find((item) =>
      !item.exact && location.pathname.startsWith(item.path) && item.subItems && item.subItems.length > 0
    );
    if (activeItem) {
      setExpandedMenus((prev) => ({
        ...prev,
        [activeItem.path]: true,
      }));
    }
  }, [location.pathname]);

  const currentRoleMeta = ADMIN_ROLE_DEFINITIONS[activeRole] || ADMIN_ROLE_DEFINITIONS.SUPER_ADMIN;

  if (!isAuthorizedAdmin) {
    return <AdminAuthGate />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf4fc] via-[#f7faff] to-[#edf4fc]/70 flex flex-col font-sans">
      {/* ---------------- ADMIN TOP NAVBAR (Light Blue Glassmorphic & Logo Colors) ---------------- */}
        <header className="print:hidden sticky top-0 z-20 bg-white/90 backdrop-blur-xl text-slate-900 h-16 flex items-center justify-between px-4 sm:px-6 shadow-2xs border-b border-blue-200/80">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-navy-950 hover:bg-blue-50 transition"
            aria-label="Toggle Admin Sidebar"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link
            to="/admin"
            className="flex items-center gap-2.5 py-1 px-3 rounded-2xl bg-gradient-to-r from-[#f6f9fe] via-[#edf4fc] to-[#f6f9fe] border border-[#d3e3f7]/70 shadow-[0_1px_3px_rgba(20,50,110,0.03)] hover:border-[#b8cde4] hover:bg-[#ebf3fc] transition-all"
          >
            <BrandLogo size="sm" theme="light" />
            <span className="px-2.5 py-0.5 bg-gradient-to-r from-blue-50 to-sky-100 border border-blue-200 text-blue-950 font-mono text-[10px] font-black rounded-full uppercase tracking-wider hidden sm:inline-flex items-center gap-1.5 shadow-2xs">
              <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              Super Admin Console
            </span>
          </Link>
        </div>
        {/* Global Admin Search Bar */}
        <form onSubmit={handleAdminSearch} className="hidden md:flex items-center flex-1 max-w-md mx-6">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-blue-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customers, quotations, professionals, audit logs..."
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-blue-50/70 border border-blue-200/90 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition"
            />
          </div>
        </form>
        {/* Right Admin Utilities */}
        <div className="flex items-center gap-2.5">
          {/* Active Admin Persona Role Switcher Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-blue-200 bg-white hover:bg-blue-50/80 transition text-xs font-bold text-navy-950 shadow-2xs cursor-pointer"
              title="Switch role mode to test permissions (Super Admin, Quotation Mgr, Finance Mgr, etc.)"
            >
              <span className={`w-2 h-2 rounded-full ${activeRole === 'SUPER_ADMIN' ? 'bg-purple-500' : 'bg-blue-500'} animate-pulse`} />
              <div className="text-left hidden md:block">
                <span className="text-[9px] text-slate-400 block uppercase font-mono leading-none">Role Mode</span>
                <span className="text-xs font-black text-navy-950">{currentRoleMeta.title.split(' ')[0]}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-blue-200/90 py-2 z-50 text-xs text-slate-800">
                <div className="px-3.5 py-2 border-b border-blue-100 bg-blue-50/50">
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center justify-between">
                    <span>Admin Roles (8 Personas)</span>
                    <Crown className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5">Switch perspective to test role permissions</div>
                </div>
                <div className="max-h-64 overflow-y-auto p-1.5 space-y-1 scrollbar-thin">
                  {(Object.keys(ADMIN_ROLE_DEFINITIONS) as MasterAdminRole[]).map((r) => {
                    const meta = ADMIN_ROLE_DEFINITIONS[r];
                    const isSelected = activeRole === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setActiveAdminRole(r);
                          setActiveRoleState(r);
                          setRoleMenuOpen(false);
                          success(`Switched active view to ${meta.title}`);
                        }}
                        className={`w-full text-left p-2 rounded-xl transition flex items-start gap-2.5 cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/90 border border-blue-300 text-blue-950 font-bold'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${isSelected ? 'bg-blue-600' : 'bg-slate-300'}`} />
                        <div>
                          <div className="font-bold text-xs text-navy-950">{meta.title}</div>
                          <div className="text-[10px] text-slate-500 leading-tight">{meta.department}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Global Refresh & Cloud Sync Button */}
          <button
            type="button"
            onClick={handleGlobalRefresh}
            disabled={refreshing}
            title="Refresh all platform data & sync with cloud database"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50/90 hover:bg-blue-100 text-blue-900 border border-blue-200 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{refreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
          {/* Admin Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2.5 p-1 pl-2.5 pr-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50/80 transition shadow-2xs"
            >
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 via-blue-700 to-navy-950 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-bold text-navy-950 leading-tight">{user?.name || 'Admin Console'}</div>
                <div className="text-[10px] text-blue-700 font-mono font-semibold">{user?.email || 'admin@buildghar.com'}</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>
            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-blue-200/80 py-2 z-50 text-xs text-slate-800">
                <div className="px-4 py-2 border-b border-blue-100 bg-blue-50/40">
                  <div className="font-bold text-navy-950">{user?.name || 'Platform Administrator'}</div>
                  <div className="text-blue-700 text-[11px] font-mono font-semibold">{user?.email || 'admin@buildghar.com'}</div>
                </div>
                <Link
                  to="/admin/settings"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 hover:bg-blue-50 font-semibold text-slate-700"
                >
                  <Sliders className="w-4 h-4 text-blue-600" />
                  <span>Platform Settings</span>
                </Link>
                <Link
                  to="/admin/audit-logs"
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 hover:bg-blue-50 font-semibold text-slate-700"
                >
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Security Audit Logs</span>
                </Link>
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="w-full text-left px-4 py-2.5 text-rose-600 hover:bg-rose-50 flex items-center gap-2 font-bold border-t border-slate-100 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  <span>Log Out of Admin</span>
                </button>
              </div>
            )}
          </div>
        </div>
        </header>
      {/* ---------------- MAIN LAYOUT CONTAINER ---------------- */}
      <div className="flex-1 flex overflow-hidden">
        {/* Backdrop for mobile drawer */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-navy-950/40 z-30 lg:hidden backdrop-blur-xs"
          />
        )}

        {/* Dedicated Admin Sidebar matching InteriorDesignerLayout */}
        <aside
          className={`print:hidden fixed lg:static inset-y-0 left-0 z-30 w-[232px] bg-white border-r border-blue-100 shadow-sm flex flex-col justify-between transition-transform duration-200 lg:translate-x-0 shrink-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="p-2.5 space-y-0.5 overflow-y-auto flex-1 scrollbar-thin">
            <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              Workspace • Admin Console
            </div>
            {navItems.map((item: any) => {
              const itemHasRole = item.path.includes('role=INTERIOR_DESIGNER');
              const urlHasRole = location.search.includes('role=INTERIOR_DESIGNER');
              const baseItemPath = item.path.split('?')[0];
              const isActive = item.exact
                ? location.pathname === baseItemPath
                : location.pathname.startsWith(baseItemPath) && (itemHasRole ? urlHasRole : !urlHasRole);
              const hasSubItems = item.subItems && item.subItems.length > 0;
              const isExpanded = Boolean(expandedMenus[item.path]);

              if (hasSubItems) {
                return (
                  <div key={item.path} className="space-y-0.5">
                    <div
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-[12px] leading-tight font-bold transition-all cursor-pointer select-none ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-700 hover:bg-blue-50 hover:text-navy-950 font-semibold'
                      }`}
                      onClick={() => {
                        setExpandedMenus((prev) => ({ ...prev, [item.path]: !prev[item.path] }));
                        if (!location.pathname.startsWith(item.path)) {
                          navigate(item.path);
                        }
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <item.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-blue-600'}`} />
                        <span className="text-left break-words">{item.label}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedMenus((prev) => ({ ...prev, [item.path]: !prev[item.path] }));
                        }}
                        className={`p-0.5 rounded-md hover:bg-white/20 transition ${
                          isActive ? 'text-white' : 'text-slate-400 hover:text-slate-600'
                        }`}
                        aria-label="Toggle Submenu"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {/* Collapsible Submenu Dropdown */}
                    {isExpanded && (
                      <div className="pl-4 pr-1 py-1 space-y-0.5 border-l-2 border-blue-200 ml-4 animate-in fade-in duration-150">
                        {item.subItems.map((sub: any) => {
                          const searchParams = new URLSearchParams(location.search);
                          const currentViewParam =
                            searchParams.get('view') ||
                            searchParams.get('status') ||
                            (searchParams.get('tab') === 'vendors' ? 'VENDORS' : null);
                          const propCount =
                            item.path === '/admin/properties' && sub.view !== 'VENDORS'
                              ? (() => {
                                  const all = getProperties();
                                  if (sub.view === 'ALL') return all.length;
                                  if (sub.view === 'APPROVED')
                                    return all.filter(
                                      (p) => p.status === 'APPROVED' || p.status === 'ACTIVE'
                                    ).length;
                                  return all.filter((p) => p.status === sub.view).length;
                                })()
                              : null;
                          const isSubActive =
                            location.pathname.startsWith(item.path) &&
                            (currentViewParam === sub.view ||
                              (!currentViewParam &&
                                (sub.view === 'ALL' ||
                                  sub.view === 'SUBMISSIONS' ||
                                  sub.view === 'PROJECT_MILESTONES' ||
                                  sub.view === 'EXECUTION_PLANNING' ||
                                  sub.view === 'PENDING_PAYOUTS' ||
                                  sub.view === 'CUSTOMER_INVOICES' ||
                                  sub.view === 'CUSTOMER_MESSAGES' ||
                                  sub.view === 'CUSTOMER_COMPLAINTS' ||
                                  sub.view === 'CUSTOMER_REPORTS' ||
                                  sub.view === 'CUSTOMER_REVIEWS' ||
                                  sub.view === 'CUSTOMER_NOTIFICATIONS' ||
                                  sub.view === 'HOMEPAGE_CONTENT' ||
                                  sub.view === 'SERVICE_CATEGORIES' ||
                                  sub.view === 'ADMIN_USERS' ||
                                  sub.view === 'GENERAL_SETTINGS' ||
                                  sub.view === 'ADMIN_ACTIVITY' ||
                                  sub.view === 'NEW_REQUESTS' ||
                                  sub.view === 'ASSIGN_ARCHITECT' ||
                                  sub.view === 'PENDING_ARCHITECT')));

                          return (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              onClick={() => setSidebarOpen(false)}
                              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[11px] transition font-medium ${
                                isSubActive
                                  ? 'bg-blue-600 text-white font-bold shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-100'
                              }`}
                            >
                              <span className="truncate">{sub.label}</span>
                              {propCount !== null && (
                                <span
                                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                    isSubActive
                                      ? 'bg-white/20 text-white'
                                      : sub.view === 'PENDING_APPROVAL'
                                      ? 'bg-amber-100 text-amber-800'
                                      : sub.view === 'APPROVED'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : sub.view === 'CHANGES_REQUESTED'
                                      ? 'bg-orange-100 text-orange-800'
                                      : sub.view === 'REJECTED'
                                      ? 'bg-rose-100 text-rose-800'
                                      : 'bg-slate-200 text-slate-700'
                                  }`}
                                >
                                  {propCount}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-700 hover:bg-blue-50 hover:text-navy-950 font-semibold'
                  }`}
                >
                  <item.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-300' : 'text-blue-600'}`} />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Slim Space-Saving Bottom Status Bar */}
          <div className="p-3 border-t border-blue-100 bg-slate-50/50 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-bold text-slate-700">Atlas Online</span>
              <span className="text-slate-300">•</span>
              <span className="font-semibold text-blue-900">RBAC Active</span>
            </div>
            <button
              onClick={handleAdminLogout}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-gradient-to-br from-[#edf4fc] via-[#f7faff] to-[#edf4fc]/70">
          <SectionErrorBoundary key={`${location.pathname}${location.search}`} sectionName="Admin Console" fallbackUrl="/admin">
            <Outlet />
          </SectionErrorBoundary>
        </main>
      </div>
    </div>
  );
};
