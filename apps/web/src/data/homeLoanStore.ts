export type LoanApplicationStatus =
  | 'PENDING_REVIEW'
  | 'UNDER_VERIFICATION'
  | 'FORWARDED_TO_BANK'
  | 'APPROVED'
  | 'REJECTED';

export type LoanEnquiryStatus = 'NEW' | 'CONTACTED' | 'CONVERTED_TO_APP' | 'CLOSED';

export interface HomeLoanApplication {
  id: string;
  applicationCode: string;
  fullName: string;
  email: string;
  phone: string;
  dob?: string;
  pan?: string;
  city: string;
  loanPurpose: string;
  siteCity?: string;
  plotArea?: string;
  estimatedCost?: string;
  loanAmount: number;
  tenureYears: number;
  coApplicant?: string;
  employmentType: string;
  employerName?: string;
  monthlyIncome?: string;
  existingEmis?: string;
  preferredBank?: string;
  assignedBank?: string;
  adminNotes?: string;
  status: LoanApplicationStatus;
  createdAt: string;
}

export interface HomeLoanEnquiryRecord {
  id: string;
  enquiryCode: string;
  fullName: string;
  phone: string;
  email?: string;
  city?: string;
  loanType: string;
  estimatedAmount: string;
  preferredTime: string;
  employmentType?: string;
  message?: string;
  status: LoanEnquiryStatus;
  createdAt: string;
}

export interface PartnerBankRecord {
  id: string;
  name: string;
  startingRate: number;
  maxLtv: number;
  processingFee: string;
  isActive: boolean;
}

const APPS_KEY = 'gd_home_loan_apps_v1';
const ENQUIRIES_KEY = 'gd_home_loan_enquiries_v1';
const BANKS_KEY = 'gd_home_loan_banks_v1';

const DEFAULT_BANKS: PartnerBankRecord[] = [
  { id: 'bank-sbi', name: 'SBI', startingRate: 8.4, maxLtv: 85, processingFee: '0.35% (Min ₹2,000)', isActive: true },
  { id: 'bank-hdfc', name: 'HDFC Bank', startingRate: 8.5, maxLtv: 85, processingFee: '0.50% + GST', isActive: true },
  { id: 'bank-icici', name: 'ICICI Bank', startingRate: 8.6, maxLtv: 80, processingFee: '0.50% + GST', isActive: true },
  { id: 'bank-axis', name: 'Axis Bank', startingRate: 8.75, maxLtv: 80, processingFee: '1.00% (Max ₹10,000)', isActive: true },
  { id: 'bank-lic', name: 'LIC Housing Finance', startingRate: 8.45, maxLtv: 85, processingFee: '₹10,000 Flat', isActive: true },
  { id: 'bank-pnb', name: 'PNB Housing', startingRate: 8.55, maxLtv: 80, processingFee: '0.50% + GST', isActive: true },
];

export function getHomeLoanApplications(): HomeLoanApplication[] {
  try {
    const raw = localStorage.getItem(APPS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHomeLoanApplication(
  input: Omit<HomeLoanApplication, 'id' | 'applicationCode' | 'status' | 'createdAt'> & {
    status?: LoanApplicationStatus;
    applicationCode?: string;
  }
): HomeLoanApplication {
  const existing = getHomeLoanApplications();
  const record: HomeLoanApplication = {
    ...input,
    id: `hl-app-${Date.now()}`,
    applicationCode: input.applicationCode || `BG-HL-${Math.floor(100000 + Math.random() * 900000)}`,
    status: input.status || 'PENDING_REVIEW',
    createdAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(APPS_KEY, JSON.stringify([record, ...existing]));
  } catch {}
  return record;
}

export function updateHomeLoanApplication(
  id: string,
  patch: Partial<HomeLoanApplication>
): HomeLoanApplication[] {
  const existing = getHomeLoanApplications();
  const next = existing.map((a) => (a.id === id ? { ...a, ...patch } : a));
  try {
    localStorage.setItem(APPS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function getHomeLoanEnquiries(): HomeLoanEnquiryRecord[] {
  try {
    const raw = localStorage.getItem(ENQUIRIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveHomeLoanEnquiry(
  input: Omit<HomeLoanEnquiryRecord, 'id' | 'enquiryCode' | 'status' | 'createdAt'>
): HomeLoanEnquiryRecord {
  const existing = getHomeLoanEnquiries();
  const record: HomeLoanEnquiryRecord = {
    ...input,
    id: `hl-enq-${Date.now()}`,
    enquiryCode: `ENQ-HL-${String(existing.length + 1).padStart(4, '0')}`,
    status: 'NEW',
    createdAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(ENQUIRIES_KEY, JSON.stringify([record, ...existing]));
  } catch {}
  return record;
}

export function updateHomeLoanEnquiryStatus(id: string, status: LoanEnquiryStatus): HomeLoanEnquiryRecord[] {
  const existing = getHomeLoanEnquiries();
  const next = existing.map((e) => (e.id === id ? { ...e, status } : e));
  try {
    localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function getPartnerBanks(): PartnerBankRecord[] {
  try {
    const raw = localStorage.getItem(BANKS_KEY);
    if (!raw) {
      localStorage.setItem(BANKS_KEY, JSON.stringify(DEFAULT_BANKS));
      return DEFAULT_BANKS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_BANKS;
  } catch {
    return DEFAULT_BANKS;
  }
}

export function savePartnerBank(bank: Omit<PartnerBankRecord, 'id'> & { id?: string }): PartnerBankRecord[] {
  const existing = getPartnerBanks();
  const next = bank.id
    ? existing.map((b) => (b.id === bank.id ? { ...b, ...bank } : b))
    : [{ ...bank, id: `bank-${Date.now()}` }, ...existing];
  try {
    localStorage.setItem(BANKS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function togglePartnerBankActive(id: string): PartnerBankRecord[] {
  const existing = getPartnerBanks();
  const next = existing.map((b) => (b.id === id ? { ...b, isActive: !b.isActive } : b));
  try {
    localStorage.setItem(BANKS_KEY, JSON.stringify(next));
  } catch {}
  return next;
}
