import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  AlertTriangle,
  Search,
  Plus,
  Eye,
  RefreshCw,
  X,
  IndianRupee,
  Building2,
  FileText,
  ShieldCheck,
  Percent,
} from 'lucide-react';
import {
  getInteriorPayouts,
  saveInteriorPayout,
  updateInteriorPayoutStatus,
  getInteriorCommissionRate,
  setInteriorCommissionRate,
  getRegisteredInteriorDesignersForPayout,
  type InteriorPayoutRecord,
  type InteriorPayoutStatus,
} from '../../data/interiorPayoutStore';

type PayoutView =
  | 'PENDING'
  | 'ELIGIBLE'
  | 'APPROVAL'
  | 'PROCESS'
  | 'SUCCESSFUL'
  | 'FAILED'
  | 'HISTORY'
  | 'EARNINGS'
  | 'COMMISSION'
  | 'RECONCILIATION';

const VIEW_META: Record<PayoutView, { title: string; subtitle: string }> = {
  PENDING: {
    title: 'Pending Designer Payouts',
    subtitle: 'Milestone payouts awaiting verification before becoming eligible for release.',
  },
  ELIGIBLE: {
    title: 'Eligible for Payout',
    subtitle: 'Verified interior design milestones ready for Super Admin payout approval.',
  },
  APPROVAL: {
    title: 'Payout Approval Queue',
    subtitle: 'Review commission splits, TDS, and bank verification before authorizing disbursement.',
  },
  PROCESS: {
    title: 'Process Designer Payment',
    subtitle: 'Execute bank/UPI transfers and record UTR transaction references.',
  },
  SUCCESSFUL: {
    title: 'Successful Payouts',
    subtitle: 'Completed disbursements with verified UTR numbers and timestamps.',
  },
  FAILED: {
    title: 'Failed Payouts',
    subtitle: 'Disbursements that failed bank/UPI settlement and require retry.',
  },
  HISTORY: {
    title: 'Payout History',
    subtitle: 'Complete chronological ledger of all interior designer payout records.',
  },
  EARNINGS: {
    title: 'Designer Earnings',
    subtitle: 'Aggregated lifetime earnings, pending balance, and total paid per interior designer.',
  },
  COMMISSION: {
    title: 'Commission & Platform Fees',
    subtitle: 'Configure default platform commission rate and review fee breakdowns.',
  },
  RECONCILIATION: {
    title: 'Payout Reconciliation',
    subtitle: 'Match gross project collections against net designer payouts, GST, and TDS.',
  },
};

const STATUS_BADGE: Record<InteriorPayoutStatus, string> = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  ELIGIBLE: 'bg-sky-50 text-sky-700 border-sky-200',
  APPROVED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  PROCESSING: 'bg-purple-50 text-purple-700 border-purple-200',
  SUCCESSFUL: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
};

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val || 0);

