import { getRegisteredVendors, type RegisteredVendor } from './vendorStore';

export type VendorPayoutStatus =
  | 'PENDING'
  | 'ELIGIBLE'
  | 'APPROVED'
  | 'PROCESSING'
  | 'SUCCESSFUL'
  | 'FAILED';

export interface VendorPayoutAuditEntry {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  note?: string;
}

export interface VendorPayoutRecord {
  id: string;
  payoutCode: string;
  vendorId: string;
  vendorName: string;
  depotName: string;
  vendorPhone?: string;
  vendorEmail?: string;
  gstNumber?: string;
  orderId: string;
  orderDescription: string;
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
  status: VendorPayoutStatus;
  paymentMode?: 'NEFT' | 'RTGS' | 'IMPS' | 'UPI';
  utrNumber?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
  auditTrail: VendorPayoutAuditEntry[];
}

const STORAGE_KEY = 'gd_vendor_payouts_v1';
const COMMISSION_KEY = 'gd_vendor_commission_rate_v1';

export function getVendorCommissionRate(): number {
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
  return 8;
}

export function setVendorCommissionRate(rate: number): number {
  const safeRate = Math.max(0, Math.min(50, Number(rate) || 0));
  try {
    localStorage.setItem(COMMISSION_KEY, String(safeRate));
  } catch {
    // ignore storage errors
  }
  return safeRate;
}

export function getVendorPayoutRecords(): VendorPayoutRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistVendorPayoutRecords(records: VendorPayoutRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore storage errors
  }
}

export function saveVendorPayoutRecord(
  input: Omit<
    VendorPayoutRecord,
    'id' | 'payoutCode' | 'commissionAmount' | 'gstAmount' | 'tdsAmount' | 'netPayable' | 'createdAt' | 'updatedAt' | 'auditTrail'
  > & { id?: string; payoutCode?: string }
): VendorPayoutRecord {
  const existing = getVendorPayoutRecords();
  const now = new Date().toISOString();
  const gross = Math.max(0, Number(input.grossAmount) || 0);
  const rate = Math.max(0, Math.min(50, Number(input.commissionRate) || getVendorCommissionRate()));
  const commissionAmount = Math.round((gross * rate) / 100);
  const gstAmount = Math.round(commissionAmount * 0.18);
  const tdsAmount = Math.round(gross * 0.01);
  const netPayable = Math.max(0, gross - commissionAmount - tdsAmount);

  const nextIndex = existing.length + 1;
  const record: VendorPayoutRecord = {
    ...input,
    id: input.id || `vnd-pay-${Date.now()}`,
    payoutCode: input.payoutCode || `VND-PAY-${String(nextIndex).padStart(4, '0')}`,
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
        note: input.orderDescription,
      },
    ],
  };

  persistVendorPayoutRecords([record, ...existing]);
  return record;
}

export function updateVendorPayoutStatus(
  id: string,
  status: VendorPayoutStatus,
  meta?: {
    note?: string;
    paymentMode?: 'NEFT' | 'RTGS' | 'IMPS' | 'UPI';
    utrNumber?: string;
    failureReason?: string;
  }
): VendorPayoutRecord | null {
  const existing = getVendorPayoutRecords();
  const now = new Date().toISOString();
  let updatedRecord: VendorPayoutRecord | null = null;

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
    persistVendorPayoutRecords(next);
  }
  return updatedRecord;
}

export function getRegisteredVendorsForPayout(): RegisteredVendor[] {
  return getRegisteredVendors();
}
