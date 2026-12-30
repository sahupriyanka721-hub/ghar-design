import React, { useState } from 'react';
import { ShieldCheck, CreditCard, Smartphone, Building2, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';

export interface OnboardingFeePaymentData {
  onboardingFeeAmount: number;
  onboardingFeeStatus: 'PAID';
  onboardingPaymentId: string;
  onboardingPaymentMethod: 'UPI' | 'CARD' | 'NET_BANKING';
  onboardingPaidAt: string;
}

interface OnboardingFeeStepProps {
  partnerRole: 'Material Vendor' | 'Interior Designer' | 'Architect';
  applicantName: string;
  phone?: string;
  existingPayment?: Partial<OnboardingFeePaymentData>;
  onPaymentSuccess: (data: OnboardingFeePaymentData) => void;
  onBack?: () => void;
  onContinue?: () => void;
}

export const OnboardingFeeStep: React.FC<OnboardingFeeStepProps> = ({
  partnerRole,
  applicantName,
  phone,
  existingPayment,
  onPaymentSuccess,
  onBack,
  onContinue,
}) => {
  const [method, setMethod] = useState<'UPI' | 'CARD' | 'NET_BANKING'>(
    existingPayment?.onboardingPaymentMethod || 'UPI'
  );
  const [isProcessing, setIsProcessing] = useState(false);

  const isPaid = existingPayment?.onboardingFeeStatus === 'PAID';

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const txnId = `BG-ONB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const paidAt = new Date().toISOString();
      const paymentData: OnboardingFeePaymentData = {
        onboardingFeeAmount: 500,
        onboardingFeeStatus: 'PAID',
        onboardingPaymentId: txnId,
        onboardingPaymentMethod: method,
        onboardingPaidAt: paidAt,
      };

      // Sync to unified Admin payments store
      try {
        const raw =
          localStorage.getItem('ghardesign_customer_payments_v1') ||
          localStorage.getItem('gd_financial_payments_v1');
        const existing = raw ? JSON.parse(raw) : [];
        const newRecord = {
          id: `pay-onb-${Date.now()}`,
          paymentCode: txnId,
          projectId: `${partnerRole.toUpperCase().replace(/\s+/g, '_')}_ONBOARDING`,
          projectTitle: `${partnerRole} Registration`,
          customerName: applicantName || 'Partner Applicant',
          customerPhone: phone || '',
          purpose: 'ONBOARDING_FEE',
          milestoneTitle: `${partnerRole} Onboarding Fee`,
          method,
          gatewayRef: txnId,
          amountPaise: 50000,
          baseAmountPaise: 42373,
          gstAmountPaise: 7627,
          status: 'ESCROW_CREDITED',
          createdAt: paidAt,
        };
        const next = [newRecord, ...(Array.isArray(existing) ? existing : [])];
        localStorage.setItem('ghardesign_customer_payments_v1', JSON.stringify(next));
        localStorage.setItem('gd_financial_payments_v1', JSON.stringify(next));
        window.dispatchEvent(new Event('FINANCIAL_PAYMENTS_UPDATED'));
      } catch {}

      setIsProcessing(false);
      onPaymentSuccess(paymentData);
      if (onContinue) onContinue();
    }, 600);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-6">
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
            <span>Mandatory Partner Verification Fee</span>
          </div>
          <h3 className="text-xl font-black text-navy-950">Onboarding Registration Fee (₹500)</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            One-time non-refundable KYC &amp; platform onboarding fee before final submission.
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Payable</div>
          <div className="text-2xl font-black font-mono text-navy-950">₹500</div>
          <div className="text-[10px] text-emerald-700 font-semibold">Incl. GST</div>
        </div>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs">
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Partner Role</span>
          <span className="font-bold text-navy-950">{partnerRole}</span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">Applicant / Firm Name</span>
          <span className="font-bold text-navy-950">{applicantName || '—'}</span>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase text-slate-400 block">One-Time Fee</span>
          <span className="font-bold text-emerald-700">₹500 (GST Included)</span>
        </div>
      </div>

      {isPaid ? (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <div className="font-black text-emerald-900">₹500 Onboarding Fee Paid Successfully</div>
              <div className="text-emerald-800 font-mono text-[11px]">
                Txn ID: <strong>{existingPayment?.onboardingPaymentId}</strong> • Method:{' '}
                <strong>{existingPayment?.onboardingPaymentMethod}</strong>
              </div>
              {existingPayment?.onboardingPaidAt && (
                <div className="text-[10px] text-emerald-700">
                  Paid on {new Date(existingPayment.onboardingPaidAt).toLocaleString('en-IN')}
                </div>
              )}
            </div>
          </div>
          {onContinue && (
            <button
              type="button"
              onClick={onContinue}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
            >
              <span>Continue to Final Review</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Payment Method Selector */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-slate-700 block">Select Payment Method</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'UPI' as const, label: 'UPI (GPay / PhonePe / Paytm)', icon: Smartphone },
                { id: 'CARD' as const, label: 'Credit / Debit Card', icon: CreditCard },
                { id: 'NET_BANKING' as const, label: 'Net Banking', icon: Building2 },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = method === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMethod(opt.id)}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-center gap-2.5 ${
                      active
                        ? 'border-navy-950 bg-navy-950/5 ring-1 ring-navy-950'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-navy-950' : 'text-slate-400'}`} />
                    <span className="text-xs font-bold text-navy-950">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                ← Back
              </button>
            ) : (
              <div />
            )}
            <button
              type="button"
              disabled={isProcessing}
              onClick={handlePay}
              className="px-6 py-3 rounded-xl bg-navy-950 hover:bg-navy-900 text-white text-xs font-black shadow-lg flex items-center gap-2 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing ₹500 Payment...</span>
                </>
              ) : (
                <>
                  <span>Pay ₹500 &amp; Continue to Review</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
