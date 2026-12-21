const UNLOCKED_STATUSES = new Set([
  'ACCEPTED',
  'CONFIRMED',
  'ACTIVE',
  'IN_PROGRESS',
  'KICKOFF',
  'STARTED',
  'COMPLETED',
  'CUSTOMER_ACCEPTED',
  'WORK_STARTED',
]);

export function isCustomerPhoneUnlocked(status?: string, isAdmin?: boolean): boolean {
  if (isAdmin === true) return true;
  if (!status) return false;
  const normalized = String(status).trim().toUpperCase();
  return UNLOCKED_STATUSES.has(normalized);
}

export function formatCustomerPhone(phone?: string, status?: string, isAdmin?: boolean): string {
  const raw = String(phone || '').trim();
  if (!raw) return 'Not Provided';

  const digits = raw.replace(/\D/g, '');
  const last10 = digits.length >= 10 ? digits.slice(-10) : digits;

  if (isCustomerPhoneUnlocked(status, isAdmin)) {
    if (last10.length === 10) return `+91 ${last10}`;
    return raw;
  }

  if (last10.length >= 4) {
    const last4 = last10.slice(-4);
    return `+91 ******${last4}`;
  }
  return '+91 ******XXXX';
}
