import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';

export const INDIAN_BANKS = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank',
  'Bank of Baroda',
  'Canara Bank',
  'Union Bank of India',
  'Bank of India',
  'Indian Bank',
  'Central Bank of India',
  'IndusInd Bank',
  'Yes Bank',
  'IDFC First Bank',
  'Federal Bank',
  'Bandhan Bank',
  'RBL Bank',
  'South Indian Bank',
  'AU Small Finance Bank',
  'Equitas Small Finance Bank',
  'Ujjivan Small Finance Bank',
  'Karnataka Bank',
  'Karur Vysya Bank',
  'City Union Bank',
  'DCB Bank',
  'Bank of Maharashtra',
  'Indian Overseas Bank',
  'UCO Bank',
  'Punjab & Sind Bank',
  'IDBI Bank',
  'Saraswat Co-operative Bank',
  'Paytm Payments Bank',
  'Airtel Payments Bank',
];

interface Props {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export const IndianBankCombobox: React.FC<Props> = ({
  value,
  onChange,
  placeholder = 'Search bank name e.g., HDFC, SBI, ICICI, Axis...',
}) => {
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = (value || '').trim().toLowerCase();
    if (!q) return INDIAN_BANKS;
    return INDIAN_BANKS.filter((b) => b.toLowerCase().includes(q));
  }, [value]);

  return (
    <div className="relative">
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={value}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 180)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          placeholder={placeholder}
          className="w-full pl-10 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500 focus:bg-white transition"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setOpen(true);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 shadow-xl rounded-xl max-h-60 overflow-y-auto z-50 p-1">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-500">
              Using custom bank: <strong className="text-slate-800">{value}</strong>
            </div>
          ) : (
            filtered.map((bank) => (
              <button
                key={bank}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(bank);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition ${
                  value === bank
                    ? 'bg-blue-50 text-blue-800 font-bold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {bank}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
