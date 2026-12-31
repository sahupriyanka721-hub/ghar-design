import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import {
  deleteProperty,
  formatPropertyPrice,
  getProperties,
  getPropertyCommissionRules,
  PropertyListing,
  pushPropertyNotification,
  updatePropertyStatus,
} from '../../data/propertyStore.js';
import { appendAuditTrailEntry } from '../../data/auditTrailStore.js';

export const AdminPropertyReview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [property, setProperty] = useState<PropertyListing | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [adminNotes, setAdminNotes] = useState('');
  const [checks, setChecks] = useState({
    ownerVerified: true,
    imagesMatch: true,
    locationVerified: true,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const all = getProperties();
    const found = all.find((p) => p.id === id) || null;
    setProperty(found);
    if (found?.adminNotes) {
      setAdminNotes(found.adminNotes);
    }
  }, [id]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  if (!property) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Property Listing Not Found</h2>
        <p className="text-sm text-slate-500">
          Listing ID <span className="font-mono font-semibold">{id}</span> could not be found.
        </p>
        <Link
          to="/admin/properties"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Properties Directory
        </Link>
      </div>
    );
  }

  const photos =
    property.images && property.images.length > 0
      ? property.images
      : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000'];

  const rules = getPropertyCommissionRules();
  const estimatedCommission =
    property.mode === 'RENT'
      ? Math.round(property.price * rules.rentCommissionMonths)
      : Math.round((property.price * rules.buyCommissionPercent) / 100);

  const handleStatusUpdate = (
    status: 'APPROVED' | 'CHANGES_REQUESTED' | 'REJECTED',
    label: string
  ) => {
    const prevStatus = property.status;
    updatePropertyStatus(property.id, status, adminNotes);
    setProperty({ ...property, status, adminNotes });
    window.dispatchEvent(new Event('buildghar_properties_updated'));

    const actionCode =
      status === 'APPROVED'
        ? 'APPROVE_PROPERTY'
        : status === 'REJECTED'
        ? 'REJECT_PROPERTY'
        : 'REQUEST_PROPERTY_CHANGES';

    appendAuditTrailEntry({
      category: 'ADMIN_ACTIVITY',
      actorName: 'Platform Super Admin',
      actorRole: 'SUPER_ADMIN',
      actorEmail: 'admin@buildghar.com',
      actionCode,
      targetEntity: 'PROPERTY_LISTING',
      targetId: property.id,
      previousState: prevStatus,
      newState: status,
      ipAddress: '103.21.244.18',
      deviceOrChannel: 'Admin Console',
      status: status === 'REJECTED' ? 'WARNING' : 'SUCCESS',
      details: `${actionCode} for "${property.title}" (${property.city}). ${adminNotes ? `Notes: ${adminNotes}` : ''}`,
    });

    appendAuditTrailEntry({
      category: 'STATUS_HISTORY',
      actorName: 'Platform Super Admin',
      actorRole: 'SUPER_ADMIN',
      actionCode: 'PROPERTY_STATUS_CHANGED',
      targetEntity: 'PROPERTY_LISTING',
      targetId: property.id,
      previousState: prevStatus,
      newState: status,
      ipAddress: '103.21.244.18',
      deviceOrChannel: 'Admin Console',
      status: 'SUCCESS',
      details: `Property listing #${property.id} transitioned from ${prevStatus} to ${status}.`,
    });

    if (status === 'APPROVED') {
      appendAuditTrailEntry({
        category: 'PAYMENT_ACTIVITY',
        actorName: property.ownerName,
        actorRole: 'PROPERTY_OWNER',
        actionCode: 'PROPERTY_COMMISSION_PENDING',
        targetEntity: 'PROPERTY_COMMISSION',
        targetId: property.id,
        previousState: 'UNLISTED',
        newState: 'PENDING',
        amountRupees: estimatedCommission,
        ipAddress: '103.21.244.18',
        deviceOrChannel: 'Property Marketplace',
        status: 'SUCCESS',
        details: `Estimated platform commission ₹${estimatedCommission.toLocaleString('en-IN')} recorded as PENDING for ${property.title}.`,
      });
    }

    pushPropertyNotification({
      audience: 'PROPERTY_OWNER',
      title: `Property Listing ${status === 'APPROVED' ? 'Approved' : status === 'REJECTED' ? 'Rejected' : 'Changes Requested'}`,
      message: `Your listing "${property.title}" (#${property.id}) status is now ${status}.${adminNotes ? ` Note: ${adminNotes}` : ''}`,
      propertyId: property.id,
    });

    showToast(label);
  };

  const handleSaveNotes = () => {
    updatePropertyStatus(property.id, property.status, adminNotes);
    setProperty({ ...property, adminNotes });
    window.dispatchEvent(new Event('buildghar_properties_updated'));
    showToast('Admin verification notes saved.');
  };

  const handleDelete = () => {
    appendAuditTrailEntry({
      category: 'ADMIN_ACTIVITY',
      actorName: 'Platform Super Admin',
      actorRole: 'SUPER_ADMIN',
      actorEmail: 'admin@buildghar.com',
      actionCode: 'DELETE_PROPERTY',
      targetEntity: 'PROPERTY_LISTING',
      targetId: property.id,
      previousState: property.status,
      newState: 'DELETED',
      ipAddress: '103.21.244.18',
      deviceOrChannel: 'Admin Console',
      status: 'WARNING',
      details: `Deleted property listing "${property.title}" (#${property.id}).`,
    });
    deleteProperty(property.id);
    window.dispatchEvent(new Event('buildghar_properties_updated'));
    navigate('/admin/properties');
  };

  const statusBadgeClass =
    property.status === 'APPROVED'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : property.status === 'PENDING_APPROVAL'
      ? 'bg-amber-100 text-amber-800 border-amber-200'
      : property.status === 'CHANGES_REQUESTED'
      ? 'bg-orange-100 text-orange-800 border-orange-200'
      : 'bg-rose-100 text-rose-800 border-rose-200';

  const submittedDate = new Date(property.createdAt).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const amenitiesList =
    property.amenities && property.amenities.length > 0
      ? property.amenities
      : [
          'Club House',
          'Swimming Pool',
          'Gymnasium',
          '24/7 Power Backup',
          'High-Speed Lifts',
          'CCTV & 24/7 Security',
          'Gated Community',
          'Visitor Parking',
        ];

  return (
    <div className="pb-24 space-y-6">
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      {/* Top Breadcrumb & Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <Link
            to="/admin/properties"
            className="inline-flex items-center gap-1.5 font-bold text-slate-700 hover:text-[#C85A32]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Properties Directory
          </Link>
          <span>/</span>
          <span>/admin/properties</span>
          <span>/</span>
          <span className="font-mono font-semibold text-slate-800">Review Listing #{property.id}</span>
        </div>

        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-xl md:text-2xl font-black text-slate-900">
              Review Property Listing: {property.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusBadgeClass}`}>
                {property.status}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase ${
                  property.mode === 'BUY'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-sky-50 text-sky-700 border border-sky-200'
                }`}
              >
                {property.mode}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                {property.category} • {property.subType}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDelete}
              className="px-3.5 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Listing
            </button>
            <button
              type="button"
              onClick={() => handleStatusUpdate('CHANGES_REQUESTED', 'Changes requested from owner.')}
              className="px-3.5 py-2 rounded-xl border border-amber-400 text-amber-800 hover:bg-amber-50 text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Request Changes
            </button>
            <button
              type="button"
              onClick={() => handleStatusUpdate('REJECTED', 'Listing rejected.')}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <XCircle className="w-3.5 h-3.5" />
              Reject Listing
            </button>
            <button
              type="button"
              onClick={() =>
                handleStatusUpdate('APPROVED', 'Listing approved & published to /properties!')
              }
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve &amp; Publish Listing
            </button>
          </div>
        </div>
      </div>

      {/* Two-Column 60/40 Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (60% -> 7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Property Image Gallery */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900">
                Property Image Gallery ({photos.length} Uploaded Photos)
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                Photo {activePhotoIndex + 1} of {photos.length}
              </span>
            </div>

            <div className="relative rounded-xl overflow-hidden bg-slate-100 aspect-[16/9]">
              <img
                src={photos[activePhotoIndex]}
                alt={`${property.title} - Photo ${activePhotoIndex + 1}`}
                className="w-full h-full object-cover"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1))
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1))
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-full">
                    {photos.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        className={`w-2 h-2 rounded-full transition ${
                          idx === activePhotoIndex ? 'bg-white scale-110' : 'bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-4 gap-3">
              {photos.slice(0, 4).map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`relative rounded-xl overflow-hidden aspect-[4/3] border-2 transition ${
                    activePhotoIndex === idx
                      ? 'border-[#C85A32] ring-2 ring-[#C85A32]/20'
                      : 'border-slate-200 opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px] font-bold">
                    Photo {idx + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Card 2: Property Specifications & Details */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-base font-black text-slate-900">Property Specifications &amp; Details</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              {[
                { label: 'Mode', value: property.mode === 'RENT' ? 'Rent / Lease' : 'Buy / Sell' },
                { label: 'Category', value: property.category },
                { label: 'Sub-Type', value: property.subType },
                { label: 'Price', value: formatPropertyPrice(property.price, property.mode) },
                {
                  label: 'Security Deposit',
                  value: property.securityDeposit
                    ? `₹${property.securityDeposit.toLocaleString('en-IN')}`
                    : 'Not Applicable',
                },
                { label: 'Area', value: `${property.areaSqFt.toLocaleString('en-IN')} sq.ft` },
                { label: 'Configuration', value: property.bhk || 'Standard' },
                { label: 'Bathrooms', value: property.bathrooms ? `${property.bathrooms} Baths` : '2 Baths' },
                { label: 'Furnishing', value: property.furnishing || 'Semi-Furnished' },
                { label: 'Floor', value: property.floor || 'Ground / Standard' },
                { label: 'Parking', value: property.parking || '1 Covered' },
                { label: 'Facing', value: property.facing || 'East' },
                { label: 'Possession', value: property.possession || 'Ready to Move' },
                { label: 'Property Age', value: property.age || '1–3 Years' },
              ].map((spec) => (
                <div key={spec.label} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {spec.label}
                  </div>
                  <div className="font-bold text-slate-900 mt-0.5">{spec.value}</div>
                </div>
              ))}
            </div>
            {property.description && (
              <div className="pt-2 border-t border-slate-100">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Vendor Description
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{property.description}</p>
              </div>
            )}
          </div>

          {/* Card 3: Amenities & Facilities */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <h2 className="text-base font-black text-slate-900">Amenities &amp; Facilities</h2>
            <div className="flex flex-wrap gap-2">
              {amenitiesList.map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  {amenity}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (40% -> 5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card 4: Vendor & Contact Details */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-base font-black text-slate-900">Vendor &amp; Contact Details</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2.5">
                  <User className="w-4 h-4 text-slate-500" />
                  <span className="font-bold text-slate-900">{property.ownerName}</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold">{property.ownerPhone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{property.ownerEmail || 'owner@buildghar.in'}</span>
              </div>
              <div className="flex items-start gap-2.5 text-slate-700">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>
                  {property.address}, {property.locality ? `${property.locality}, ` : ''}
                  {property.city}, {property.state} - {property.pincode}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-500 text-xs pt-2 border-t border-slate-100">
                <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Submitted: {submittedDate}</span>
              </div>
            </div>
          </div>

          {/* Card 5: Platform Commission & Revenue Estimate */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-base font-black text-slate-900">
              Platform Commission &amp; Revenue Estimate
            </h2>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Estimated Commission
                </div>
                <div className="text-2xl font-black text-slate-900 mt-0.5 flex items-center">
                  <IndianRupee className="w-5 h-5" />
                  {estimatedCommission.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  {property.mode === 'RENT' ? '0.5 Month Rent' : '1% of Sale Value'}
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                PENDING
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Listing Plan</span>
              <span className="font-bold text-slate-900">Standard Free Listing</span>
            </div>
          </div>

          {/* Card 6: Admin Internal Audit & Notes */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#C85A32]" />
              Admin Internal Audit &amp; Notes
            </h2>
            <div className="space-y-2.5 text-sm">
              {[
                { key: 'ownerVerified', label: 'Vendor identity & contact verified' },
                { key: 'imagesMatch', label: 'Images match property specs' },
                { key: 'locationVerified', label: 'Location verified' },
              ].map((item) => (
                <label key={item.key} className="flex items-center gap-2.5 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={checks[item.key as keyof typeof checks]}
                    onChange={(e) =>
                      setChecks((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="w-4 h-4 rounded border-slate-300 text-[#C85A32] focus:ring-[#C85A32]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
            <textarea
              rows={4}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add confidential admin verification observation, notes, or feedback..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C85A32]/30"
            />
            <button
              type="button"
              onClick={handleSaveNotes}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
            >
              Save Admin Notes
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sticky Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-6 py-3.5 shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-600">
            Status: <span className="font-black text-slate-900">{property.status}</span> • Submitted{' '}
            {submittedDate}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleStatusUpdate('CHANGES_REQUESTED', 'Changes requested from owner.')}
              className="px-3.5 py-2 rounded-xl border border-amber-400 text-amber-800 hover:bg-amber-50 text-xs font-bold transition"
            >
              Request Changes
            </button>
            <button
              type="button"
              onClick={() => handleStatusUpdate('REJECTED', 'Listing rejected.')}
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
            >
              Reject Listing
            </button>
            <button
              type="button"
              onClick={() =>
                handleStatusUpdate('APPROVED', 'Listing approved & published to /properties!')
              }
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve &amp; Publish Listing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
