import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  IndianRupee,
  MapPin,
  Search,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  formatPropertyPrice,
  getProperties,
  getPropertyVendors,
  PropertyListing,
  PropertyStatus,
  PropertyVendorAccount,
  updatePropertyVendorStatus,
} from '../../data/propertyStore.js';

export const AdminProperties: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'vendors' ? 'vendors' : 'listings';
  const [activeTab, setActiveTab] = useState<'listings' | 'vendors'>(initialTab);

  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [vendors, setVendors] = useState<PropertyVendorAccount[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | PropertyStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Vendors tab filters
  const [vendorSearch, setVendorSearch] = useState('');
  const [vendorStatusFilter, setVendorStatusFilter] = useState<string>('ALL');
  const [vendorTypeFilter, setVendorTypeFilter] = useState<string>('ALL');
  const [kycModalVendor, setKycModalVendor] = useState<PropertyVendorAccount | null>(null);

  const loadProperties = () => {
    setProperties(getProperties());
    setVendors(getPropertyVendors());
  };

  useEffect(() => {
    loadProperties();
    const onStorage = () => loadProperties();
    window.addEventListener('storage', onStorage);
    window.addEventListener('buildghar_properties_updated', onStorage);
    window.addEventListener('PROPERTIES_UPDATED', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('buildghar_properties_updated', onStorage);
      window.removeEventListener('PROPERTIES_UPDATED', onStorage);
    };
  }, []);

  const switchTab = (tab: 'listings' | 'vendors') => {
    setActiveTab(tab);
    setSearchParams(tab === 'vendors' ? { tab: 'vendors' } : {});
  };

  const isApprovedOrActive = (status: string) => status === 'APPROVED' || status === 'ACTIVE';

  const counts = useMemo(() => {
    return {
      ALL: properties.length,
      PENDING_APPROVAL: properties.filter((p) => p.status === 'PENDING_APPROVAL').length,
      APPROVED: properties.filter((p) => isApprovedOrActive(p.status)).length,
      CHANGES_REQUESTED: properties.filter((p) => p.status === 'CHANGES_REQUESTED').length,
      REJECTED: properties.filter((p) => p.status === 'REJECTED').length,
    };
  }, [properties]);

  const filtered = useMemo(() => {
    return properties
      .filter((p) => {
        if (statusFilter === 'ALL') return true;
        if (statusFilter === 'APPROVED') return isApprovedOrActive(p.status);
        return p.status === statusFilter;
      })
      .filter((p) => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.ownerName.toLowerCase().includes(q) ||
          p.subType.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [properties, statusFilter, searchQuery]);

  const vendorStats = useMemo(() => {
    const pending = vendors.filter((v) => v.status === 'PENDING_APPROVAL');
    const approved = vendors.filter((v) => v.status === 'APPROVED');
    const paidCount = vendors.filter((v) => v.onboardingFeeStatus === 'PAID').length;
    return {
      total: vendors.length,
      pendingCount: pending.length,
      newestPending: pending[0] || null,
      approvedCount: approved.length,
      feeRevenue: paidCount * 500,
    };
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      if (vendorStatusFilter !== 'ALL' && v.status !== vendorStatusFilter) return false;
      if (vendorTypeFilter !== 'ALL' && v.vendorType !== vendorTypeFilter) return false;
      const q = vendorSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        v.id.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q) ||
        (v.firmName || '').toLowerCase().includes(q) ||
        v.phone.includes(q)
      );
    });
  }, [vendors, vendorStatusFilter, vendorTypeFilter, vendorSearch]);

  const handleVendorAction = (
    id: string,
    status: 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED'
  ) => {
    let note: string | undefined;
    if (status === 'REJECTED' || status === 'CHANGES_REQUESTED') {
      note =
        window.prompt(
          status === 'REJECTED'
            ? 'Enter rejection reason (optional):'
            : 'Enter requested changes for vendor (optional):'
        ) || undefined;
    }
    setVendors(updatePropertyVendorStatus(id, status, note));
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'ACTIVE':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'PENDING_APPROVAL':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'CHANGES_REQUESTED':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      default:
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-[#C85A32]" />
            Property Listings &amp; Vendors
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Verify Property Vendor onboarding (KYC + ₹500 Fee) and moderate residential/commercial listings.
          </p>
        </div>
      </div>

      {/* Top Two Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => switchTab('listings')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'listings'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Property Listings ({properties.length})</span>
        </button>
        <button
          type="button"
          onClick={() => switchTab('vendors')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'vendors'
              ? 'bg-[#C85A32] text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>
            Property Vendors ({vendors.length}) • {vendorStats.pendingCount} Pending
          </span>
        </button>
      </div>

      {activeTab === 'listings' ? (
        <>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: 'ALL', label: 'All Listings' },
                  { key: 'PENDING_APPROVAL', label: 'Pending Approval' },
                  { key: 'APPROVED', label: 'Approved & Live' },
                  { key: 'CHANGES_REQUESTED', label: 'Changes Requested' },
                  { key: 'REJECTED', label: 'Rejected' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2 ${
                    statusFilter === tab.key
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                      statusFilter === tab.key
                        ? 'bg-white/20 text-white'
                        : tab.key === 'PENDING_APPROVAL' && counts.PENDING_APPROVAL > 0
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ID, title, city, vendor..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Property</th>
                    <th className="py-3.5 px-4">Mode &amp; Type</th>
                    <th className="py-3.5 px-4">Vendor</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500">
                        No property listings found matching the selected filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((prop) => (
                      <tr key={prop.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={
                                prop.images?.[0] ||
                                'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=300'
                              }
                              alt={prop.title}
                              className="w-14 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate max-w-xs">
                                {prop.title}
                              </div>
                              <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="truncate max-w-[220px]">
                                  {prop.locality ? `${prop.locality}, ` : ''}
                                  {prop.city}
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="font-mono text-[11px]">{prop.id}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-black uppercase ${
                              prop.mode === 'BUY'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-sky-50 text-sky-700'
                            }`}
                          >
                            {prop.mode}
                          </span>
                          <div className="text-xs text-slate-600 mt-1">
                            {prop.category} • {prop.subType}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{prop.ownerName}</div>
                          <div className="text-xs text-slate-500">{prop.ownerPhone}</div>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {formatPropertyPrice(prop.price, prop.mode)}
                          <div className="text-[11px] font-normal text-slate-500">
                            {prop.areaSqFt} sq.ft
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusBadge(
                              prop.status
                            )}`}
                          >
                            {isApprovedOrActive(prop.status) && <CheckCircle2 className="w-3 h-3" />}
                            {prop.status === 'PENDING_APPROVAL' && <Clock className="w-3 h-3" />}
                            {prop.status === 'REJECTED' && <XCircle className="w-3 h-3" />}
                            {prop.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/properties/review/${prop.id}`)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-[#C85A32] text-white text-xs font-bold transition shadow-xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Review
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="text-xs font-bold uppercase text-slate-400">Total Registered Vendors</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{vendorStats.total}</div>
              <div className="text-xs text-slate-500 mt-1">
                {vendorStats.approvedCount} Approved • {vendorStats.pendingCount} Pending
              </div>
            </div>
            <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-5 shadow-xs">
              <div className="text-xs font-bold uppercase text-amber-800">Pending Verification</div>
              <div className="text-2xl font-black text-amber-900 mt-1">
                {vendorStats.pendingCount}
              </div>
              <div className="text-xs text-amber-800 mt-1 truncate">
                {vendorStats.newestPending
                  ? `${vendorStats.newestPending.name} (${vendorStats.newestPending.id})`
                  : 'All caught up'}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                Approved Vendors
              </div>
              <div className="text-2xl font-black text-emerald-700 mt-1">
                {vendorStats.approvedCount}
              </div>
              <div className="text-xs text-slate-500 mt-1">Active &amp; verified</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="text-xs font-bold uppercase text-slate-400 flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5 text-[#C85A32]" />
                Onboarding Fee Revenue
              </div>
              <div className="text-2xl font-black text-slate-900 mt-1">
                ₹{vendorStats.feeRevenue.toLocaleString('en-IN')}
              </div>
              <div className="text-xs text-slate-500 mt-1">₹500 per verified vendor</div>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={vendorSearch}
                onChange={(e) => setVendorSearch(e.target.value)}
                placeholder="Vendor ID, name, city, agency..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>
            <select
              value={vendorStatusFilter}
              onChange={(e) => setVendorStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
              <option value="APPROVED">APPROVED</option>
              <option value="CHANGES_REQUESTED">CHANGES_REQUESTED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
            <select
              value={vendorTypeFilter}
              onChange={(e) => setVendorTypeFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold"
            >
              <option value="ALL">All Vendor Types</option>
              <option value="Individual Owner">Individual Owner</option>
              <option value="Real Estate Broker">Real Estate Broker</option>
              <option value="Builder / Developer">Builder / Developer</option>
            </select>
          </div>

          {/* Vendor Verification Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4">Vendor Details</th>
                    <th className="py-3.5 px-4">Type &amp; Agency</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">KYC Documents</th>
                    <th className="py-3.5 px-4">Onboarding Fee</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVendors.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
                        No Property Vendors found.
                      </td>
                    </tr>
                  ) : (
                    filteredVendors.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{v.name}</div>
                          <div className="text-xs font-mono text-slate-500">{v.id}</div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {v.phone} • {v.email}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{v.vendorType}</div>
                          <div className="text-xs text-slate-500">
                            {v.firmName || 'Independent'} • {v.experienceYears} yrs
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-700">
                          <div className="font-semibold">
                            {v.city}, {v.state} - {v.pincode}
                          </div>
                          <div className="text-slate-500 truncate max-w-[180px]">{v.address}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-xs text-slate-700">PAN: {v.panNumber}</div>
                          <button
                            type="button"
                            onClick={() => setKycModalVendor(v)}
                            className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold"
                          >
                            <FileCheck2 className="w-3 h-3" />
                            View KYC
                          </button>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                            ₹{v.onboardingFeeAmount} {v.onboardingFeeStatus}
                          </span>
                          <div className="text-[11px] font-mono text-slate-500 mt-1">
                            {v.paymentRef || 'N/A'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusBadge(
                              v.status
                            )}`}
                          >
                            {v.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                          {v.status === 'PENDING_APPROVAL' || v.status === 'CHANGES_REQUESTED' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleVendorAction(v.id, 'APPROVED')}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                              >
                                ✓ Approve Vendor
                              </button>
                              <button
                                type="button"
                                onClick={() => handleVendorAction(v.id, 'CHANGES_REQUESTED')}
                                className="px-2.5 py-1.5 rounded-lg border border-amber-400 text-amber-800 hover:bg-amber-50 text-xs font-bold inline-flex items-center gap-1"
                              >
                                <AlertTriangle className="w-3 h-3" />
                                Request Changes
                              </button>
                              <button
                                type="button"
                                onClick={() => handleVendorAction(v.id, 'REJECTED')}
                                className="px-2.5 py-1.5 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold"
                              >
                                ⊗ Reject
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setKycModalVendor(v)}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold"
                            >
                              Manage
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* KYC & Vendor Detail Modal */}
      {kycModalVendor && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900">
                KYC &amp; Verification: {kycModalVendor.name}
              </h3>
              <button
                type="button"
                onClick={() => setKycModalVendor(null)}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <strong>Vendor ID:</strong> {kycModalVendor.id}
              </div>
              <div>
                <strong>PAN:</strong> {kycModalVendor.panNumber} ({kycModalVendor.panFileName})
              </div>
              <div>
                <strong>Aadhaar:</strong> {kycModalVendor.aadhaarNumber} (
                {kycModalVendor.aadhaarFileName})
              </div>
              <div>
                <strong>RERA:</strong> {kycModalVendor.reraNumber || 'N/A'}
              </div>
              <div>
                <strong>Bank / UPI:</strong> {kycModalVendor.bankOrUpi || 'N/A'}
              </div>
              <div>
                <strong>Onboarding Fee:</strong> ₹{kycModalVendor.onboardingFeeAmount}{' '}
                {kycModalVendor.onboardingFeeStatus} (Ref: {kycModalVendor.paymentRef})
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setKycModalVendor(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