export const AdminInteriorDesignerPayouts: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawView = (searchParams.get('view') || 'PENDING').toUpperCase() as PayoutView;
  const activeView: PayoutView = VIEW_META[rawView] ? rawView : 'PENDING';

  const [payouts, setPayouts] = useState<InteriorPayoutRecord[]>(() => getInteriorPayouts());
  const [commissionRate, setCommissionRateState] = useState<number>(() => getInteriorCommissionRate());
  const [commissionInput, setCommissionInput] = useState<string>(() => String(getInteriorCommissionRate()));

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [selectedLedger, setSelectedLedger] = useState<InteriorPayoutRecord | null>(null);
  const [processTarget, setProcessTarget] = useState<InteriorPayoutRecord | null>(null);
  const [paymentMode, setPaymentMode] = useState<'NEFT' | 'RTGS' | 'IMPS' | 'UPI'>('NEFT');
  const [utrInput, setUtrInput] = useState('');
  const [failureReason, setFailureReason] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const designers = useMemo(() => getRegisteredInteriorDesignersForPayout(), []);
  const [manualDesignerId, setManualDesignerId] = useState('');
  const [manualProjectId, setManualProjectId] = useState('');
  const [manualMilestone, setManualMilestone] = useState('Concept & 3D Design Milestone');
  const [manualGross, setManualGross] = useState('');
  const [manualStatus, setManualStatus] = useState<InteriorPayoutStatus>('ELIGIBLE');

  const refreshData = () => setPayouts(getInteriorPayouts());

  const kpis = useMemo(() => {
    const pending = payouts.filter((p) => p.status === 'PENDING');
    const eligible = payouts.filter((p) => p.status === 'ELIGIBLE' || p.status === 'APPROVED');
    const successful = payouts.filter((p) => p.status === 'SUCCESSFUL');
    const failed = payouts.filter((p) => p.status === 'FAILED');
    return {
      pendingCount: pending.length,
      pendingTotal: pending.reduce((s, p) => s + p.netPayable, 0),
      eligibleCount: eligible.length,
      eligibleTotal: eligible.reduce((s, p) => s + p.netPayable, 0),
      disbursedTotal: successful.reduce((s, p) => s + p.netPayable, 0),
      commissionTotal: payouts.reduce((s, p) => s + p.commissionAmount, 0),
      failedCount: failed.length,
    };
  }, [payouts]);

  const filteredPayouts = useMemo(() => {
    return payouts.filter((item) => {
      if (activeView === 'PENDING' && item.status !== 'PENDING') return false;
      if (activeView === 'ELIGIBLE' && item.status !== 'ELIGIBLE') return false;
      if (activeView === 'APPROVAL' && item.status !== 'ELIGIBLE' && item.status !== 'PENDING') return false;
      if (activeView === 'PROCESS' && item.status !== 'APPROVED' && item.status !== 'PROCESSING') return false;
      if (activeView === 'SUCCESSFUL' && item.status !== 'SUCCESSFUL') return false;
      if (activeView === 'FAILED' && item.status !== 'FAILED') return false;

      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.payoutCode} ${item.designerName} ${item.studioName} ${item.projectId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (dateFrom) {
        const itemDate = item.createdAt.slice(0, 10);
        if (itemDate < dateFrom) return false;
      }
      if (dateTo) {
        const itemDate = item.createdAt.slice(0, 10);
        if (itemDate > dateTo) return false;
      }
      return true;
    });
  }, [payouts, activeView, statusFilter, searchQuery, dateFrom, dateTo]);

  const designerEarnings = useMemo(() => {
    const map = new Map<
      string,
      { designerId: string; designerName: string; studioName: string; totalPaid: number; pendingBalance: number; count: number }
    >();
    payouts.forEach((p) => {
      const existing = map.get(p.designerId) || {
        designerId: p.designerId,
        designerName: p.designerName,
        studioName: p.studioName,
        totalPaid: 0,
        pendingBalance: 0,
        count: 0,
      };
      existing.count += 1;
      if (p.status === 'SUCCESSFUL') existing.totalPaid += p.netPayable;
      else if (p.status !== 'FAILED') existing.pendingBalance += p.netPayable;
      map.set(p.designerId, existing);
    });
    return Array.from(map.values());
  }, [payouts]);

  const handleApprove = (record: InteriorPayoutRecord) => {
    updateInteriorPayoutStatus(record.id, 'APPROVED', { note: 'Approved by Super Admin' });
    refreshData();
  };

  const handleRetry = (record: InteriorPayoutRecord) => {
    updateInteriorPayoutStatus(record.id, 'APPROVED', { note: 'Re-queued for payout after failure' });
    refreshData();
  };

  const handleProcessSubmit = (outcome: 'SUCCESSFUL' | 'FAILED') => {
    if (!processTarget) return;
    if (outcome === 'SUCCESSFUL' && !utrInput.trim()) return;
    updateInteriorPayoutStatus(processTarget.id, outcome, {
      paymentMode,
      utrNumber: outcome === 'SUCCESSFUL' ? utrInput.trim() : undefined,
      failureReason: outcome === 'FAILED' ? failureReason.trim() || 'Transfer rejected by bank' : undefined,
    });
    setProcessTarget(null);
    setUtrInput('');
    setFailureReason('');
    refreshData();
  };

  const handleCreateManualPayout = (e: React.FormEvent) => {
    e.preventDefault();
    const grossNum = Number(manualGross);
    if (!grossNum || grossNum <= 0) return;

    const chosen = designers.find((d) => d.id === manualDesignerId);
    const designerName = chosen?.fullName || chosen?.name || 'Interior Designer';
    const studioName = chosen?.firmName || 'Independent Studio';
    const bankInfo = chosen?.bankDetails;

    saveInteriorPayout({
      designerId: chosen?.id || `des-${Date.now()}`,
      designerName,
      studioName,
      designerPhone: chosen?.phone,
      designerEmail: chosen?.email,
      projectId: manualProjectId.trim() || `INT-PRJ-${Math.floor(1000 + Math.random() * 9000)}`,
      milestoneName: manualMilestone.trim() || 'Design Milestone',
      grossAmount: grossNum,
      commissionRate,
      bankName: bankInfo?.bankName || 'Not Provided',
      accountHolder: bankInfo?.accountHolderName || designerName,
      accountNumberMasked: bankInfo?.accountNumber ? `•••• ${bankInfo.accountNumber.slice(-4)}` : 'Not Linked',
      ifscCode: bankInfo?.ifscCode || '—',
      bankVerified: Boolean(bankInfo?.accountNumber && bankInfo?.ifscCode),
      status: manualStatus,
    });

    setShowCreateModal(false);
    setManualProjectId('');
    setManualGross('');
    refreshData();
  };

  const handleSaveCommission = () => {
    const updated = setInteriorCommissionRate(Number(commissionInput));
    setCommissionRateState(updated);
    setCommissionInput(String(updated));
  };

  const meta = VIEW_META[activeView];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl bg-slate-900 p-6 text-white shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-purple-500/20 px-3 py-1 text-xs font-semibold text-purple-200">
            <IndianRupee className="h-3.5 w-3.5" />
            INTERIOR DESIGNER PAYOUTS
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight">{meta.title}</h1>
          <p className="mt-1 text-sm text-slate-300">{meta.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500"
          >
            <Plus className="h-4 w-4" />
            Create Manual Payout
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Pending Payouts</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{kpis.pendingCount}</div>
          <div className="mt-1 text-xs font-medium text-slate-600">{formatINR(kpis.pendingTotal)}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Eligible for Payout</span>
            <CheckCircle2 className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{kpis.eligibleCount}</div>
          <div className="mt-1 text-xs font-medium text-slate-600">{formatINR(kpis.eligibleTotal)}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Total Disbursed</span>
            <CreditCard className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{formatINR(kpis.disbursedTotal)}</div>
          <div className="mt-1 text-xs font-medium text-slate-500">Successful transfers</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Platform Commission</span>
            <Percent className="h-4 w-4 text-purple-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-700">{formatINR(kpis.commissionTotal)}</div>
          <div className="mt-1 text-xs font-medium text-slate-500">Default rate: {commissionRate}%</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Failed / On-Hold</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-600">{kpis.failedCount}</div>
          <div className="mt-1 text-xs font-medium text-slate-500">Requires retry</div>
        </div>
      </div>

      {/* View Switcher Pills */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(VIEW_META) as PayoutView[]).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setSearchParams({ view: v })}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activeView === v
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {VIEW_META[v].title}
          </button>
        ))}
      </div>

      {/* Specialized Tab: Designer Earnings */}
      {activeView === 'EARNINGS' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-bold text-slate-900">Designer Lifetime Earnings</h2>
          </div>
          {designerEarnings.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">No interior designer payout records yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Designer & Studio</th>
                    <th className="px-6 py-3">Payouts Count</th>
                    <th className="px-6 py-3">Total Paid</th>
                    <th className="px-6 py-3">Pending Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {designerEarnings.map((row) => (
                    <tr key={row.designerId} className="hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{row.designerName}</div>
                        <div className="text-xs text-slate-500">{row.studioName}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-700">{row.count}</td>
                      <td className="px-6 py-4 font-semibold text-emerald-700">{formatINR(row.totalPaid)}</td>
                      <td className="px-6 py-4 font-semibold text-amber-700">{formatINR(row.pendingBalance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Specialized Tab: Commission & Platform Fees */}
      {activeView === 'COMMISSION' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Platform Commission Configuration</h2>
          <p className="mt-1 text-sm text-slate-500">
            Set the default platform fee percentage applied to new Interior Designer milestone payouts.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              type="number"
              min={0}
              max={50}
              value={commissionInput}
              onChange={(e) => setCommissionInput(e.target.value)}
              className="w-32 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900"
            />
            <span className="text-sm font-medium text-slate-600">% Platform Fee</span>
            <button
              type="button"
              onClick={handleSaveCommission}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Save Default Rate
            </button>
          </div>
        </div>
      )}

      {/* Standard Payouts Table (also used for RECONCILIATION and all queue views) */}
      {activeView !== 'EARNINGS' && activeView !== 'COMMISSION' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Filters */}
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Designer Name, Payout ID, or Project ID..."
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">PENDING</option>
                <option value="ELIGIBLE">ELIGIBLE</option>
                <option value="APPROVED">APPROVED</option>
                <option value="PROCESSING">PROCESSING</option>
                <option value="SUCCESSFUL">SUCCESSFUL</option>
                <option value="FAILED">FAILED</option>
              </select>
            </div>
          </div>

          {/* Table or Empty State */}
          {filteredPayouts.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="rounded-full bg-purple-50 p-3 text-purple-600">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">No interior designer payouts found</h3>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                There are no payout records matching this view yet. Create a manual payout to record or test a disbursement.
              </p>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Create Manual Payout
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Payout ID</th>
                    <th className="px-4 py-3">Designer & Studio</th>
                    <th className="px-4 py-3">Project ID</th>
                    <th className="px-4 py-3">Gross (₹)</th>
                    <th className="px-4 py-3">Commission (₹)</th>
                    <th className="px-4 py-3">Net Payable (₹)</th>
                    <th className="px-4 py-3">Bank / UPI</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayouts.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">{item.payoutCode}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{item.designerName}</div>
                        <div className="text-xs text-slate-500">{item.studioName}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">{item.projectId}</td>
                      <td className="px-4 py-3 font-medium text-slate-800">{formatINR(item.grossAmount)}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatINR(item.commissionAmount)} ({item.commissionRate}%)
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">{formatINR(item.netPayable)}</td>
                      <td className="px-4 py-3 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                            item.bankVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          <Building2 className="h-3 w-3" />
                          {item.bankVerified ? 'Verified' : 'Unverified'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[item.status]}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{item.createdAt.slice(0, 10)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {(item.status === 'ELIGIBLE' || item.status === 'PENDING') && (
                            <button
                              type="button"
                              onClick={() => handleApprove(item)}
                              className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
                            >
                              Approve Payout
                            </button>
                          )}
                          {(item.status === 'APPROVED' || item.status === 'PROCESSING') && (
                            <button
                              type="button"
                              onClick={() => setProcessTarget(item)}
                              className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                              Process Payment
                            </button>
                          )}
                          {item.status === 'FAILED' && (
                            <button
                              type="button"
                              onClick={() => handleRetry(item)}
                              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-500"
                            >
                              <RefreshCw className="h-3 w-3" />
                              Retry Payout
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedLedger(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3 w-3" />
                            Ledger
                          </button>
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

      {/* Process Payment Modal */}
      {processTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Process Designer Payment</h3>
              <button type="button" onClick={() => setProcessTarget(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
              <div className="font-semibold text-slate-900">{processTarget.designerName} ({processTarget.studioName})</div>
              <div className="mt-1">Net Payable: <span className="font-bold text-emerald-700">{formatINR(processTarget.netPayable)}</span></div>
              <div className="mt-1">Bank: {processTarget.bankName || 'N/A'} • IFSC: {processTarget.ifscCode || 'N/A'}</div>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Payment Mode</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value as 'NEFT' | 'RTGS' | 'IMPS' | 'UPI')}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="NEFT">NEFT</option>
                  <option value="RTGS">RTGS</option>
                  <option value="IMPS">IMPS</option>
                  <option value="UPI">UPI</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">UTR / Transaction Reference</label>
                <input
                  type="text"
                  value={utrInput}
                  onChange={(e) => setUtrInput(e.target.value)}
                  placeholder="Enter bank UTR number..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Failure Reason (only if marking Failed)</label>
                <input
                  type="text"
                  value={failureReason}
                  onChange={(e) => setFailureReason(e.target.value)}
                  placeholder="Optional reason if transfer failed..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleProcessSubmit('FAILED')}
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                Mark Failed
              </button>
              <button
                type="button"
                onClick={() => handleProcessSubmit('SUCCESSFUL')}
                disabled={!utrInput.trim()}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                Confirm Successful
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ledger Drawer */}
      {selectedLedger && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <div className="text-xs font-semibold uppercase text-purple-600">{selectedLedger.payoutCode}</div>
                <h3 className="text-lg font-bold text-slate-900">Payout Ledger & Breakdown</h3>
              </div>
              <button type="button" onClick={() => setSelectedLedger(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm">
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="font-semibold text-slate-900">{selectedLedger.designerName}</div>
                <div className="text-xs text-slate-500">{selectedLedger.studioName} • {selectedLedger.projectId}</div>
                <div className="mt-2 text-xs text-slate-600">Milestone: {selectedLedger.milestoneName}</div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600">Gross Milestone Amount</span>
                  <span className="font-semibold">{formatINR(selectedLedger.grossAmount)}</span>
                </div>
                <div className="flex justify-between text-rose-600">
                  <span>Platform Commission ({selectedLedger.commissionRate}%)</span>
                  <span>- {formatINR(selectedLedger.commissionAmount)}</span>
                </div>
                <div className="flex justify-between text-slate-500 text-xs">
                  <span>GST on Commission (18% included)</span>
                  <span>{formatINR(selectedLedger.gstAmount)}</span>
                </div>
                <div className="flex justify-between text-rose-600">
                  <span>TDS Deduction (2%)</span>
                  <span>- {formatINR(selectedLedger.tdsAmount)}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-slate-900">
                  <span>Net Payable</span>
                  <span className="text-emerald-700">{formatINR(selectedLedger.netPayable)}</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Audit Trail
                </div>
                <div className="space-y-2">
                  {selectedLedger.auditTrail.map((entry) => (
                    <div key={entry.id} className="rounded-lg bg-slate-50 p-2.5 text-xs">
                      <div className="font-semibold text-slate-900">{entry.action}</div>
                      <div className="text-slate-500">{entry.actor} • {new Date(entry.timestamp).toLocaleString()}</div>
                      {entry.note && <div className="mt-1 text-slate-600">{entry.note}</div>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Manual Payout Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form onSubmit={handleCreateManualPayout} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Create Manual Interior Payout</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Select Interior Designer</label>
                <select
                  value={manualDesignerId}
                  onChange={(e) => setManualDesignerId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="">-- Select Registered Designer (or Default) --</option>
                  {designers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.fullName || d.name} ({d.firmName || 'Studio'})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Project / Request ID</label>
                <input
                  type="text"
                  value={manualProjectId}
                  onChange={(e) => setManualProjectId(e.target.value)}
                  placeholder="e.g. INT-PRJ-2041"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Milestone Name</label>
                <input
                  type="text"
                  value={manualMilestone}
                  onChange={(e) => setManualMilestone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Gross Amount (₹)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={manualGross}
                  onChange={(e) => setManualGross(e.target.value)}
                  placeholder="e.g. 50000"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">Initial Status</label>
                <select
                  value={manualStatus}
                  onChange={(e) => setManualStatus(e.target.value as InteriorPayoutStatus)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="ELIGIBLE">ELIGIBLE</option>
                  <option value="APPROVED">APPROVED</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500"
              >
                Save Payout
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
export default AdminInteriorDesignerPayouts;
