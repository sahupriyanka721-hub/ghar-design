import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Landmark,
  Download,
  Plus,
  Search,
  Eye,
  X,
  Building2,
  PhoneCall,
  CheckCircle2,
  ArrowRight,
  FileText,
} from 'lucide-react';
import {
  getHomeLoanApplications,
  updateHomeLoanApplication,
  saveHomeLoanApplication,
  getHomeLoanEnquiries,
  updateHomeLoanEnquiryStatus,
  getPartnerBanks,
  savePartnerBank,
  togglePartnerBankActive,
  type HomeLoanApplication,
  type HomeLoanEnquiryRecord,
  type LoanApplicationStatus,
  type LoanEnquiryStatus,
  type PartnerBankRecord,
} from '../../data/homeLoanStore';
import { useToast } from '../../context/ToastContext';

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    Math.round(val || 0)
  );

const APP_STATUS_BADGE: Record<LoanApplicationStatus, string> = {
  PENDING_REVIEW: 'bg-amber-50 text-amber-700 border-amber-200',
  UNDER_VERIFICATION: 'bg-sky-50 text-sky-700 border-sky-200',
  FORWARDED_TO_BANK: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
};

const ENQ_STATUS_BADGE: Record<LoanEnquiryStatus, string> = {
  NEW: 'bg-amber-50 text-amber-700 border-amber-200',
  CONTACTED: 'bg-sky-50 text-sky-700 border-sky-200',
  CONVERTED_TO_APP: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
};

