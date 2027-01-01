import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  HelpCircle,
  Home,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  deleteProperty,
  formatPropertyPrice,
  getProperties,
  getPropertyEnquiries,
  getPropertyOwnerSession,
  getPropertyVendors,
  ListingMode,
  PropertyCategory,
  PropertyEnquiry,
  PropertyListing,
  PropertyVendorAccount,
  saveProperty,
  setPropertyOwnerSession,
} from '../../data/propertyStore.js';
import { BrandLogo } from '../../components/common/BrandLogo.js';

type SidebarTab =
  | 'OVERVIEW'
  | 'LISTINGS'
  | 'ADD_PROPERTY'
  | 'LEADS'
  | 'SITE_VISITS'
  | 'PAYMENTS'
  | 'KYC'
  | 'SUPPORT';

export const PropertyOwnerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getPropertyOwnerSession();

  const [activeTab, setActiveTab] = useState<SidebarTab>(
    location.pathname.includes('add-property') ? 'ADD_PROPERTY' : 'OVERVIEW'
  );
  const [listingStatusFilter, setListingStatusFilter] = useState<
    'ALL' | 'PENDING_APPROVAL' | 'APPROVED' | 'CHANGES_REQUESTED' | 'REJECTED'
  >('ALL');
  const [listingsMenuOpen, setListingsMenuOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const [vendorRecord, setVendorRecord] = useState<PropertyVendorAccount | null>(null);
  const [myListings, setMyListings] = useState<PropertyListing[]>([]);
  const [myEnquiries, setMyEnquiries] = useState<PropertyEnquiry[]>([]);

  // Add Property Form State
  const [mode, setMode] = useState<ListingMode>('BUY');
  const [category, setCategory] = useState<PropertyCategory>('Residential');
  const [subType, setSubType] = useState('Flat / Apartment');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [areaSqFt, setAreaSqFt] = useState('');
  const [bhk, setBhk] = useState('3 BHK');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [locality, setLocality] = useState('');
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');
  const [photos, setPhotos] = useState<string[]>(['', '', '', '']);

  const loadData = () => {
    if (!session) return;
    const allVendors = getPropertyVendors();
    const matched =
      allVendors.find((v) => v.id === session.id || v.phone === session.phone) || null;
    setVendorRecord(matched);

    const allProps = getProperties();
    setMyListings(
      allProps.filter((p) => p.ownerId === session.id || p.ownerPhone === session.phone)
    );
    setMyEnquiries(getPropertyEnquiries(session.id));
  };

  useEffect(() => {
    if (!session) {
      navigate('/property-owner/login');
      return;
    }
    loadData();
    const onUpdate = () => loadData();
    window.addEventListener('PROPERTIES_UPDATED', onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      window.removeEventListener('PROPERTIES_UPDATED', onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, []);

  const handleLogout = () => {
    setPropertyOwnerSession(null);
    navigate('/property-owner/login');
  };

  const handlePhotoUpload = (index: number, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setPhotos((prev) => prev.map((p, i) => (i === index ? result : p)));
    };
    reader.readAsDataURL(file);
  };

  const handleAddProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !title.trim() || !price || !city.trim()) return;
    const validPhotos = photos.filter(Boolean);
    const newProp: PropertyListing = {
      id: `PROP-${Date.now().toString().slice(-4)}`,
      mode,
      category,
      subType,
      title: title.trim(),
      description: description.trim() || `${title.trim()} in ${city.trim()}`,
      price: Number(price) || 0,
      areaSqFt: Number(areaSqFt) || 1200,
      bhk,
      city: city.trim(),
      state: stateName.trim() || vendorRecord?.state || 'Karnataka',
      locality: locality.trim(),
      pincode: pincode.trim() || vendorRecord?.pincode || '560001',
      address: address.trim() || `${locality.trim()}, ${city.trim()}`,
      images:
        validPhotos.length > 0
          ? validPhotos
          : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000'],
      ownerId: session.id,
      ownerName: vendorRecord?.name || session.name,
      ownerPhone: vendorRecord?.phone || session.phone,
      ownerEmail: vendorRecord?.email || session.email,
      status: 'PENDING_APPROVAL',
      createdAt: new Date().toISOString(),
    };
    saveProperty(newProp);
    setTitle('');
    setPrice('');
    setAreaSqFt('');
    setPhotos(['', '', '', '']);
    loadData();
    setActiveTab('LISTINGS');
    navigate('/property-owner/dashboard');
  };

  const stats = useMemo(() => {
    const active = myListings.filter(
      (p) => p.status === 'APPROVED' || p.status === 'ACTIVE'
    ).length;
    const pending = myListings.filter((p) => p.status === 'PENDING_APPROVAL').length;
    const changes = myListings.filter((p) => p.status === 'CHANGES_REQUESTED').length;
    const rejected = myListings.filter((p) => p.status === 'REJECTED').length;
    return {
      total: myListings.length,
      active,
      pending,
      changes,
      rejected,
      closed: 0,
      leads: myEnquiries.length,
    };
  }, [myListings, myEnquiries]);

  const filteredMyListings = useMemo(() => {
    if (listingStatusFilter === 'ALL') return myListings;
    if (listingStatusFilter === 'APPROVED') {
      return myListings.filter((p) => p.status === 'APPROVED' || p.status === 'ACTIVE');
    }
    return myListings.filter((p) => p.status === listingStatusFilter);
  }, [myListings, listingStatusFilter]);

  if (!session) return null;

  const isApproved = !vendorRecord || vendorRecord.status === 'APPROVED';
  const vendorStatus = vendorRecord?.status || 'APPROVED';

  // Strict Admin Approval Gate
  if (!isApproved) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-amber-200 shadow-xl p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">
            Account Under Admin Verification
          </h1>
          <p className="text-sm text-slate-600">
            Your Property Vendor account (<span className="font-mono font-bold">{session.id}</span>)
            is currently{' '}
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-xs">
              {vendorStatus}
            </span>
            . Once BuildGhar Admin approves your KYC &amp; ₹500 Onboarding Fee, your full dashboard
            will unlock automatically.
          </p>
          {vendorRecord?.adminNotes && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold">
              Admin Note: {vendorRecord.adminNotes}
            </div>
          )}
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/properties"
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
            >
              Explore Properties
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const sidebarItems: { id: SidebarTab; label: string; icon: any; sub?: string }[] = [
    { id: 'OVERVIEW', label: 'Dashboard / Overview', icon: LayoutDashboard },
    {
      id: 'LISTINGS',
      label: 'My Property Listings',
      icon: Building2,
      sub: `${myListings.length} listings`,
    },
    { id: 'LEADS', label: 'Leads & Inquiries', icon: MessageSquare, sub: `${myEnquiries.length}` },
    { id: 'SITE_VISITS', label: 'Site Visit Requests', icon: Calendar },
    { id: 'PAYMENTS', label: 'Commission & Payments', icon: IndianRupee, sub: '₹500 Paid' },
    { id: 'KYC', label: 'KYC & Profile Verification', icon: FileCheck2, sub: 'Verified' },
    { id: 'SUPPORT', label: 'Help & Support', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-slate-900 flex flex-col">
      {/* Dedicated Top Portal Header */}
      <header className="sticky top-0 z-40 h-16 bg-white border-b border-amber-200/60 px-4 lg:px-6 flex items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link to="/" className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
          </Link>
          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#D95A2B] text-[10px] font-black uppercase tracking-wider">
            PROPERTY VENDOR PORTAL
          </span>
        </div>

        <div className="hidden md:flex flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your listings, leads, messages..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:ring-2 focus:ring-[#D95A2B]/30"
          />
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="hidden sm:inline-block text-xs font-bold text-slate-600 hover:text-slate-900"
          >
            Home
          </Link>
          <Link
            to="/properties"
            className="hidden sm:inline-block text-xs font-bold text-[#D95A2B] hover:underline"
          >
            Explore Properties
          </Link>
          <button
            type="button"
            className="relative p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700"
          >
            <Bell className="w-4 h-4" />
            {myEnquiries.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D95A2B] text-white text-[10px] font-bold flex items-center justify-center">
                {myEnquiries.length}
              </span>
            )}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-2"
            >
              <span className="truncate max-w-[140px]">{vendorRecord?.name || session.name}</span>
              <span className="hidden xl:inline text-slate-400">• {session.id}</span>
            </button>
            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-xl p-1.5 z-50">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full px-3 py-2 rounded-lg text-left text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        {/* Fixed Left Sidebar */}
        <aside
          className={`${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          } fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-amber-200/60 flex flex-col justify-between transition-transform duration-200 pt-16 lg:pt-0`}
        >
          <div className="p-4 space-y-1.5">
            <div className="px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-400">
              VENDOR CONSOLE • {session.id}
            </div>
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.id === 'LISTINGS') {
                        setListingsMenuOpen((o) => !o);
                      }
                      setActiveTab(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-bold flex items-center justify-between transition ${
                      isActive
                        ? 'bg-[#D95A2B] text-white shadow-sm'
                        : 'text-slate-700 hover:bg-[#FAF6EE]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" />
                      <div className="truncate">
                        <div className="truncate">{item.label}</div>
                        {item.sub && (
                          <div
                            className={`text-[10px] font-normal ${
                              isActive ? 'text-orange-100' : 'text-slate-400'
                            }`}
                          >
                            {item.sub}
                          </div>
                        )}
                      </div>
                    </div>
                    {item.id === 'LISTINGS' && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('ADD_PROPERTY');
                          navigate('/property-owner/add-property');
                        }}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          isActive ? 'bg-white text-[#D95A2B]' : 'bg-orange-100 text-[#D95A2B]'
                        }`}
                      >
                        + Add
                      </span>
                    )}
                  </button>
                  {item.id === 'LISTINGS' &&
                    (listingsMenuOpen || activeTab === 'LISTINGS' || activeTab === 'ADD_PROPERTY') && (
                      <div className="ml-6 mt-1 space-y-1 border-l-2 border-amber-200/80 pl-2.5">
                        {[
                          { key: 'ALL', label: 'All Listings', count: stats.total },
                          { key: 'PENDING_APPROVAL', label: 'Pending Approval', count: stats.pending },
                          { key: 'APPROVED', label: 'Approved & Live', count: stats.active },
                          { key: 'CHANGES_REQUESTED', label: 'Changes Requested', count: stats.changes },
                          { key: 'REJECTED', label: 'Rejected', count: stats.rejected },
                        ].map((sub) => (
                          <button
                            key={sub.key}
                            type="button"
                            onClick={() => {
                              setListingStatusFilter(sub.key as any);
                              setActiveTab('LISTINGS');
                              setMobileSidebarOpen(false);
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-between transition ${
                              activeTab === 'LISTINGS' && listingStatusFilter === sub.key
                                ? 'bg-orange-50 text-[#D95A2B]'
                                : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span>{sub.label}</span>
                            <span className="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px]">
                              {sub.count}
                            </span>
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('ADD_PROPERTY');
                            navigate('/property-owner/add-property');
                            setMobileSidebarOpen(false);
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-left text-[#D95A2B] hover:bg-orange-50"
                        >
                          + Add New Property
                        </button>
                      </div>
                    )}
                </div>
              );
            })}
          </div>

          <div className="p-4 border-t border-slate-100 bg-slate-50/70 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-semibold">Status:</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-black text-[10px]">
                {vendorStatus}
              </span>
            </div>
            <div className="text-[11px] font-mono text-slate-500 truncate">ID: {session.id}</div>
          </div>
        </aside>

        {/* Main Workspace Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto w-full">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-black text-slate-900">
                  Welcome, {vendorRecord?.name || session.name}
                </h1>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  APPROVED &amp; VERIFIED
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Manage your BuildGhar property listings, buyer/tenant leads, and site visits.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('ADD_PROPERTY');
                  navigate('/property-owner/add-property');
                }}
                className="px-4 py-2.5 rounded-xl bg-[#D95A2B] hover:bg-[#c24d22] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Add Property
              </button>
              <Link
                to="/properties"
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
              >
                <ArrowUpRight className="w-4 h-4" />
                View Marketplace
              </Link>
            </div>
          </div>

          {activeTab === 'OVERVIEW' && (
            <>
              {/* 4 KPI Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total Listings',
                    value: stats.total,
                    sub: 'Lifetime uploaded listings',
                  },
                  {
                    label: 'Active / Live',
                    value: stats.active,
                    sub: 'Visible on BuildGhar marketplace',
                  },
                  {
                    label: 'Sold / Rented',
                    value: stats.closed,
                    sub: 'Closed deals via platform',
                  },
                  {
                    label: 'Leads & Site Visits',
                    value: stats.leads,
                    sub: 'Direct buyer/tenant inquiries',
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white rounded-2xl border border-amber-200/60 p-5 shadow-xs"
                  >
                    <div className="text-xs font-bold text-slate-500">{kpi.label}</div>
                    <div className="text-3xl font-black text-slate-900 mt-1">{kpi.value}</div>
                    <div className="text-[11px] text-slate-400 mt-1">{kpi.sub}</div>
                  </div>
                ))}
              </div>

              {/* 2-Column 60/40 Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Card (60% -> 7 cols) */}
                <div className="lg:col-span-7 bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-black text-slate-900">My Property Listings</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('LISTINGS')}
                      className="text-xs font-bold text-[#D95A2B] hover:underline"
                    >
                      View All
                    </button>
                  </div>

                  {myListings.length === 0 ? (
                    <div className="py-12 text-center space-y-3">
                      <div className="w-14 h-14 rounded-2xl bg-[#FAF6EE] text-[#D95A2B] flex items-center justify-center mx-auto">
                        <Home className="w-7 h-7" />
                      </div>
                      <h3 className="text-sm font-black text-slate-900">No properties listed yet</h3>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto">
                        Start listing residential or commercial properties to receive direct buyer
                        and tenant inquiries.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('ADD_PROPERTY');
                          navigate('/property-owner/add-property');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-[#D95A2B] hover:bg-[#c24d22] text-white text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-4 h-4" />
                        Add Your First Property
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {myListings.slice(0, 5).map((p) => (
                        <div
                          key={p.id}
                          className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={p.images?.[0]}
                              alt={p.title}
                              className="w-12 h-10 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">
                                {p.title}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {p.mode} • {formatPropertyPrice(p.price, p.mode)} • {p.city}
                              </div>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-bold shrink-0">
                            {p.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column (40% -> 5 cols) */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Vendor Profile & Verification */}
                  <div className="bg-white rounded-2xl border border-amber-200/60 p-5 shadow-xs space-y-4">
                    <h2 className="text-base font-black text-slate-900">
                      Vendor Profile &amp; Verification
                    </h2>
                    <div className="space-y-2 text-xs text-slate-700">
                      <div>
                        <strong>Name:</strong> {vendorRecord?.name || session.name}
                      </div>
                      <div>
                        <strong>Vendor ID:</strong>{' '}
                        <span className="font-mono">{session.id}</span>
                      </div>
                      <div>
                        <strong>Role / Type:</strong>{' '}
                        {vendorRecord?.vendorType || 'Property Vendor'}
                      </div>
                      <div>
                        <strong>Agency / Firm:</strong>{' '}
                        {vendorRecord?.firmName || 'Independent'} (
                        {vendorRecord?.experienceYears || '2'} yrs)
                      </div>
                      <div>
                        <strong>Contact:</strong> {vendorRecord?.phone || session.phone}
                      </div>
                      <div>
                        <strong>Email:</strong> {vendorRecord?.email || session.email}
                      </div>
                      <div>
                        <strong>Location:</strong>{' '}
                        {vendorRecord
                          ? `${vendorRecord.city}, ${vendorRecord.state}`
                          : 'India'}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                        KYC Status: ✓ Verified
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                        Onboarding Fee: ✓ ₹500 PAID
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold">
                        Account Status: ACTIVE
                      </span>
                    </div>
                  </div>

                  {/* Platform Announcements & Quick Guides */}
                  <div className="bg-white rounded-2xl border border-amber-200/60 p-5 shadow-xs space-y-3">
                    <h2 className="text-base font-black text-slate-900">
                      Platform Announcements &amp; Quick Guides
                    </h2>
                    <ol className="space-y-2 text-xs text-slate-600 list-decimal list-inside">
                      <li>Click &quot;+ Add Property&quot; to submit a Buy or Rent listing.</li>
                      <li>Upload high-res photos (up to 4) for faster buyer inquiries.</li>
                      <li>Platform reviews and publishes verified listings within 2 hours.</li>
                    </ol>
                    <div className="pt-2 border-t border-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#D95A2B]" />
                      Vendor Support: +91 1800-120-4500
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'LISTINGS' && (
            <div className="bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-black text-slate-900">
                  My Property Listings ({myListings.length})
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('ADD_PROPERTY');
                    navigate('/property-owner/add-property');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#D95A2B] text-white text-xs font-bold"
                >
                  + Add Property
                </button>
              </div>
              {filteredMyListings.length === 0 ? (
                <p className="text-xs text-slate-500">No properties found for this filter.</p>
              ) : (
                <div className="space-y-3">
                  {filteredMyListings.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-bold text-sm text-slate-900">{p.title}</div>
                        <div className="text-xs text-slate-500">
                          {p.mode} • {p.category} • {formatPropertyPrice(p.price, p.mode)} •{' '}
                          {p.city}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold">
                          {p.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            deleteProperty(p.id);
                            loadData();
                          }}
                          className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {(activeTab === 'LEADS' || activeTab === 'SITE_VISITS') && (
            <div className="bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-4">
              <h2 className="text-base font-black text-slate-900">
                {activeTab === 'LEADS' ? 'Leads & Inquiries' : 'Site Visit Requests'} (
                {myEnquiries.length})
              </h2>
              {myEnquiries.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No buyer or tenant inquiries yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {myEnquiries.map((e) => (
                    <div
                      key={e.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900">
                          {e.customerName} ({e.customerPhone})
                        </div>
                        <div className="text-slate-600">Property: {e.propertyTitle}</div>
                        {e.message && <div className="text-slate-500 mt-1">{e.message}</div>}
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-bold self-start">
                        {e.visitDate || 'Immediate'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'PAYMENTS' && (
            <div className="bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-3">
              <h2 className="text-base font-black text-slate-900">Commission &amp; Payments</h2>
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                <strong>Onboarding Fee:</strong> ₹500 PAID (Ref:{' '}
                {vendorRecord?.paymentRef || 'VERIFIED'})
              </div>
            </div>
          )}

          {activeTab === 'KYC' && (
            <div className="bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-3 text-xs text-slate-700">
              <h2 className="text-base font-black text-slate-900">
                KYC &amp; Profile Verification
              </h2>
              <div>PAN: {vendorRecord?.panNumber || 'Verified'}</div>
              <div>Aadhaar: {vendorRecord?.aadhaarNumber || 'Verified'}</div>
              <div>Status: APPROVED &amp; VERIFIED</div>
            </div>
          )}

          {activeTab === 'SUPPORT' && (
            <div className="bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-2 text-xs text-slate-700">
              <h2 className="text-base font-black text-slate-900">Help &amp; Support</h2>
              <p>Dedicated Property Vendor Support Desk: +91 1800-120-4500</p>
              <p>Email: vendors@buildghar.com</p>
            </div>
          )}
          {activeTab === 'ADD_PROPERTY' && (
            <form onSubmit={handleAddProperty} className="space-y-6 pb-20">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('LISTINGS');
                    navigate('/property-owner/dashboard');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#D95A2B]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to My Property Listings
                </button>
              </div>

              {/* Section 1: Basic Details */}
              <div className="bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-4">
                <h2 className="text-base font-black text-slate-900">1. Basic Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Listing Type
                    </label>
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value as ListingMode)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="BUY">Buy / Sell</option>
                      <option value="RENT">Rent / Lease</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as PropertyCategory)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Property Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., 3 BHK Sky-View Apartment in Gated Township"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Description
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe highlights, nearby landmarks, and amenities..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Pricing & Dimensions */}
              <div className="bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-4">
                <h2 className="text-base font-black text-slate-900">2. Pricing &amp; Dimensions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      {mode === 'RENT' ? 'Monthly Rent (₹) *' : 'Selling Price (₹) *'}
                    </label>
                    <input
                      type="number"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g., 45000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      Area (sq. ft.)
                    </label>
                    <input
                      type="number"
                      value={areaSqFt}
                      onChange={(e) => setAreaSqFt(e.target.value)}
                      placeholder="1650"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  {category === 'Residential' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Configuration
                      </label>
                      <input
                        type="text"
                        value={bhk}
                        onChange={(e) => setBhk(e.target.value)}
                        placeholder="3 BHK"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Location Details */}
              <div className="bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-4">
                <h2 className="text-base font-black text-slate-900">3. Location Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">State</label>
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
                    <label className="block text-xs font-bold text-slate-600 mb-1">PIN Code</label>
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
                      Full Address
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Building, Street, Landmark"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Property Photos */}
              <div className="bg-white rounded-2xl border border-amber-200/60 p-6 shadow-xs space-y-4">
                <h2 className="text-base font-black text-slate-900">
                  4. Property Photos (Up to 4)
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {photos.map((p, idx) => (
                    <div key={idx} className="relative aspect-[4/3]">
                      <label className="w-full h-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center cursor-pointer overflow-hidden text-xs font-bold text-slate-500 hover:border-[#D95A2B]">
                        {p ? (
                          <img
                            src={p}
                            alt={`Photo ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <>
                            <Upload className="w-5 h-5 text-[#D95A2B] mb-1" />
                            <span>+ Photo {idx + 1}</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handlePhotoUpload(idx, e.target.files?.[0])}
                        />
                      </label>
                      {p && (
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) => prev.map((item, i) => (i === idx ? '' : item)))
                          }
                          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/70 text-white text-xs font-bold flex items-center justify-center"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Sticky Bottom Action Bar */}
              <div className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md border border-amber-200/70 rounded-2xl p-4 shadow-lg flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('LISTINGS');
                    navigate('/property-owner/dashboard');
                  }}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#D95A2B] hover:bg-[#c24d22] text-white text-xs font-bold shadow-sm"
                >
                  Submit Property
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};
