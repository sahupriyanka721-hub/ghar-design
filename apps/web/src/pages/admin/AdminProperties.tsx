import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  Search,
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
  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [vendors, setVendors] = useState<PropertyVendorAccount[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | PropertyStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadProperties = () => {
    setProperties(getProperties());
    setVendors(getPropertyVendors());
  };

  useEffect(() => {
    loadProperties();
    const onStorage = () => loadProperties();
    window.addEventListener('storage', onStorage);
    window.addEventListener('buildghar_properties_updated', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('buildghar_properties_updated', onStorage);
    };
  }, []);

  const isApprovedOrActive = (status: string) =>
    status === 'APPROVED' || status === 'ACTIVE';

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

  const statusBadge = (status: PropertyStatus) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'PENDING_APPROVAL':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'CHANGES_REQUESTED':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'REJECTED':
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
            Review, verify, and publish residential &amp; commercial properties submitted by owners.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ID, title, city, owner..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C85A32]/30"
          />
        </div>
      </div>

      {/* Status Filter Tabs */}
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

      {/* Listings Table */}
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
                          src={prop.images?.[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=300'}
                          alt={prop.title}
                          className="w-14 h-12 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 truncate max-w-xs">{prop.title}</div>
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
                      <div className="text-[11px] font-normal text-slate-500">{prop.areaSqFt} sq.ft</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusBadge(
                          prop.status
                        )}`}
                      >
                        {prop.status === 'APPROVED' && <CheckCircle2 className="w-3 h-3" />}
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

      {/* Registered Property Vendors (5-Step Onboarding) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-black text-slate-900">
              Registered Property Vendors (5-Step Onboarding)
            </h2>
            <p className="text-xs text-slate-500">
              Verify KYC documents and ₹500 Onboarding Fee status before approving Property Vendors.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            {vendors.length} Vendors
          </span>
        </div>
        {vendors.length === 0 ? (
          <p className="text-xs text-slate-500">
            No new Property Vendor registrations yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {vendors.map((v) => (
              <div
                key={v.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-bold text-slate-900">
                    {v.name} ({v.vendorType}) • <span className="font-mono">{v.id}</span>
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    {v.phone} • {v.city}, {v.state} • PAN: {v.panNumber} •{' '}
                    <span className="text-emerald-700 font-bold">
                      ₹{v.onboardingFeeAmount} {v.onboardingFeeStatus}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-white border border-slate-200 font-bold">
                    {v.status}
                  </span>
                  {v.status !== 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => setVendors(updatePropertyVendorStatus(v.id, 'APPROVED'))}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                    >
                      Approve
                    </button>
                  )}
                  {v.status !== 'REJECTED' && (
                    <button
                      type="button"
                      onClick={() => setVendors(updatePropertyVendorStatus(v.id, 'REJECTED'))}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
