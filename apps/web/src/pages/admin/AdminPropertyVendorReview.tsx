import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  FileCheck2,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react';
import {
  getPropertyVendors,
  PropertyVendorAccount,
  updatePropertyVendorStatus,
} from '../../data/propertyStore.js';

export const AdminPropertyVendorReview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [vendor, setVendor] = useState<PropertyVendorAccount | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const found = getPropertyVendors().find((v) => v.id === id) || null;
    setVendor(found);
    if (found?.adminNotes) setAdminNotes(found.adminNotes);
  }, [id]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  if (!vendor) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Property Vendor Not Found</h2>
        <Link
          to="/admin/properties?tab=vendors"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Property Vendors
        </Link>
      </div>
    );
  }

  const handleAction = (
    status: 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED',
    msg: string
  ) => {
    updatePropertyVendorStatus(vendor.id, status, adminNotes);
    setVendor({ ...vendor, status, adminNotes });
    showToast(msg);
  };

  const statusBadge =
    vendor.status === 'APPROVED'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : vendor.status === 'PENDING_APPROVAL'
      ? 'bg-amber-100 text-amber-800 border-amber-200'
      : vendor.status === 'CHANGES_REQUESTED'
      ? 'bg-orange-100 text-orange-800 border-orange-200'
      : 'bg-rose-100 text-rose-800 border-rose-200';

  return (
    <div className="pb-24 space-y-6">
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-xs space-y-4">
        <Link
          to="/admin/properties?tab=vendors"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#C85A32]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Property Vendors
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-xl md:text-2xl font-black text-slate-900">
              {vendor.name} • <span className="font-mono text-slate-600">{vendor.id}</span>
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusBadge}`}>
                {vendor.status}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                {vendor.vendorType}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                ₹{vendor.onboardingFeeAmount} {vendor.onboardingFeeStatus}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleAction('CHANGES_REQUESTED', 'Changes requested from vendor.')}
              className="px-3.5 py-2 rounded-xl border border-amber-400 text-amber-800 hover:bg-amber-50 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Request Changes
            </button>
            <button
              type="button"
              onClick={() => handleAction('REJECTED', 'Property Vendor rejected.')}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <XCircle className="w-3.5 h-3.5" />
              Reject Vendor
            </button>
            <button
              type="button"
              onClick={() => handleAction('APPROVED', 'Property Vendor approved!')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve Vendor
            </button>
          </div>
        </div>
      </div>

      {/* Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols */}
        <div className="lg:col-span-7 space-y-6">
          {/* Account & Profile Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-[#C85A32]" />
              Account &amp; Profile Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Full Name', value: vendor.name },
                { label: 'Mobile', value: vendor.phone },
                { label: 'Email', value: vendor.email },
                { label: 'Vendor Type', value: vendor.vendorType },
                { label: 'Agency / Firm', value: vendor.firmName || 'Independent' },
                { label: 'Experience', value: `${vendor.experienceYears} Years` },
                { label: 'City & State', value: `${vendor.city}, ${vendor.state}` },
                { label: 'Locality & PIN', value: `${vendor.locality || 'N/A'} - ${vendor.pincode}` },
              ].map((item) => (
                <div key={item.label} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] font-bold uppercase text-slate-400">{item.label}</div>
                  <div className="font-bold text-slate-900 mt-0.5">{item.value}</div>
                </div>
              ))}
              <div className="sm:col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-[11px] font-bold uppercase text-slate-400">Full Address</div>
                <div className="font-semibold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {vendor.address}
                </div>
              </div>
            </div>
          </div>

          {/* KYC Documents Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#C85A32]" />
              KYC Documents &amp; Compliance
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs font-bold text-slate-500">PAN Card</div>
                <div className="font-mono font-bold text-slate-900">{vendor.panNumber}</div>
                <div className="text-xs text-emerald-700 font-semibold">
                  File: {vendor.panFileName || 'pan_uploaded.pdf'}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs font-bold text-slate-500">Aadhaar Card</div>
                <div className="font-mono font-bold text-slate-900">{vendor.aadhaarNumber}</div>
                <div className="text-xs text-emerald-700 font-semibold">
                  File: {vendor.aadhaarFileName || 'aadhaar_uploaded.pdf'}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs font-bold text-slate-500">RERA Registration</div>
                <div className="font-bold text-slate-900">{vendor.reraNumber || 'Not Provided'}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs font-bold text-slate-500">Bank / UPI Details</div>
                <div className="font-bold text-slate-900">{vendor.bankOrUpi || 'Not Provided'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols */}
        <div className="lg:col-span-5 space-y-6">
          {/* Onboarding Fee Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-[#C85A32]" />
              Onboarding Fee (₹500)
            </h2>
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase text-emerald-800">Amount Paid</div>
                <div className="text-2xl font-black text-emerald-900">
                  ₹{vendor.onboardingFeeAmount}
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
                {vendor.onboardingFeeStatus}
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-700">
              <div>
                <strong>Payment Method:</strong> {vendor.paymentMethod || 'UPI / QR Code'}
              </div>
              <div>
                <strong>Transaction Ref / UTR:</strong>{' '}
                <span className="font-mono">{vendor.paymentRef || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Admin Internal Notes */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C85A32]" />
              Admin Internal Notes
            </h2>
            <textarea
              rows={4}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add verification notes or reason for rejection/changes..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
            <button
              type="button"
              onClick={() =>
                handleAction(
                  vendor.status === 'APPROVED' ? 'APPROVED' : 'CHANGES_REQUESTED',
                  'Admin notes saved.'
                )
              }
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
            >
              Save Notes
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-6 py-3.5 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-600">
            Vendor Status: <span className="font-black text-slate-900">{vendor.status}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleAction('CHANGES_REQUESTED', 'Changes requested from vendor.')}
              className="px-3.5 py-2 rounded-xl border border-amber-400 text-amber-800 hover:bg-amber-50 text-xs font-bold"
            >
              Request Changes
            </button>
            <button
              type="button"
              onClick={() => handleAction('REJECTED', 'Property Vendor rejected.')}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
            >
              Reject Vendor
            </button>
            <button
              type="button"
              onClick={() => handleAction('APPROVED', 'Property Vendor approved!')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve Vendor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