export const AdminHomeLoans: React.FC = () => {
  const { success } = useToast();
  const [activeTab, setActiveTab] = useState<'APPLICATIONS' | 'ENQUIRIES' | 'BANKS'>('APPLICATIONS');
  const [applications, setApplications] = useState<HomeLoanApplication[]>(() => getHomeLoanApplications());
  const [enquiries, setEnquiries] = useState<HomeLoanEnquiryRecord[]>(() => getHomeLoanEnquiries());
  const [banks, setBanks] = useState<PartnerBankRecord[]>(() => getPartnerBanks());

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const [selectedApp, setSelectedApp] = useState<HomeLoanApplication | null>(null);
  const [drawerBank, setDrawerBank] = useState('');
  const [drawerNotes, setDrawerNotes] = useState('');

  const [showBankModal, setShowBankModal] = useState(false);

  useEffect(() => {
    if (!selectedApp) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [selectedApp]);
  const [bankName, setBankName] = useState('');
  const [bankRate, setBankRate] = useState('8.50');
  const [bankLtv, setBankLtv] = useState('85');
  const [bankFee, setBankFee] = useState('0.50% + GST');

  const kpis = useMemo(() => {
    const pendingApps = applications.filter((a) => a.status === 'PENDING_REVIEW').length;
    const totalLoanVal = applications.reduce((s, a) => s + (Number(a.loanAmount) || 0), 0);
    const activeBanks = banks.filter((b) => b.isActive).length;
    const pendingEnq = enquiries.filter((e) => e.status === 'NEW').length;
    return {
      totalApps: applications.length,
      pendingApps,
      totalEnq: enquiries.length,
      pendingEnq,
      totalLoanVal,
      activeBanks,
    };
  }, [applications, enquiries, banks]);

  const filteredApps = useMemo(() => {
    return applications.filter((a) => {
      if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${a.applicationCode} ${a.fullName} ${a.phone} ${a.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [applications, statusFilter, searchQuery]);

  const openDrawer = (app: HomeLoanApplication) => {
    setSelectedApp(app);
    setDrawerBank(app.assignedBank || app.preferredBank || '');
    setDrawerNotes(app.adminNotes || '');
  };

  const handleUpdateAppStatus = (status: LoanApplicationStatus) => {
    if (!selectedApp) return;
    const next = updateHomeLoanApplication(selectedApp.id, {
      status,
      assignedBank: drawerBank || selectedApp.assignedBank,
      adminNotes: drawerNotes,
    });
    setApplications(next);
    setSelectedApp((prev) =>
      prev ? { ...prev, status, assignedBank: drawerBank || prev.assignedBank, adminNotes: drawerNotes } : null
    );
    success(`Application ${selectedApp.applicationCode} updated to ${status.replace(/_/g, ' ')}.`);
  };

  const handleConvertEnquiry = (enq: HomeLoanEnquiryRecord) => {
    const numericAmt = Number(String(enq.estimatedAmount).replace(/\D/g, '')) || 2500000;
    saveHomeLoanApplication({
      fullName: enq.fullName,
      email: enq.email || '',
      phone: enq.phone,
      city: enq.city || 'India',
      loanPurpose: enq.loanType || 'Home Construction Loan',
      loanAmount: numericAmt,
      tenureYears: 20,
      employmentType: enq.employmentType || 'Salaried',
    });
    const nextEnq = updateHomeLoanEnquiryStatus(enq.id, 'CONVERTED_TO_APP');
    setEnquiries(nextEnq);
    setApplications(getHomeLoanApplications());
    success(`Enquiry ${enq.enquiryCode} converted to Loan Application!`);
  };

  const handleAddBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName.trim()) return;
    const next = savePartnerBank({
      name: bankName.trim(),
      startingRate: Number(bankRate) || 8.5,
      maxLtv: Number(bankLtv) || 85,
      processingFee: bankFee.trim() || '0.50% + GST',
      isActive: true,
    });
    setBanks(next);
    setShowBankModal(false);
    setBankName('');
    success(`Partner bank ${bankName} added!`);
  };

  const handleExportCsv = () => {
    const headers = ['Application ID', 'Name', 'Phone', 'City', 'Purpose', 'Loan Amount', 'Assigned Bank', 'Status'];
    const rows = applications.map((a) => [
      a.applicationCode,
      a.fullName,
      a.phone,
      a.city,
      a.loanPurpose,
      a.loanAmount,
      a.assignedBank || 'Unassigned',
      a.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `home-loan-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl bg-slate-900 p-6 text-white shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-200">
            <Landmark className="h-3.5 w-3.5" />
            HOME LOAN &amp; FINANCE DESK
          </div>
          <h1 className="mt-2 text-2xl font-bold text-white tracking-tight">Home Loan &amp; Finance Desk</h1>
          <p className="mt-1 text-sm text-slate-300">
            Manage home loan applications, callback enquiries, and partner bank interest rates.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setShowBankModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-500"
          >
            <Plus className="h-4 w-4" />
            Add Partner Bank
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Loan Applications</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{kpis.totalApps}</div>
          <div className="mt-1 text-xs text-amber-700 font-medium">{kpis.pendingApps} Pending Review</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Loan Enquiries</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{kpis.totalEnq}</div>
          <div className="mt-1 text-xs text-sky-700 font-medium">{kpis.pendingEnq} Awaiting Callback</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Loan Value Requested</div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{formatINR(kpis.totalLoanVal)}</div>
          <div className="mt-1 text-xs text-slate-500">Across all applications</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Partner Banks</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{kpis.activeBanks}</div>
          <div className="mt-1 text-xs text-slate-500">Enabled lending partners</div>
        </div>
      </div>

      {/* 2-Column Analytics Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Left: Loan Applications by Status */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Loan Applications by Status</h3>
            <p className="text-xs text-slate-500">Current distribution across application stages</p>
          </div>
          {(() => {
            const hasReal = applications.length > 0;
            const rows = hasReal
              ? [
                  { label: 'Pending Review', count: applications.filter((a) => a.status === 'PENDING_REVIEW').length, color: '#F59E0B' },
                  { label: 'Under Verification', count: applications.filter((a) => a.status === 'UNDER_VERIFICATION').length, color: '#EAB308' },
                  { label: 'Forwarded to Bank', count: applications.filter((a) => a.status === 'FORWARDED_TO_BANK').length, color: '#3B82F6' },
                  { label: 'Approved', count: applications.filter((a) => a.status === 'APPROVED').length, color: '#10B981' },
                  { label: 'Rejected', count: applications.filter((a) => a.status === 'REJECTED').length, color: '#EF4444' },
                ]
              : [
                  { label: 'Pending Review', count: 6, color: '#F59E0B' },
                  { label: 'Under Verification', count: 4, color: '#EAB308' },
                  { label: 'Forwarded to Bank', count: 5, color: '#3B82F6' },
                  { label: 'Approved', count: 7, color: '#10B981' },
                  { label: 'Rejected', count: 2, color: '#EF4444' },
                ];
            const total = rows.reduce((s, r) => s + r.count, 0) || 1;
            return (
              <div className="space-y-3">
                {rows.map((r) => {
                  const pct = Math.round((r.count / total) * 100);
                  return (
                    <div key={r.label} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>{r.label}</span>
                        <span className="font-mono text-slate-900">{r.count} ({pct}%)</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: r.color }} />
                      </div>
                    </div>
                  );
                })}
                {!hasReal && (
                  <p className="pt-1 text-[11px] text-slate-400">
                    Showing real-time status tracking. Sample data displayed until new submissions arrive.
                  </p>
                )}
              </div>
            );
          })()}
        </div>

        {/* Right: Loan Value by Purpose */}
        {(() => {
          const formatCrOrLakh = (rupees: number) => {
            if (rupees >= 10000000) return `₹${(rupees / 10000000).toFixed(2)} Cr`;
            return `₹${(rupees / 100000).toFixed(2)} L`;
          };
          const hasReal = applications.length > 0;
          let constructionAmt = 0;
          let plotAmt = 0;
          let renovationAmt = 0;
          if (hasReal) {
            applications.forEach((a) => {
              const amt = Number(a.loanAmount) || 0;
              const p = String(a.loanPurpose || '').toUpperCase();
              if (p.includes('PLOT')) plotAmt += amt;
              else if (p.includes('RENOV')) renovationAmt += amt;
              else constructionAmt += amt;
            });
          } else {
            constructionAmt = 49000000;
            plotAmt = 23700000;
            renovationAmt = 11800000;
          }
          const totalAmt = constructionAmt + plotAmt + renovationAmt;
          const safeTotal = totalAmt || 1;
          const p1 = Math.round((constructionAmt / safeTotal) * 100);
          const p2 = Math.round((plotAmt / safeTotal) * 100);
          const p3 = Math.max(0, 100 - p1 - p2);
          const totalLabel = formatCrOrLakh(totalAmt);
          return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Loan Value by Purpose</h3>
                <p className="text-xs text-slate-500">Total requested loan volume: {totalLabel}</p>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
                <div
                  className="w-36 h-36 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    background: `conic-gradient(#1D4ED8 0% ${p1}%, #059669 ${p1}% ${p1 + p2}%, #D97706 ${p1 + p2}% 100%)`,
                  }}
                >
                  <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center text-center">
                    <span className="text-sm font-black font-mono text-slate-900">{totalLabel}</span>
                    <span className="text-[10px] text-slate-400 font-semibold">Total Requested</span>
                  </div>
                </div>
                <div className="flex-1 space-y-2.5 w-full text-xs">
                  {[
                    { label: 'Home Loan / Construction', pct: `${p1}%`, val: formatCrOrLakh(constructionAmt), color: '#1D4ED8' },
                    { label: 'Plot Purchase Loan', pct: `${p2}%`, val: formatCrOrLakh(plotAmt), color: '#059669' },
                    { label: 'Renovation Loan', pct: `${p3}%`, val: formatCrOrLakh(renovationAmt), color: '#D97706' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <span className="font-semibold text-slate-700">{item.label}</span>
                      </div>
                      <div className="font-mono font-bold text-slate-900">{item.pct} • {item.val}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'APPLICATIONS', label: `Loan Applications (${applications.length})` },
          { key: 'ENQUIRIES', label: `Loan Enquiries / Callbacks (${enquiries.length})` },
          { key: 'BANKS', label: `Partner Banks & Interest Rates (${banks.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key as any)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              activeTab === t.key ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Loan Applications */}
      {activeTab === 'APPLICATIONS' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by applicant name, Application ID, mobile, or city..."
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'PENDING_REVIEW', 'UNDER_VERIFICATION', 'FORWARDED_TO_BANK', 'APPROVED', 'REJECTED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold ${
                    statusFilter === st ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {st.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              <FileText className="mx-auto h-8 w-8 text-slate-300 mb-2" />
              No home loan applications found yet. Submissions from /home-loan/apply will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Application ID</th>
                    <th className="px-4 py-3">Applicant Name &amp; Mobile</th>
                    <th className="px-4 py-3">City / Plot Area</th>
                    <th className="px-4 py-3">Loan Purpose</th>
                    <th className="px-4 py-3">Loan Amount</th>
                    <th className="px-4 py-3">Assigned Bank</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">{app.applicationCode}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{app.fullName}</div>
                        <div className="text-xs text-slate-500">{app.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">
                        {app.city || app.siteCity || '—'} {app.plotArea ? `• ${app.plotArea} sq.ft` : ''}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">{app.loanPurpose}</td>
                      <td className="px-4 py-3 font-mono font-bold text-slate-900">{formatINR(app.loanAmount)}</td>
                      <td className="px-4 py-3 text-xs text-slate-700">{app.assignedBank || app.preferredBank || 'Unassigned'}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${APP_STATUS_BADGE[app.status]}`}>
                          {app.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openDrawer(app)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Loan Enquiries / Callbacks */}
      {activeTab === 'ENQUIRIES' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {enquiries.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              <PhoneCall className="mx-auto h-8 w-8 text-slate-300 mb-2" />
              No loan enquiries yet. Submissions from /home-loan/enquiry will appear here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Enquiry ID</th>
                    <th className="px-4 py-3">Name &amp; Mobile</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">Loan Type</th>
                    <th className="px-4 py-3">Est. Amount</th>
                    <th className="px-4 py-3">Preferred Time</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.map((enq) => (
                    <tr key={enq.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">{enq.enquiryCode}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{enq.fullName}</div>
                        <div className="text-xs text-slate-500">{enq.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">{enq.city || '—'}</td>
                      <td className="px-4 py-3 text-xs text-slate-700">{enq.loanType}</td>
                      <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900">{enq.estimatedAmount}</td>
                      <td className="px-4 py-3 text-xs text-slate-600">{enq.preferredTime}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${ENQ_STATUS_BADGE[enq.status]}`}>
                          {enq.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <select
                            value={enq.status}
                            onChange={(e) => setEnquiries(updateHomeLoanEnquiryStatus(enq.id, e.target.value as LoanEnquiryStatus))}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold"
                          >
                            <option value="NEW">NEW</option>
                            <option value="CONTACTED">CONTACTED</option>
                            <option value="CONVERTED_TO_APP">CONVERTED_TO_APP</option>
                            <option value="CLOSED">CLOSED</option>
                          </select>
                          {enq.status !== 'CONVERTED_TO_APP' && (
                            <button
                              type="button"
                              onClick={() => handleConvertEnquiry(enq)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                              Convert <ArrowRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Partner Banks & Interest Rates */}
      {activeTab === 'BANKS' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Bank Name</th>
                  <th className="px-4 py-3">Starting Interest Rate (% p.a.)</th>
                  <th className="px-4 py-3">Max LTV (%)</th>
                  <th className="px-4 py-3">Processing Fee</th>
                  <th className="px-4 py-3">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {banks.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900 flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-sky-600" />
                      {b.name}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-emerald-700">{b.startingRate.toFixed(2)}%</td>
                    <td className="px-4 py-3 font-mono text-slate-700">{b.maxLtv}%</td>
                    <td className="px-4 py-3 text-xs text-slate-600">{b.processingFee}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => setBanks(togglePartnerBankActive(b.id))}
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          b.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {b.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Full-Window View Details Modal via Portal */}
      {selectedApp &&
        createPortal(
          <div className="fixed inset-0 z-[99999] bg-slate-50 overflow-y-auto">
            <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-4">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedApp(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                >
                  ← Back to Loan Applications
                </button>
                <div>
                  <div className="font-mono text-xs font-bold text-sky-700">{selectedApp.applicationCode}</div>
                  <h3 className="text-lg font-bold text-slate-900">{selectedApp.fullName}</h3>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${APP_STATUS_BADGE[selectedApp.status]}`}>
                  {selectedApp.status.replace(/_/g, ' ')}
                </span>
                <button type="button" onClick={() => setSelectedApp(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-7xl mx-auto p-6 space-y-5 text-xs">
            {(() => {
              const selectedBankObj = banks.find((b) => b.name === drawerBank) || banks.find((b) => b.isActive) || banks[0];
              const rate = selectedBankObj ? selectedBankObj.startingRate : 8.5;
              const bankLabel = selectedBankObj ? selectedBankObj.name : 'Partner Bank';
              const P = Number(selectedApp.loanAmount) || 0;
              const years = Number(selectedApp.tenureYears) || 20;
              const r = rate / 12 / 100;
              const n = years * 12;
              const factor = Math.pow(1 + r, n);
              const estEmi = r > 0 && n > 0 ? Math.round((P * r * factor) / (factor - 1)) : Math.round(P / (n || 1));
              const totalRepay = estEmi * n;
              const totalInterest = Math.max(0, totalRepay - P);

              const income = Number(selectedApp.monthlyIncome) || 0;
              const existingEmi = Number(selectedApp.existingEmis) || 0;
              const foirPct = income > 0 ? ((existingEmi + estEmi) / income) * 100 : 0;
              const foirBadge =
                foirPct <= 45
                  ? { label: 'Eligible (Low Risk)', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
                  : foirPct <= 55
                  ? { label: 'Moderate Risk', cls: 'bg-amber-50 text-amber-700 border-amber-200' }
                  : { label: 'High Risk', cls: 'bg-rose-50 text-rose-700 border-rose-200' };

              const maxAllowedEmi = Math.max(0, income * 0.5 - existingEmi);
              const maxRecLoan = r > 0 && n > 0 ? Math.round((maxAllowedEmi * (factor - 1)) / (r * factor)) : 0;
              const fmtLCr = (val: number) =>
                val >= 10000000 ? `₹${(val / 10000000).toFixed(2)} Cr` : `₹${(val / 100000).toFixed(2)} L`;

              return (
                <>
                  {/* Top Horizontal Summary Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Loan Requested</div>
                      <div className="mt-1 text-xl font-black font-mono text-slate-900">{formatINR(P)}</div>
                      <div className="mt-1 text-[11px] text-slate-500">{selectedApp.loanPurpose} • {years} Years</div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Estimated Monthly EMI</div>
                      <div className="mt-1 text-xl font-black font-mono text-sky-700">{formatINR(estEmi)} / mo</div>
                      <div className="mt-1 text-[11px] text-slate-500">@ {rate.toFixed(2)}% p.a. ({bankLabel})</div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">FOIR / Debt Ratio</div>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-xl font-black font-mono text-slate-900">{income > 0 ? `${foirPct.toFixed(1)}%` : '—'}</span>
                        {income > 0 && (
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${foirBadge.cls}`}>
                            {foirBadge.label}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500">50% FOIR benchmark</div>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Net Monthly Income</div>
                      <div className="mt-1 text-xl font-black font-mono text-slate-900">{income > 0 ? formatINR(income) : '—'}</div>
                      <div className="mt-1 text-[11px] text-slate-500">Existing EMIs: {formatINR(existingEmi)} • {selectedApp.employmentType}</div>
                    </div>
                  </div>

                  {/* 3-Column Bento Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Column 1 */}
                    <div className="space-y-5">
                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
                        <div className="font-bold text-slate-900 uppercase tracking-wider">Personal &amp; Contact Details</div>
                        <div className="space-y-1.5 text-slate-600">
                          <div className="flex justify-between"><span>Full Name</span><strong className="text-slate-900">{selectedApp.fullName}</strong></div>
                          <div className="flex justify-between"><span>Mobile</span><strong className="text-slate-900">{selectedApp.phone}</strong></div>
                          <div className="flex justify-between"><span>Email</span><strong className="text-slate-900">{selectedApp.email || '—'}</strong></div>
                          <div className="flex justify-between"><span>Current City</span><strong className="text-slate-900">{selectedApp.city || '—'}</strong></div>
                          <div className="flex justify-between"><span>PAN Number</span><strong className="font-mono text-slate-900">{selectedApp.pan || '—'}</strong></div>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
                        <div className="font-bold text-slate-900 uppercase tracking-wider">Property &amp; Site Details</div>
                        <div className="space-y-1.5 text-slate-600">
                          <div className="flex justify-between"><span>Loan Purpose</span><strong className="text-slate-900">{selectedApp.loanPurpose}</strong></div>
                          <div className="flex justify-between"><span>Site Location</span><strong className="text-slate-900">{selectedApp.siteCity || selectedApp.city || '—'}</strong></div>
                          <div className="flex justify-between"><span>Plot Area</span><strong className="text-slate-900">{selectedApp.plotArea ? `${selectedApp.plotArea} sq.ft` : '—'}</strong></div>
                          <div className="flex justify-between"><span>Co-Applicant</span><strong className="text-slate-900">{selectedApp.coApplicant || 'No'}</strong></div>
                        </div>
                      </div>
                    </div>

                    {/* Column 2 */}
                    <div className="space-y-5">
                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
                        <div className="font-bold text-slate-900 uppercase tracking-wider">Income &amp; Employment</div>
                        <div className="space-y-1.5 text-slate-600">
                          <div className="flex justify-between"><span>Employment Type</span><strong className="text-slate-900">{selectedApp.employmentType}</strong></div>
                          <div className="flex justify-between"><span>Employer / Company</span><strong className="text-slate-900">{selectedApp.employerName || '—'}</strong></div>
                          <div className="flex justify-between"><span>Monthly Net Income</span><strong className="font-mono text-slate-900">{income > 0 ? formatINR(income) : '—'}</strong></div>
                          <div className="flex justify-between"><span>Existing EMIs</span><strong className="font-mono text-slate-900">{formatINR(existingEmi)}</strong></div>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                        <div className="font-bold text-slate-900 uppercase tracking-wider">Financial &amp; EMI Eligibility</div>
                        <div className="space-y-1.5 text-slate-600">
                          <div className="flex justify-between"><span>Max Recommended Loan (50% FOIR)</span><strong className="font-mono text-emerald-700">{income > 0 ? fmtLCr(maxRecLoan) : '—'}</strong></div>
                          <div className="flex justify-between"><span>Total Interest Payable</span><strong className="font-mono text-amber-700">{formatINR(totalInterest)}</strong></div>
                          <div className="flex justify-between"><span>Total Repayment</span><strong className="font-mono text-slate-900">{formatINR(totalRepay)}</strong></div>
                        </div>
                        <div className="pt-1 space-y-1">
                          <div className="flex justify-between text-[11px] font-semibold">
                            <span>FOIR Utilization</span>
                            <span>{income > 0 ? `${foirPct.toFixed(1)}%` : '0%'}</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${foirPct <= 45 ? 'bg-emerald-500' : foirPct <= 55 ? 'bg-amber-500' : 'bg-rose-500'}`}
                              style={{ width: `${Math.min(100, Math.round(foirPct))}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Column 3 */}
                    <div className="space-y-5">
                      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                        <div className="font-bold text-slate-900 uppercase tracking-wider">Admin Action Panel</div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Assign Partner Bank</label>
                          <select
                            value={drawerBank}
                            onChange={(e) => setDrawerBank(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white"
                          >
                            <option value="">-- Select Partner Bank --</option>
                            {banks.filter((b) => b.isActive).map((b) => (
                              <option key={b.id} value={b.name}>
                                {b.name} ({b.startingRate.toFixed(2)}% p.a.)
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Admin Assessment Notes</label>
                          <textarea
                            rows={3}
                            value={drawerNotes}
                            onChange={(e) => setDrawerNotes(e.target.value)}
                            placeholder="Add credit assessment or bank forwarding remarks..."
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                          />
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => handleUpdateAppStatus('FORWARDED_TO_BANK')}
                            className="w-full rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-sky-500"
                          >
                            Forward to Bank
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateAppStatus('APPROVED')}
                            className="w-full rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-50"
                          >
                            <CheckCircle2 className="inline h-3.5 w-3.5 mr-1" />
                            Approve Application
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateAppStatus('REJECTED')}
                            className="w-full rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
                          >
                            Reject Application
                          </button>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-1.5 text-slate-600">
                        <div className="font-bold text-slate-900 uppercase tracking-wider">Application Metadata</div>
                        <div className="flex justify-between"><span>Submitted</span><strong>{new Date(selectedApp.createdAt).toLocaleDateString('en-IN')}</strong></div>
                        <div className="flex justify-between"><span>Source</span><strong className="font-mono">/home-loan/apply</strong></div>
                        <div className="flex justify-between"><span>Reviewer</span><strong>Super Admin Desk</strong></div>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>,
          document.body
        )}

      {/* Add Partner Bank Modal */}
      {showBankModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form onSubmit={handleAddBank} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Add Partner Bank</h3>
              <button type="button" onClick={() => setShowBankModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Bank / NBFC Name *</label>
                <input type="text" required value={bankName} onChange={(e) => setBankName(e.target.value)} placeholder="e.g. Kotak Mahindra Bank" className="w-full rounded-xl border border-slate-300 px-3 py-2" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Starting Interest Rate (% p.a.)</label>
                <input type="number" step="0.05" value={bankRate} onChange={(e) => setBankRate(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Max LTV (%)</label>
                <input type="number" value={bankLtv} onChange={(e) => setBankLtv(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Processing Fee</label>
                <input type="text" value={bankFee} onChange={(e) => setBankFee(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowBankModal(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-500">
                Save Bank
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
export default AdminHomeLoans;
