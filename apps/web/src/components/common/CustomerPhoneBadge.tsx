import React, { useState } from 'react';
import { Phone, Lock, CheckCircle2, Copy, Check } from 'lucide-react';
import { formatCustomerPhone, isCustomerPhoneUnlocked } from '../../utils/phoneMask';

interface CustomerPhoneBadgeProps {
  phone?: string;
  status?: string;
  isAdmin?: boolean;
  compact?: boolean;
}

export const CustomerPhoneBadge: React.FC<CustomerPhoneBadgeProps> = ({
  phone,
  status,
  isAdmin = false,
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);
  const unlocked = isCustomerPhoneUnlocked(status, isAdmin);
  const displayPhone = formatCustomerPhone(phone, status, isAdmin);
  const cleanDigits = String(phone || '').replace(/\D/g, '');
  const telHref = cleanDigits.length >= 10 ? `tel:+91${cleanDigits.slice(-10)}` : `tel:${cleanDigits}`;

  const handleCopy = () => {
    if (!unlocked || !phone) return;
    navigator.clipboard?.writeText(displayPhone).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
          unlocked
            ? 'border-green-200 bg-green-50 text-green-800'
            : 'border-amber-200 bg-amber-50 text-amber-800'
        }`}
      >
        {unlocked ? <CheckCircle2 className="h-3 w-3 text-green-600" /> : <Lock className="h-3 w-3 text-amber-600" />}
        {displayPhone}
      </span>
    );
  }

  if (!unlocked) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
              <Lock className="h-3 w-3" />
              Masked
            </span>
            <span className="font-mono text-sm font-bold text-slate-900">{displayPhone}</span>
          </div>
          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg bg-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-400"
          >
            <Lock className="h-3.5 w-3.5" />
            Call Locked
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-amber-800/80">
          First 6 digits are hidden until the customer accepts the quotation &amp; work starts.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-green-200 bg-green-50/60 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[11px] font-semibold text-green-800">
            <CheckCircle2 className="h-3 w-3" />
            Unlocked
          </span>
          <span className="font-mono text-sm font-bold text-slate-900">{displayPhone}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <a
            href={telHref}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#16A34A] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-700"
          >
            <Phone className="h-3.5 w-3.5" />
            Call
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-lg border border-green-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-green-800 transition hover:bg-green-50"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <p className="mt-1.5 text-[11px] text-green-800/80">
        Engagement confirmed. Full contact details are now active for coordination.
      </p>
    </div>
  );
};
export default CustomerPhoneBadge;
