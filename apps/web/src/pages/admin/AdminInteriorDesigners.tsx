import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Palette,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  ShieldAlert,
  Clock,
  ExternalLink,
  Eye,
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Layers,
  FileText,
  FileCheck2,
  X,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Sliders,
  DollarSign,
  Award,
  CreditCard,
  Trash2,
  Lock,
  Check,
  MessageSquare,
  Send,
  History,
} from 'lucide-react';
import { useToast } from '../../context/ToastContext.js';
import {
  getInteriorDesignerAccounts,
  updateInteriorDesignerStatus,
  verifyDesignerKyc,
  verifyDesignerBusiness,
  updateDocumentVerificationStatus,
  addDesignerInternalNote,
  deleteInteriorDesignerAccount,
  clearAllInteriorDesigners,
  InteriorDesignerAccount,
  InteriorDesignerAccountStatus,
} from '../../data/interiorDesignerStore.js';
import { getOriginalFile, downloadOriginalDocument } from '../../lib/documentStore.js';

export const AdminInteriorDesigners: React.FC = () => {
  const { success, error } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlView = searchParams.get('view') || 'ALL';
  const [designers, setDesigners] = useState<InteriorDesignerAccount[]>([]);
  const [selectedStatusTab, setSelectedStatusTab] = useState<string>(urlView);

  useEffect(() => {
    const v = searchParams.get('view');
    if (v) {
      setSelectedStatusTab(v);
    }
  }, [searchParams]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDesigner, setSelectedDesigner] = useState<InteriorDesignerAccount | null>(null);

  // Remarks / Feedback Action Modal State
  const [showRemarksModal, setShowRemarksModal] = useState(false);
  const [pendingAction, setPendingAction] = useState<
    'DOCUMENTS_REQUIRED' | 'RESUBMISSION_REQUIRED' | 'REJECTED' | null
  >(null);
  const [remarksText, setRemarksText] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Internal Note State
  const [internalNoteText, setInternalNoteText] = useState('');

  // Per-document rejection modal
  const [rejectingDocId, setRejectingDocId] = useState<string | null>(null);
  const [docRejectionReason, setDocRejectionReason] = useState('');

  const selectedDesignerRef = useRef<InteriorDesignerAccount | null>(selectedDesigner);
  selectedDesignerRef.current = selectedDesigner;

  const loadDesigners = () => {
    const list = getInteriorDesignerAccounts();
    setDesigners([...list]);
    if (selectedDesignerRef.current) {
      const refreshed = list.find((d) => d.id === selectedDesignerRef.current?.id);
      if (refreshed) setSelectedDesigner(refreshed);
    }
  };

  const handleRefresh = (manual = false) => {
    setRefreshing(true);
    loadDesigners();
    if (manual) {
      success('Interior Designers registry refreshed.');
    }
    setTimeout(() => setRefreshing(false), 400);
  };

  useEffect(() => {
    loadDesigners();
    window.addEventListener('storage', loadDesigners);
    window.addEventListener('interior_designer_store_updated', loadDesigners);
    window.addEventListener('admin_global_refresh', loadDesigners);

    const interval = setInterval(() => {
      handleRefresh(false);
    }, 60000);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', loadDesigners);
      window.removeEventListener('interior_designer_store_updated', loadDesigners);
      window.removeEventListener('admin_global_refresh', loadDesigners);
    };
  }, []);

  const filtered = designers.filter((d) => {
    let matchesTab = true;
    if (selectedStatusTab === 'PENDING') {
      matchesTab =
        d.accountStatus === 'PENDING_APPROVAL' ||
        d.accountStatus === 'SUBMITTED' ||
        d.accountStatus === 'PENDING_REVIEW' ||
        d.accountStatus === 'UNDER_VERIFICATION';
    } else if (selectedStatusTab === 'SUSPENDED') {
      matchesTab = d.accountStatus === 'SUSPENDED' || d.accountStatus === 'DEACTIVATED';
    } else if (selectedStatusTab !== 'ALL') {
      matchesTab = d.accountStatus === selectedStatusTab;
    }

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      d.name?.toLowerCase().includes(q) ||
      d.businessName?.toLowerCase().includes(q) ||
      d.phone?.includes(q) ||
      d.applicationId?.toLowerCase().includes(q) ||
      d.city?.toLowerCase().includes(q);

    return matchesTab && matchesSearch;
  });

  const pendingCount = designers.filter(
    (d) =>
      d.accountStatus === 'PENDING_APPROVAL' ||
      d.accountStatus === 'SUBMITTED' ||
      d.accountStatus === 'PENDING_REVIEW' ||
      d.accountStatus === 'UNDER_VERIFICATION'
  ).length;
  const approvedCount = designers.filter((d) => d.accountStatus === 'APPROVED').length;
  const docsCount = designers.filter((d) => d.accountStatus === 'DOCUMENTS_REQUIRED').length;
  const resubmitCount = designers.filter((d) => d.accountStatus === 'RESUBMISSION_REQUIRED').length;
  const rejectedCount = designers.filter((d) => d.accountStatus === 'REJECTED').length;
  const suspendedCount = designers.filter(
    (d) => d.accountStatus === 'SUSPENDED' || d.accountStatus === 'DEACTIVATED'
  ).length;

  // ---------------- ACTION HANDLERS ----------------
  const handleApprove = (id: string) => {
    const updated = updateInteriorDesignerStatus(
      id,
      'APPROVED',
      'Professional credentials, design qualifications, degree certificate, and past portfolio verified. Account approved for BuildGhar project assignments.',
      'Super Admin Operations Desk'
    );
    if (updated) {
      loadDesigners();
      if (selectedDesigner?.id === id) {
        setSelectedDesigner({ ...updated });
      }
      success(`Interior Designer "${updated.name}" approved successfully!`);
    }
  };

  const handleOpenRemarksModal = (
    action: 'DOCUMENTS_REQUIRED' | 'RESUBMISSION_REQUIRED' | 'REJECTED'
  ) => {
    setPendingAction(action);
    if (action === 'DOCUMENTS_REQUIRED') {
      setRemarksText(
        'Please re-upload a clear scanned copy of your Degree Certificate and Cancelled Cheque for bank escrow verification. Also attach at least 2 completed project photos.'
      );
    } else if (action === 'RESUBMISSION_REQUIRED') {
      setRemarksText(
        'Please update your Business Registration details and verify that your registered GST number matches your firm trade name before resubmission.'
      );
    } else {
      setRemarksText(
        'Application could not be approved due to unverified professional licensing or insufficient portfolio records.'
      );
    }
    setShowRemarksModal(true);
  };

  const handleConfirmRemarksAction = () => {
    if (!selectedDesigner || !pendingAction) return;

    if (!remarksText.trim()) {
      error('Please provide specific remarks for the designer');
      return;
    }

    const updated = updateInteriorDesignerStatus(
      selectedDesigner.id,
      pendingAction,
      remarksText.trim(),
      'Super Admin Governance'
    );

    if (updated) {
      loadDesigners();
      setSelectedDesigner({ ...updated });
      setShowRemarksModal(false);
      setPendingAction(null);
      setRemarksText('');
      success(`Status updated to ${pendingAction.replace('_', ' ')} with official notification.`);
    }
  };

  const handleVerifyKycClick = (id: string) => {
    const updated = verifyDesignerKyc(id, 'Super Admin KYC Desk');
    if (updated) {
      loadDesigners();
      setSelectedDesigner({ ...updated });
      success('KYC verified! All documents marked as verified.');
    }
  };

  const handleVerifyBusinessClick = (id: string) => {
    const updated = verifyDesignerBusiness(id, 'Super Admin Business Desk');
    if (updated) {
      loadDesigners();
      setSelectedDesigner({ ...updated });
      success('Business registration and entity status verified.');
    }
  };

  const handleDocStatusToggle = (
    docId: string,
    targetStatus: 'VERIFIED' | 'REJECTED',
    reason?: string
  ) => {
    if (!selectedDesigner) return;
    const updated = updateDocumentVerificationStatus(
      selectedDesigner.id,
      docId,
      targetStatus,
      reason
    );
    if (updated) {
      loadDesigners();
      setSelectedDesigner({ ...updated });
      setRejectingDocId(null);
      setDocRejectionReason('');
      success(`Document marked as ${targetStatus}.`);
    }
  };

  const handleAddInternalNoteClick = () => {
    if (!selectedDesigner || !internalNoteText.trim()) {
      error('Please enter note text');
      return;
    }
    const updated = addDesignerInternalNote(
      selectedDesigner.id,
      internalNoteText.trim(),
      'Admin Operations Desk'
    );
    if (updated) {
      loadDesigners();
      setSelectedDesigner({ ...updated });
      setInternalNoteText('');
      success('Internal audit note recorded.');
    }
  };

  const [previewDoc, setPreviewDoc] = useState<{ title: string; url: string; fileName: string } | null>(null);
  const [detailTab, setDetailTab] = useState<'PROFILE' | 'GOVERNANCE' | 'NOTES' | 'DISCOUNT' | 'DISPATCH'>('PROFILE');

  const handleViewDesignerDoc = async (d: any) => {
    const cleanPhone = (selectedDesigner?.phone || '').replace(/\D/g, '').slice(-10);
    const key = d.storageKey || `designer_doc_${cleanPhone}_${d.id}` || d.id;
    let dataUrl = d.dataUrl || d.fileData || d.fileUrl || d.url;
    let fileName = d.fileName || `${d.title}.pdf`;

    if (!dataUrl || dataUrl === '#' || String(dataUrl).startsWith('indexeddb:')) {
      try {
        const vaultDoc = await getOriginalFile(key);
        if (vaultDoc && vaultDoc.dataUrl) {
          dataUrl = vaultDoc.dataUrl;
          fileName = vaultDoc.name || fileName;
        }
      } catch {
        // ignore vault lookup errors
      }
    }

    setPreviewDoc({
      title: d.title || 'Document Preview',
      url: dataUrl && dataUrl !== '#' ? dataUrl : '',
      fileName,
    });
  };

  const handleSuspendToggle = (id: string, currentStatus: InteriorDesignerAccountStatus) => {
    const nextStatus = currentStatus === 'SUSPENDED' ? 'APPROVED' : 'SUSPENDED';
    const remarks =
      nextStatus === 'SUSPENDED'
        ? 'Partner Account temporarily suspended pending compliance audit.'
        : 'Partner Account reinstated with active quotation assignment access.';

    const updated = updateInteriorDesignerStatus(id, nextStatus, remarks, 'Super Admin Governance');
    if (updated) {
      loadDesigners();
      if (selectedDesigner?.id === id) {
        setSelectedDesigner({ ...updated });
      }
      success(`Designer account ${nextStatus === 'SUSPENDED' ? 'suspended' : 'reinstated'}.`);
    }
  };

  const handleDeleteDesigner = (id: string, name: string) => {
    if (
      window.confirm(
        `Are you sure you want to permanently delete designer "${name}"? This action cannot be undone.`
      )
    ) {
      const ok = deleteInteriorDesignerAccount(id);
      if (ok) {
        loadDesigners();
        if (selectedDesigner?.id === id) {
          setSelectedDesigner(null);
        }
        success(`Designer "${name}" deleted.`);
      } else {
        error('Failed to delete designer record.');
      }
    }
  };

  const handleClearAllDesigners = () => {
    if (
      window.confirm(
        'Are you sure you want to permanently clear all interior designer records? This will reset the list to 0.'
      )
    ) {
      clearAllInteriorDesigners();
      loadDesigners();
      setSelectedDesigner(null);
      success('All interior designer records cleared.');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* ---------------- TOP BANNER ---------------- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-black uppercase font-mono mb-1.5">
            <Palette className="w-3.5 h-3.5 text-blue-600" />
            <span>Professional Management • Interior Designer Applications & KYC</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-navy-950">
            Interior Designer Applications & KYC Governance Desk
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review practice credentials, verify statutory documents, inspect 3D portfolio renders, and authorize project assignments.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => handleRefresh(true)}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-2xs"
            title="Auto-refreshes every 1 minute. Click to refresh immediately."
          >
            <RotateCcw className={`w-3.5 h-3.5 text-slate-500 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          <button
            onClick={handleClearAllDesigners}
            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 transition flex items-center gap-1.5 cursor-pointer"
            title="Clear all interior designer records from database"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            <span>Clear Designers</span>
          </button>
        </div>
      </div>

      {/* ---------------- STATUS FILTER TABS ---------------- */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
        {[
          { tab: 'ALL', label: 'All Designers', count: designers.length },
          { tab: 'NEW_APPLICATIONS', label: 'New Applications', count: pendingCount },
          { tab: 'PENDING', label: 'Pending Verification', count: pendingCount, highlight: true },
          { tab: 'DOCUMENTS_REQUIRED', label: 'KYC Verification', count: docsCount },
          { tab: 'BUSINESS_VERIFICATION', label: 'Business Verification', count: designers.length },
          { tab: 'QUALIFICATION_VERIFICATION', label: 'Qualification Verification', count: designers.length },
          { tab: 'PORTFOLIO_REVIEW', label: 'Portfolio Review', count: designers.length },
          { tab: 'APPROVED', label: 'Approved Designers', count: approvedCount },
          { tab: 'REJECTED', label: 'Rejected Applications', count: rejectedCount },
          { tab: 'SUSPENDED', label: 'Suspended Designers', count: suspendedCount },
          { tab: 'PERFORMANCE', label: 'Designer Performance', count: approvedCount },
          { tab: 'PAYMENTS', label: 'Designer Payment Details', count: approvedCount },
        ].map((t) => (
          <button
            key={t.tab}
            onClick={() => {
              setSelectedStatusTab(t.tab);
              setSearchParams({ view: t.tab });
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              selectedStatusTab === t.tab
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>{t.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-black ${
                selectedStatusTab === t.tab
                  ? 'bg-white/20 text-white'
                  : t.highlight && t.count > 0
                  ? 'bg-amber-100 text-amber-900'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* ---------------- SEARCH BAR ---------------- */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by designer, firm, mobile (+91), ID, city..."
          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500 shadow-2xs"
        />
      </div>

      {/* ---------------- APPLICATIONS TABLE ---------------- */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <th className="py-3 px-4">Photo</th>
                <th className="py-3 px-4">Designer ID</th>
                <th className="py-3 px-4">Firm Details</th>
                <th className="py-3 px-4">Email &amp; Mobile</th>
                <th className="py-3 px-4">Address</th>
                <th className="py-3 px-4">KYC Status</th>
                <th className="py-3 px-4 text-right">Status &amp; Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No interior designer applications found matching filter.
                  </td>
                </tr>
              ) : (
                filtered.map((d) => {
                  const isApproved = d.accountStatus === 'APPROVED';
                  const isPending =
                    d.accountStatus === 'PENDING_APPROVAL' ||
                    d.accountStatus === 'SUBMITTED' ||
                    d.accountStatus === 'PENDING_REVIEW' ||
                    d.accountStatus === 'UNDER_VERIFICATION';
                  const isDocs = d.accountStatus === 'DOCUMENTS_REQUIRED';
                  const isResubmit = d.accountStatus === 'RESUBMISSION_REQUIRED';
                  const isSuspended =
                    d.accountStatus === 'SUSPENDED' || d.accountStatus === 'DEACTIVATED';

                  return (
                    <tr key={d.id} className="hover:bg-blue-50/40 transition">
                      {/* 1. Photo */}
                      <td className="py-3.5 px-4">
                        <div
                          onClick={() => setSelectedDesigner(d)}
                          className="w-10 h-10 rounded-full bg-sky-100 text-sky-800 font-black flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 transition-transform shadow-2xs overflow-hidden"
                          title="Click to review designer application"
                        >
                          {d.profilePhoto ? (
                            <img src={d.profilePhoto} alt={d.name} className="w-full h-full object-cover" />
                          ) : (
                            (d.name || 'ID').slice(0, 2).toUpperCase()
                          )}
                        </div>
                      </td>

                      {/* 2. Designer ID */}
                      <td
                        onClick={() => setSelectedDesigner(d)}
                        className="py-3.5 px-4 cursor-pointer"
                        title="Click to review designer"
                      >
                        {isApproved ? (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[11px] font-bold">
                              {d.applicationId || d.id}
                            </span>
                            <div className="text-[10px] text-slate-400 mt-0.5">Verified Partner</div>
                          </div>
                        ) : (
                          <div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                              Pending Approval
                            </span>
                            <div className="text-[10px] text-slate-400 mt-0.5">ID Issued on Approval</div>
                          </div>
                        )}
                      </td>

                      {/* 3. Firm Details */}
                      <td className="py-3.5 px-4 cursor-pointer" onClick={() => setSelectedDesigner(d)}>
                        <div className="font-extrabold text-navy-950 hover:text-sky-600 transition-colors">
                          {d.businessName || 'Independent Practice'}
                        </div>
                        <div className="text-[11px] text-slate-600 font-medium">{d.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {d.yearsOfExperience || 0} Yrs Exp • Team of {d.teamSize || 1}
                        </div>
                      </td>

                      {/* 4. Email & Mobile */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800 truncate max-w-[160px]">{d.email || 'No email provided'}</div>
                        <div className="text-[11px] font-mono text-slate-500 mt-0.5">+91 {d.phone}</div>
                      </td>

                      {/* 5. Address */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{d.city || 'Not provided'}</div>
                        <div className="text-[10px] text-slate-400">{d.state || 'India'}</div>
                      </td>

                      {/* 6. KYC Status */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className={`px-2 py-0.5 rounded text-[10px] font-bold inline-block ${d.isKycVerified ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-700'}`}>
                            1. Business: {d.isKycVerified ? 'Verified' : 'Submitted'}
                          </div>
                          <br />
                          <div className={`px-2 py-0.5 rounded text-[10px] font-bold inline-block ${d.bankDetails?.isVerified ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-700'}`}>
                            2. Bank: {d.bankDetails?.isVerified ? 'Verified' : 'Pending'}
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isApproved
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : isPending
                              ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse'
                              : isDocs
                              ? 'bg-sky-100 text-sky-900 border border-sky-300'
                              : isResubmit
                              ? 'bg-purple-100 text-purple-900 border border-purple-300'
                              : isSuspended
                              ? 'bg-slate-200 text-slate-800'
                              : 'bg-rose-100 text-rose-900 border border-rose-300'
                          }`}
                        >
                          {d.accountStatus.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedDesigner(d)}
                            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Review</span>
                          </button>
                          <button
                            onClick={() => handleDeleteDesigner(d.id, d.name)}
                            title="Delete Designer Record"
                            className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---------------- FULL-SCREEN APPLICATION INSPECTION MODAL ---------------- */}
      <AnimatePresence>
        {selectedDesigner && (
          <div className="admin-fullscreen-modal fixed inset-0 z-50 overflow-y-auto bg-[#f0f7ff] flex flex-col font-sans animate-in fade-in duration-150">
            <div className="h-[2px] bg-gradient-to-r from-transparent via-amber-400 via-sky-400 to-transparent pointer-events-none shrink-0" />

            {/* Modal Header */}
            <div className="sticky top-0 z-40 bg-navy-950 text-white px-4 sm:px-8 py-3.5 border-b border-navy-900 flex items-center justify-between shadow-xl shrink-0">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <button
                  onClick={() => setSelectedDesigner(null)}
                  className="px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs flex items-center gap-2 border border-slate-700/80 hover:border-slate-500 transition group cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                  <span className="hidden sm:inline">Back to Interior Designers Table</span>
                  <span className="sm:hidden">Back</span>
                </button>
                <div className="h-6 w-px bg-slate-700 hidden sm:block shrink-0" />
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-base font-display shrink-0">
                    <Palette className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-black font-display text-white truncate">
                        {selectedDesigner.name}
                      </h2>
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-blue-500/20 text-blue-300 border-blue-500/40">
                        {selectedDesigner.accountStatus}
                      </span>
                      {(() => {
                        const d: any = selectedDesigner;
                        let isFeePaid = d.onboardingFeeStatus === 'PAID';
                        if (!isFeePaid) {
                          try {
                            const pays = JSON.parse(
                              localStorage.getItem('ghardesign_customer_payments_v1') ||
                                localStorage.getItem('gd_financial_payments_v1') ||
                                '[]'
                            );
                            const cleanPh = String(d.phone || '').replace(/\D/g, '').slice(-10);
                            isFeePaid = Array.isArray(pays) && pays.some(
                              (p: any) =>
                                p.purpose === 'ONBOARDING_FEE' &&
                                ((cleanPh && String(p.customerPhone || '').replace(/\D/g, '').slice(-10) === cleanPh) ||
                                  (d.name && String(p.customerName || '').toLowerCase() === String(d.name).toLowerCase()))
                            );
                          } catch {}
                        }
                        return isFeePaid ? (
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-emerald-500/20 text-emerald-300 border-emerald-500/40">
                            ₹500 Fee Paid
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-amber-500/20 text-amber-300 border-amber-500/40">
                            Fee Pending
                          </span>
                        );
                      })()}
                      {selectedDesigner.isKycVerified && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                          KYC Verified
                        </span>
                      )}
                      {selectedDesigner.isBusinessVerified && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/40">
                          Business Verified
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono truncate">
                      App ID: {selectedDesigner.applicationId} • Ph: +91 {selectedDesigner.phone} •{' '}
                      {selectedDesigner.city}, {selectedDesigner.state}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <button
                  onClick={() => setSelectedDesigner(null)}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Close</span>
                </button>
              </div>
            </div>

            {/* Modal Body Container */}
            <div className="flex-1 max-w-[1500px] w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
              {/* 4 Summary KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Governance Review</div>
                  <div className="text-lg font-black text-navy-950 mt-0.5">{selectedDesigner.isKycVerified ? '5.0 / 5.0' : 'Pending'}</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Special Discount</div>
                  <div className="text-lg font-black text-slate-800 mt-0.5">Inactive</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Internal Admin Notes</div>
                  <div className="text-lg font-black text-sky-700 mt-0.5">0 Notes</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Homeowner Dispatches</div>
                  <div className="text-lg font-black text-emerald-700 mt-0.5">0 Dispatched</div>
                </div>
              </div>

              {/* 5-Tab Navigation Bar */}
              <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-2xs">
                {[
                  { id: 'PROFILE', label: '1. Studio Profile & KYC (6 Steps)' },
                  { id: 'GOVERNANCE', label: '2. Quality Review & Governance' },
                  { id: 'NOTES', label: '3. Internal Admin Notes' },
                  { id: 'DISCOUNT', label: '4. Special Platform Discount' },
                  { id: 'DISPATCH', label: '5. Send to Customer Desk' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDetailTab(t.id as any)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      detailTab === t.id
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-sky-50'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Quick Verification Toolbar */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">Governance Verification:</span>
                  <button
                    type="button"
                    onClick={() => handleVerifyBusinessClick(selectedDesigner.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedDesigner.isBusinessVerified
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{selectedDesigner.isBusinessVerified ? 'Business Verified ✓' : 'Verify Business Entity'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerifyKycClick(selectedDesigner.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      selectedDesigner.isKycVerified
                        ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                        : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-800'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{selectedDesigner.isKycVerified ? 'All KYC Verified ✓' : 'Verify Complete KYC'}</span>
                  </button>
                </div>

                <div className="text-xs text-slate-500 font-mono">
                  Registered: {new Date(selectedDesigner.registeredAt || 0).toLocaleDateString()} • Last Update:{' '}
                  {new Date(selectedDesigner.updatedAt || 0).toLocaleTimeString()}
                </div>
              </div>

              {/* Grid of All Application Details (Sections A to H) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
                {/* 1. Step A: Personal Information */}
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                  <div className="font-black text-navy-950 flex items-center gap-2 uppercase tracking-wider text-xs border-b border-slate-100 pb-2">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>Step A: Personal & Contact Profile</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600">
                    <div>Name: <strong className="text-navy-950">{selectedDesigner.name}</strong></div>
                    <div>Mobile: <strong className="font-mono text-navy-950">+91 {selectedDesigner.phone}</strong></div>
                    <div>Email: <strong className="text-navy-950">{selectedDesigner.email}</strong></div>
                    <div>Alternate Ph: <strong className="font-mono text-navy-950">{selectedDesigner.alternatePhone || 'None'}</strong></div>
                    <div>Gender: <strong className="text-navy-950">{selectedDesigner.gender || 'Not specified'}</strong></div>
                    <div>DOB: <strong className="text-navy-950">{selectedDesigner.dob || 'Not provided'}</strong></div>
                    <div className="sm:col-span-2">
                      Residential Address:{' '}
                      <strong className="text-navy-950">
                        {selectedDesigner.residentialAddress || `${selectedDesigner.city}, ${selectedDesigner.state} - ${selectedDesigner.pincode}`}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* 2. Step B: Business Details */}
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                  <div className="font-black text-navy-950 flex items-center gap-2 uppercase tracking-wider text-xs border-b border-slate-100 pb-2">
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <span>Step B: Business & Studio Operations</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600">
                    <div>Firm Name: <strong className="text-navy-950">{selectedDesigner.businessName || 'Independent'}</strong></div>
                    <div>Entity Type: <strong className="text-navy-950">{selectedDesigner.businessType}</strong></div>
                    <div>Registration: <strong className="text-navy-950">{selectedDesigner.businessRegistrationType || 'Private Limited'}</strong></div>
                    <div>Experience: <strong className="text-navy-950">{selectedDesigner.yearsOfExperience} Years</strong></div>
                    <div>Team Size: <strong className="text-navy-950">{selectedDesigner.teamSize} Members</strong></div>
                    <div>Completed Projects: <strong className="text-navy-950">{selectedDesigner.completedProjectsCount}</strong></div>
                    <div>GSTIN: <strong className="font-mono text-navy-950">{selectedDesigner.gstNumber || 'Not Registered'}</strong></div>
                    <div>Registration No: <strong className="font-mono text-navy-950">{selectedDesigner.businessRegistrationNumber || 'None'}</strong></div>
                    <div className="sm:col-span-2">
                      Office Address: <strong className="text-navy-950">{selectedDesigner.businessAddress}</strong>
                    </div>
                    {selectedDesigner.businessDescription && (
                      <div className="sm:col-span-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 italic">
                        "{selectedDesigner.businessDescription}"
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. Step C: Qualification and Experience */}
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                  <div className="font-black text-navy-950 flex items-center gap-2 uppercase tracking-wider text-xs border-b border-slate-100 pb-2">
                    <Award className="w-4 h-4 text-blue-600" />
                    <span>Step C: Qualifications & Accreditations</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600">
                    <div>Highest: <strong className="text-navy-950">{selectedDesigner.highestQualification}</strong></div>
                    <div>Degree: <strong className="text-navy-950">{selectedDesigner.degreeName}</strong></div>
                    <div>Institution: <strong className="text-navy-950">{selectedDesigner.institutionName}</strong></div>
                    <div>Year of Completion: <strong className="text-navy-950">{selectedDesigner.completionYear}</strong></div>
                    <div>Specialization: <strong className="text-navy-950">{selectedDesigner.specialization || 'Contemporary Luxury'}</strong></div>
                    <div>Registration: <strong className="text-navy-950">{selectedDesigner.professionalRegistration || 'None'}</strong></div>
                    <div className="sm:col-span-2">
                      Certifications: <strong className="text-navy-950">{selectedDesigner.certifications || 'AutoCAD, 3ds Max'}</strong>
                    </div>
                  </div>
                </div>

                {/* 4. Step D: Services Offered (23 Services) */}
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                  <div className="font-black text-navy-950 flex items-center justify-between uppercase tracking-wider text-xs border-b border-slate-100 pb-2">
                    <span className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-blue-600" />
                      <span>Step D: Services Offered ({(selectedDesigner.servicesOffered || selectedDesigner.specializations)?.length || 0})</span>
                    </span>
                    <span className="font-mono text-blue-700 font-bold">
                      {selectedDesigner.pricingMethod || 'Per Square Foot'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                    {(selectedDesigner.servicesOffered || selectedDesigner.specializations)?.map((s, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-xl bg-blue-50 text-blue-800 text-[11px] font-bold border border-blue-200"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-slate-600">
                    <div>Min Budget: <strong className="text-navy-950">₹{((selectedDesigner.minProjectBudget || 0) / 100000).toFixed(1)} Lakhs</strong></div>
                    <div>Max Budget: <strong className="text-navy-950">₹{((selectedDesigner.maxProjectBudget || 0) / 100000).toFixed(1)} Lakhs</strong></div>
                    <div>Consultation Fee: <strong className="text-navy-950">₹{selectedDesigner.consultationFee || 0}</strong></div>
                    <div>Provides Materials: <strong className="text-navy-950">{selectedDesigner.providesMaterials ? 'Yes' : 'No'}</strong></div>
                  </div>
                </div>

                {/* 5. Step G: Service Areas & Reach */}
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
                  <div className="font-black text-navy-950 flex items-center gap-2 uppercase tracking-wider text-xs border-b border-slate-100 pb-2">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span>Step G: Service Areas & Consultation Scope</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-600">
                    <div>State: <strong className="text-navy-950">{selectedDesigner.state || 'Delhi NCR'}</strong></div>
                    <div>Operating Radius: <strong className="text-navy-950">{selectedDesigner.serviceRadiusKm || 50} km</strong></div>
                    <div className="sm:col-span-2">
                      Primary Operating Cities:
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {(selectedDesigner.serviceCities || [selectedDesigner.city]).map((c, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold text-[11px]">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      Covered PIN Codes: <strong className="font-mono text-navy-950">{selectedDesigner.servicePincodes?.join(', ') || selectedDesigner.pincode}</strong>
                    </div>
                    <div>On-Site Services: <strong className="text-emerald-700 font-bold">{selectedDesigner.onSiteServiceAvailable !== false ? 'Available ✓' : 'No'}</strong></div>
                    <div>Online Consultation: <strong className="text-blue-700 font-bold">{selectedDesigner.onlineConsultationAvailable !== false ? 'Available ✓' : 'No'}</strong></div>
                  </div>
                </div>

                {/* 6. Bank Details & Cheque Verification */}
                <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div className="font-black text-navy-950 flex items-center gap-2 text-xs">
                      <CreditCard className="w-4 h-4 text-sky-600" />
                      <span>Bank Details &amp; Cheque Verification</span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        selectedDesigner.bankDetails?.isVerified
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {selectedDesigner.bankDetails?.isVerified ? 'Verified ✓' : 'Pending Verification'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Bank Name</div>
                      <div className="font-bold text-navy-950 mt-0.5">{selectedDesigner.bankDetails?.bankName || 'Not Provided'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Account Holder</div>
                      <div className="font-bold text-navy-950 mt-0.5">{selectedDesigner.bankDetails?.accountHolderName || selectedDesigner.name}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Account Number</div>
                      <div className="font-mono font-bold text-navy-950 mt-0.5">
                        {selectedDesigner.bankDetails?.accountNumber
                          ? `•••• ${selectedDesigner.bankDetails.accountNumber.slice(-4)} (${selectedDesigner.bankDetails.accountNumber})`
                          : 'Not Provided'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">IFSC Code</div>
                      <div className="font-mono font-bold uppercase text-navy-950 mt-0.5">{selectedDesigner.bankDetails?.ifscCode || 'Not Provided'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Account Type</div>
                      <div className="font-bold uppercase text-navy-950 mt-0.5">{selectedDesigner.bankDetails?.accountType || 'CURRENT'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Branch Location</div>
                      <div className="font-bold text-navy-950 mt-0.5">{selectedDesigner.bankDetails?.branch || selectedDesigner.city || 'Not Provided'}</div>
                    </div>
                  </div>

                  {/* Cheque Document Row */}
                  {(() => {
                    const chequeDoc = selectedDesigner.documents?.find((d) => d.id === 'doc-cheque' || d.documentType === 'CANCELLED_CHEQUE');
                    return (
                      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cheque Document</div>
                          <div className="text-xs font-semibold text-slate-700 mt-0.5">
                            {chequeDoc?.fileName || (chequeDoc?.fileSize ? `Cheque (${chequeDoc.fileSize})` : 'No cheque document attached')}
                          </div>
                        </div>
                        {chequeDoc && (chequeDoc.fileName || (chequeDoc as any).dataUrl || chequeDoc.fileUrl) && (
                          <button
                            type="button"
                            onClick={() => handleViewDesignerDoc(chequeDoc)}
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View &amp; Inspect Cheque</span>
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold">
                      {selectedDesigner.bankDetails?.isVerified ? '✓ Bank Details Verified' : 'Bank Details Pending Verification'}
                    </span>
                    {!selectedDesigner.bankDetails?.isVerified && (
                      <button
                        type="button"
                        onClick={() => handleVerifyBusiness(selectedDesigner.id)}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Verify Bank Details ✓</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* 7. Step E: Delivered Portfolio Showcase */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="font-black text-navy-950 flex items-center justify-between uppercase tracking-wider text-xs border-b border-slate-100 pb-2">
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" />
                    <span>Step E: Portfolio Projects ({selectedDesigner.portfolioProjects?.length || 0})</span>
                  </span>
                </div>
                {selectedDesigner.portfolioProjects?.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No past portfolio entries uploaded.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {selectedDesigner.portfolioProjects?.map((p) => (
                      <div key={p.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 shadow-2xs space-y-2">
                        <div className="h-32 rounded-xl overflow-hidden bg-slate-200">
                          <img
                            src={p.renderImageUrl || p.afterImageUrl}
                            alt={p.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="font-bold text-navy-950 text-xs">{p.title}</div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {p.location} • {p.builtUpArea} • Completed: {p.completionYear}
                        </div>
                        <p className="text-[11px] text-slate-600 line-clamp-2">{p.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 8. Step F: KYC Documents with Individual Review Controls */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="font-black text-navy-950 flex items-center justify-between uppercase tracking-wider text-xs border-b border-slate-100 pb-2">
                  <span className="flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-sky-600" />
                    <span>ATTACHED STATUTORY KYC VERIFICATION DOCUMENTS ({selectedDesigner.documents?.length || 0})</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {selectedDesigner.documents?.map((d) => {
                    const hasFile = Boolean(
                      d.fileName ||
                        d.fileSize ||
                        (d as any).dataUrl ||
                        (d as any).fileData ||
                        d.fileUrl ||
                        (d as any).url ||
                        (d as any).size
                    );
                    const isVerified = hasFile && d.status === 'VERIFIED';
                    const isRejected = hasFile && d.status === 'REJECTED';

                    return (
                      <div
                        key={d.id}
                        className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 bg-white ${
                          isVerified
                            ? 'border-emerald-300'
                            : isRejected
                            ? 'border-rose-300'
                            : 'border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-navy-950 text-xs">{d.title}</span>
                              {hasFile && (
                                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                  Original File
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-1 truncate">
                              {d.fileName || d.documentType} {d.fileSize ? `• ${d.fileSize}` : ''}
                            </div>
                            {d.rejectionReason && (
                              <div className="text-[10px] text-rose-600 mt-1 italic">
                                Reason: {d.rejectionReason}
                              </div>
                            )}
                          </div>

                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 border ${
                              !hasFile
                                ? 'bg-slate-100 text-slate-600 border-slate-200'
                                : isVerified
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : isRejected
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {!hasFile ? 'Not Uploaded' : isVerified ? 'Verified ✓' : isRejected ? 'Rejected' : 'Pending Review'}
                          </span>
                        </div>

                        {/* Document Verification Action Buttons */}
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap">
                          <button
                            type="button"
                            disabled={!hasFile}
                            title={!hasFile ? 'No file uploaded' : 'Preview document'}
                            onClick={() => handleViewDesignerDoc(d)}
                            className="px-3.5 py-1 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                          {rejectingDocId === d.id ? (
                            <div className="flex items-center gap-1.5 w-full">
                              <input
                                type="text"
                                value={docRejectionReason}
                                onChange={(e) => setDocRejectionReason(e.target.value)}
                                placeholder="Reason for rejection..."
                                className="flex-1 px-2 py-1 bg-white border border-rose-300 rounded-lg text-[11px] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleDocStatusToggle(d.id, 'REJECTED', docRejectionReason)}
                                className="px-2 py-1 bg-rose-600 text-white rounded-lg text-[10px] font-bold"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setRejectingDocId(null)}
                                className="px-2 py-1 bg-slate-200 text-slate-700 rounded-lg text-[10px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDocStatusToggle(d.id, 'VERIFIED')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold transition flex items-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                <span>Verify Document</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectingDocId(d.id);
                                  setDocRejectionReason('');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold transition cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Onboarding Registration Fee (₹500) */}
              {(() => {
                const d: any = selectedDesigner;
                let paid = d.onboardingFeeStatus === 'PAID';
                let txnId = d.onboardingPaymentId || '';
                let method = d.onboardingPaymentMethod || '';
                let paidAt = d.onboardingPaidAt || '';
                if (!paid) {
                  try {
                    const pays = JSON.parse(
                      localStorage.getItem('ghardesign_customer_payments_v1') ||
                        localStorage.getItem('gd_financial_payments_v1') ||
                        '[]'
                    );
                    const cleanPh = String(d.phone || '').replace(/\D/g, '').slice(-10);
                    const match = Array.isArray(pays)
                      ? pays.find(
                          (p: any) =>
                            p.purpose === 'ONBOARDING_FEE' &&
                            ((cleanPh && String(p.customerPhone || '').replace(/\D/g, '').slice(-10) === cleanPh) ||
                              (d.name && String(p.customerName || '').toLowerCase() === String(d.name).toLowerCase()))
                        )
                      : null;
                    if (match) {
                      paid = true;
                      txnId = match.paymentCode || match.gatewayRef || '';
                      method = match.method || '';
                      paidAt = match.createdAt || '';
                    }
                  } catch {}
                }
                return (
                  <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="font-black text-navy-950 flex items-center gap-2 uppercase tracking-wider text-xs">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        <span>Onboarding Registration Fee (₹500)</span>
                      </span>
                      {paid ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                          PAID
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold border border-amber-200">
                          PENDING
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Amount</span>
                        <span className="font-bold text-navy-950">₹500 (GST Included)</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Transaction ID</span>
                        <span className="font-mono font-bold text-slate-800">{txnId || '—'}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Payment Method</span>
                        <span className="font-bold text-slate-800">{method || '—'}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Paid Date &amp; Time</span>
                        <span className="font-semibold text-slate-800">
                          {paidAt ? new Date(paidAt).toLocaleString('en-IN') : '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* 9. Internal Notes & Audit History (Private to Admin) */}
              <div className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
                <div className="font-black text-navy-950 flex items-center justify-between uppercase tracking-wider text-xs border-b border-slate-100 pb-2">
                  <span className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-blue-600" />
                    <span>Admin Internal Audit Notes (Private to Operations Desk)</span>
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={internalNoteText}
                    onChange={(e) => setInternalNoteText(e.target.value)}
                    placeholder="Add confidential admin verification observation or compliance note..."
                    className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddInternalNoteClick}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Save Note</span>
                  </button>
                </div>

                {selectedDesigner.adminInternalNotes && selectedDesigner.adminInternalNotes.length > 0 ? (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {selectedDesigner.adminInternalNotes.map((note, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-mono">
                        {note}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No internal notes recorded yet.</p>
                )}

                {/* Status History Trail */}
                {selectedDesigner.statusHistory && selectedDesigner.statusHistory.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-bold text-navy-950 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-slate-500" />
                      <span>Status Change Audit Trail:</span>
                    </div>
                    <div className="space-y-1 text-[11px] font-mono text-slate-600">
                      {selectedDesigner.statusHistory.map((h, i) => (
                        <div key={i} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50">
                          <span>
                            <strong>{h.status}</strong> by {h.changedBy} ({new Date(h.timestamp).toLocaleString()}): {h.remarks || 'No remarks'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="p-6 border-t border-slate-200 bg-white sticky bottom-0 flex flex-wrap items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSuspendToggle(selectedDesigner.id, selectedDesigner.accountStatus)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  {selectedDesigner.accountStatus === 'SUSPENDED' ? 'Reactivate Account' : 'Suspend Account'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteDesigner(selectedDesigner.id, selectedDesigner.name)}
                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-bold text-rose-700 transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                  <span>Delete Record</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenRemarksModal('REJECTED')}
                  className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition cursor-pointer"
                >
                  Reject Application
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenRemarksModal('RESUBMISSION_REQUIRED')}
                  className="px-4 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-xs font-bold transition cursor-pointer"
                >
                  Request Corrections
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenRemarksModal('DOCUMENTS_REQUIRED')}
                  className="px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-300 text-xs font-bold transition cursor-pointer"
                >
                  Request Documents
                </button>

                {selectedDesigner.accountStatus === 'APPROVED' ? (
                  <span className="px-5 py-2 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>✓ Approved Partner</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleApprove(selectedDesigner.id)}
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-black shadow-md transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve & Authorize Partner</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* ---------------- REMARKS / FEEDBACK ACTION MODAL ---------------- */}
      {showRemarksModal && (
        <div className="admin-fullscreen-modal fixed inset-0 z-60 overflow-y-auto bg-[#f0f7ff] flex flex-col font-sans animate-in fade-in duration-150">
          <div className="h-[2px] bg-gradient-to-r from-transparent via-blue-400 via-sky-400 to-transparent pointer-events-none shrink-0" />
          <div className="sticky top-0 z-40 bg-navy-950 text-white px-4 sm:px-8 py-3.5 border-b border-navy-900 flex items-center justify-between shadow-xl shrink-0">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <button
                type="button"
                onClick={() => setShowRemarksModal(false)}
                className="px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-bold text-xs flex items-center gap-2 border border-slate-700/80 hover:border-slate-500 transition group cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span className="hidden sm:inline">Back to Applications</span>
                <span className="sm:hidden">Back</span>
              </button>
              <div className="h-6 w-px bg-slate-700 hidden sm:block shrink-0" />
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-black font-display text-white truncate">
                  {pendingAction === 'DOCUMENTS_REQUIRED'
                    ? 'Request Additional Documents'
                    : pendingAction === 'RESUBMISSION_REQUIRED'
                    ? 'Send Correction Request'
                    : 'Reject Application'}
                </h2>
                <div className="text-[11px] text-slate-400 font-mono truncate">
                  Compliance Feedback & Verification • {selectedDesigner?.name || 'Designer'}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowRemarksModal(false)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Close</span>
              </button>
            </div>
          </div>

          <div className="flex-1 max-w-[1000px] w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-blue-200/80 shadow-xl space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-2">
                  Official Verification Notice / Action Reason for {selectedDesigner?.name}:{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={6}
                  value={remarksText}
                  onChange={(e) => setRemarksText(e.target.value)}
                  placeholder="Specify exact missing statutory documents, degree credential verification issues, or required corrections."
                  className="w-full p-4 bg-slate-50 border border-slate-300 rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowRemarksModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmRemarksAction}
                  className={`px-6 py-2.5 text-white font-bold rounded-xl shadow-md transition cursor-pointer ${
                    pendingAction === 'DOCUMENTS_REQUIRED'
                      ? 'bg-blue-600 hover:bg-blue-700'
                      : pendingAction === 'RESUBMISSION_REQUIRED'
                      ? 'bg-purple-600 hover:bg-purple-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  Confirm & Send Notice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-2xl w-full p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="text-sm font-black text-navy-950">{previewDoc.title}</h4>
                <p className="text-[11px] text-slate-500">{previewDoc.fileName}</p>
              </div>
              <div className="flex items-center gap-2">
                {previewDoc.url && previewDoc.url.startsWith('data:') && (
                  <button
                    type="button"
                    onClick={() => downloadOriginalDocument({ name: previewDoc.fileName, dataUrl: previewDoc.url })}
                    className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Download
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="max-h-[70vh] overflow-auto rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-3">
              {!previewDoc.url ? (
                <div className="py-10 text-center text-xs text-slate-500 font-medium">
                  Image data not saved for this older record — please re-upload from registration.
                </div>
              ) : previewDoc.url.startsWith('data:image') || /\.(png|jpe?g|webp|gif)$/i.test(previewDoc.url) ? (
                <img src={previewDoc.url} alt={previewDoc.title} className="max-h-[65vh] w-auto rounded-xl object-contain" />
              ) : (
                <iframe src={previewDoc.url} title={previewDoc.title} className="w-full h-[65vh] rounded-xl border-0" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
