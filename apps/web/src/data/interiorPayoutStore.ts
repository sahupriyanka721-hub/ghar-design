import { getInteriorDesignerAccounts, type InteriorDesignerAccount } from './interiorDesignerStore';

export type InteriorPayoutStatus =
  | 'PENDING'
  | 'ELIGIBLE'
  | 'APPROVED'
  | 'PROCESSING'
  | 'SUCCESSFUL'
  | 'FAILED';

export interface InteriorPayoutAuditEntry {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  note?: string;
}

export interface InteriorPayoutRecord {
  id: string;
  payoutCode: string;
  designerId: string;
  designerName: string;
  studioName: string;
  designerPhone?: string;
  designerEmail?: string;
  projectId: string;
  projectName?: string;
  milestoneName: string;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  gstAmount: number;
  tdsAmount: number;
  netPayable: number;
  bankName?: string;
  accountHolder?: string;
  accountNumberMasked?: string;
  ifscCode?: string;
  upiId?: string;
  bankVerified: boolean;
  status: InteriorPayoutStatus;
  paymentMode?: 'NEFT' | 'RTGS' | 'IMPS' | 'UPI';
  utrNumber?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
  auditTrail: InteriorPayoutAuditEntry[];
}

const STORAGE_KEY = 'gd_interior_payouts_v1';
const COMMISSION_KEY = 'gd_interior_commission_rate_v1';

export function getInteriorCommissionRate(): number {
  try {
    const raw = localStorage.getItem(COMMISSION_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 50) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return 10;
}

export function setInteriorCommissionRate(rate: number): number {
  const safeRate = Math.max(0, Math.min(50, Number(rate) || 0));
  try {
    localStorage.setItem(COMMISSION_KEY, String(safeRate));
  } catch {
    // ignore storage errors
  }
  return safeRate;
}

export function getInteriorPayouts(): InteriorPayoutRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistInteriorPayouts(records: InteriorPayoutRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore storage errors
  }
}

export function saveInteriorPayout(
  input: Omit<
    InteriorPayoutRecord,
    'id' | 'payoutCode' | 'commissionAmount' | 'gstAmount' | 'tdsAmount' | 'netPayable' | 'createdAt' | 'updatedAt' | 'auditTrail'
  > & { id?: string; payoutCode?: string }
): InteriorPayoutRecord {
  const existing = getInteriorPayouts();
  const now = new Date().toISOString();
  const gross = Math.max(0, Number(input.grossAmount) || 0);
  const rate = Math.max(0, Math.min(50, Number(input.commissionRate) || getInteriorCommissionRate()));
  const commissionAmount = Math.round((gross * rate) / 100);
  const gstAmount = Math.round(commissionAmount * 0.18);
  const tdsAmount = Math.round(gross * 0.02);
  const netPayable = Math.max(0, gross - commissionAmount - tdsAmount);

  const nextIndex = existing.length + 1;
  const record: InteriorPayoutRecord = {
    ...input,
    id: input.id || `int-pay-${Date.now()}`,
    payoutCode: input.payoutCode || `INT-PAY-${String(nextIndex).padStart(4, '0')}`,
    grossAmount: gross,
    commissionRate: rate,
    commissionAmount,
    gstAmount,
    tdsAmount,
    netPayable,
    createdAt: now,
    updatedAt: now,
    auditTrail: [
      {
        id: `aud-${Date.now()}`,
        action: `Created with status ${input.status}`,
        actor: 'Super Admin',
        timestamp: now,
        note: input.milestoneName,
      },
    ],
  };

  persistInteriorPayouts([record, ...existing]);
  return record;
}

export function updateInteriorPayoutStatus(
  id: string,
  status: InteriorPayoutStatus,
  meta?: {
    note?: string;
    paymentMode?: 'NEFT' | 'RTGS' | 'IMPS' | 'UPI';
    utrNumber?: string;
    failureReason?: string;
  }
): InteriorPayoutRecord | null {
  const existing = getInteriorPayouts();
  const now = new Date().toISOString();
  let updatedRecord: InteriorPayoutRecord | null = null;

  const next = existing.map((item) => {
    if (item.id !== id) return item;
    updatedRecord = {
      ...item,
      status,
      updatedAt: now,
      paymentMode: meta?.paymentMode ?? item.paymentMode,
      utrNumber: meta?.utrNumber ?? item.utrNumber,
      failureReason: status === 'FAILED' ? (meta?.failureReason || 'Bank transfer failed') : undefined,
      paidAt: status === 'SUCCESSFUL' ? now : item.paidAt,
      auditTrail: [
        {
          id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          action: `Status changed to ${status}`,
          actor: 'Super Admin',
          timestamp: now,
          note: meta?.utrNumber ? `UTR: ${meta.utrNumber}${meta.note ? ` • ${meta.note}` : ''}` : meta?.note || meta?.failureReason,
        },
        ...(item.auditTrail || []),
      ],
    };
    return updatedRecord;
  });

  if (updatedRecord) {
    persistInteriorPayouts(next);
  }
  return updatedRecord;
}

export function getRegisteredInteriorDesignersForPayout(): InteriorDesignerAccount[] {
  return getInteriorDesignerAccounts();
}
