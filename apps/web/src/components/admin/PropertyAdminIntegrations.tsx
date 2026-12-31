import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Building2,
  CheckCircle2,
  EyeOff,
  FileText,
  IndianRupee,
  MapPin,
  MessageSquareWarning,
  Save,
  Star,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  DEFAULT_PROPERTY_CMS_CONTENT,
  DEFAULT_PROPERTY_COMMISSION_RULES,
  getProperties,
  getPropertyCmsContent,
  getPropertyCommissionRules,
  getPropertyCommissions,
  getPropertyNotifications,
  markPropertyCommissionCollected,
  PropertyCmsContent,
  PropertyCommissionRules,
  PropertyCommissionTxn,
  PropertyNotification,
  savePropertyCmsContent,
  savePropertyCommissionRules,
} from '../../data/propertyStore.js';

// 1. Platform Settings: Property Commission Rules Card
export const PropertyCommissionRulesCard: React.FC = () => {
  const [rules, setRules] = useState<PropertyCommissionRules>(DEFAULT_PROPERTY_COMMISSION_RULES);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setRules(getPropertyCommissionRules());
  }, []);

  const handleSave = () => {
    savePropertyCommissionRules(rules);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#C85A32]" />
            Property Marketplace &amp; Onboarding Rules
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure Vendor Onboarding Fee, Buy/Rent commission rates, and Featured Listing fee.
          </p>
        </div>
        {saved && (
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Saved
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Property Vendor Onboarding Fee (₹)
          </label>
          <input
            type="number"
            value={rules.vendorOnboardingFee}
            onChange={(e) =>
              setRules((prev) => ({ ...prev, vendorOnboardingFee: Number(e.target.value) || 0 }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Buy Property Commission (%)
          </label>
          <input
            type="number"
            step="0.1"
            value={rules.buyCommissionPercent}
            onChange={(e) =>
              setRules((prev) => ({ ...prev, buyCommissionPercent: Number(e.target.value) || 0 }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Rent Property Commission (Months of Rent)
          </label>
          <input
            type="number"
            step="0.1"
            value={rules.rentCommissionMonths}
            onChange={(e) =>
              setRules((prev) => ({ ...prev, rentCommissionMonths: Number(e.target.value) || 0 }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Featured Listing Fee (₹)
          </label>
          <input
            type="number"
            value={rules.featuredListingFee}
            onChange={(e) =>
              setRules((prev) => ({ ...prev, featuredListingFee: Number(e.target.value) || 0 }))
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#C85A32] text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
        >
          <Save className="w-3.5 h-3.5" />
          Save Commission Rules
        </button>
      </div>
    </div>
  );
};

// 2. Payments & Invoices: Property Commission & Featured Listing Transactions
export const PropertyCommissionTransactionsCard: React.FC<{ title?: string }> = ({
  title = 'Property Commission & Featured Listing Ledger',
}) => {
  const [txns, setTxns] = useState<PropertyCommissionTxn[]>([]);

  useEffect(() => {
    setTxns(getPropertyCommissions());
  }, []);

  const handleCollect = (id: string) => {
    setTxns(markPropertyCommissionCollected(id));
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-[#C85A32]" />
            {title}
          </h3>
          <p className="text-xs text-slate-500">
            Tracks VENDOR_ONBOARDING_FEE (₹500), PROPERTY_COMMISSION (Buy/Rent), and FEATURED_LISTING (₹499).
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
          {txns.length} Records
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-black uppercase tracking-wider text-slate-500">
              <th className="py-2.5 px-3">Property ID</th>
              <th className="py-2.5 px-3">Vendor</th>
              <th className="py-2.5 px-3">Category &amp; Mode</th>
              <th className="py-2.5 px-3">Amount</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {txns.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/70">
                <td className="py-2.5 px-3 font-mono text-xs font-bold text-slate-800">
                  {t.propertyId}
                </td>
                <td className="py-2.5 px-3 font-semibold text-slate-900">{t.ownerName}</td>
                <td className="py-2.5 px-3">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-bold">
                    {t.category}
                  </span>
                  <span className="ml-1.5 text-xs text-slate-500">({t.mode})</span>
                </td>
                <td className="py-2.5 px-3 font-bold text-slate-900">
                  ₹{Number(t.amount || 0).toLocaleString('en-IN')}
                </td>
                <td className="py-2.5 px-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      t.status === 'COLLECTED'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {t.status}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-right space-x-2">
                  {t.status === 'PENDING' && (
                    <button
                      type="button"
                      onClick={() => handleCollect(t.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      Mark Collected
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <FileText className="w-3 h-3" />
                    Invoice
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 3. Notifications: Live Property Alerts
export const PropertyNotificationsCard: React.FC = () => {
  const [notifs, setNotifs] = useState<PropertyNotification[]>([]);

  useEffect(() => {
    setNotifs(getPropertyNotifications());
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#C85A32]" />
          Property Marketplace Alerts &amp; Vendor Notifications
        </h3>
        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
          {notifs.length} Events
        </span>
      </div>
      {notifs.length === 0 ? (
        <p className="text-xs text-slate-500">
          No property notification events yet. New owner submissions, approvals, and site visit requests appear here.
        </p>
      ) : (
        <div className="space-y-2.5 max-h-72 overflow-y-auto">
          {notifs.slice(0, 12).map((n) => (
            <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-900">{n.title}</div>
                <div className="text-xs text-slate-600 mt-0.5">{n.message}</div>
              </div>
              <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-600 shrink-0">
                {n.audience}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 4. Reports & Analytics: Property Marketplace Analytics
export const PropertyMarketplaceAnalyticsCard: React.FC = () => {
  const properties = useMemo(() => getProperties(), []);
  const txns = useMemo(() => getPropertyCommissions(), []);

  const buyCount = properties.filter((p) => p.mode === 'BUY').length;
  const rentCount = properties.filter((p) => p.mode === 'RENT').length;
  const resCount = properties.filter((p) => p.category === 'Residential').length;
  const comCount = properties.filter((p) => p.category === 'Commercial').length;
  const totalRevenue = txns.reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  const collectedRevenue = txns
    .filter((t) => t.status === 'COLLECTED')
    .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-[#C85A32]" />
        Property Marketplace Analytics
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <div className="text-xs font-bold text-slate-500 uppercase">Buy vs Rent Split</div>
          <div className="text-lg font-black text-slate-900 mt-1">
            {buyCount} Buy • {rentCount} Rent
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
          <div className="text-xs font-bold text-slate-500 uppercase">Residential vs Commercial</div>
          <div className="text-lg font-black text-slate-900 mt-1">
            {resCount} Residential • {comCount} Commercial
          </div>
        </div>
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
          <div className="text-xs font-bold text-emerald-700 uppercase">
            Property Commission &amp; Featured Fee
          </div>
          <div className="text-lg font-black text-emerald-900 mt-1">
            ₹{collectedRevenue.toLocaleString('en-IN')} Collected / ₹{totalRevenue.toLocaleString('en-IN')} Total
          </div>
        </div>
      </div>
    </div>
  );
};

// 5. Territories: Active Property Counts by City / PIN
export const PropertyTerritoryCountsCard: React.FC = () => {
  const properties = useMemo(() => getProperties(), []);
  const grouped = useMemo(() => {
    const map = new Map<string, number>();
    properties.forEach((p) => {
      const key = `${p.city || 'Unknown'} (${p.pincode || 'N/A'})`;
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries());
  }, [properties]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
        <MapPin className="w-5 h-5 text-[#C85A32]" />
        Active Property Listings by City &amp; PIN Code
      </h3>
      <div className="flex flex-wrap gap-2.5">
        {grouped.map(([loc, count]) => (
          <div
            key={loc}
            className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800"
          >
            {loc}: <span className="text-[#C85A32]">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// 6. Complaints: Property Listing Ticket Category
export const PropertyComplaintsCard: React.FC = () => {
  const [tickets] = useState([
    {
      id: 'TKT-PROP-101',
      propertyId: 'PROP-4402',
      category: 'Property Listing • Incorrect Price',
      reporter: 'Amit Verma',
      status: 'OPEN',
    },
    {
      id: 'TKT-PROP-102',
      propertyId: 'PROP-4401',
      category: 'Property Listing • Vendor Issue',
      reporter: 'Sneha Nair',
      status: 'RESOLVED',
    },
  ]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
        <MessageSquareWarning className="w-5 h-5 text-[#C85A32]" />
        Property Listing Complaints &amp; Disputes
      </h3>
      <div className="space-y-2">
        {tickets.map((t) => (
          <div
            key={t.id}
            className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
          >
            <div>
              <span className="font-mono font-bold text-slate-900">{t.id}</span> •{' '}
              <span className="font-semibold text-slate-700">{t.category}</span> (Property:{' '}
              <span className="font-mono">{t.propertyId}</span>)
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold">
              {t.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// 7. CMS: Property Marketplace (/properties) Content Editor
export const PropertyCmsEditorCard: React.FC = () => {
  const [cms, setCms] = useState<PropertyCmsContent>(DEFAULT_PROPERTY_CMS_CONTENT);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setCms(getPropertyCmsContent());
  }, []);

  const handleSave = () => {
    savePropertyCmsContent(cms);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#C85A32]" />
          Property Marketplace (/properties) Content
        </h3>
        {saved && (
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
            Saved to /properties
          </span>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Hero Headline</label>
          <input
            type="text"
            value={cms.heroHeadline}
            onChange={(e) => setCms((p) => ({ ...p, heroHeadline: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Subheadline / Tagline</label>
          <input
            type="text"
            value={cms.subheadline}
            onChange={(e) => setCms((p) => ({ ...p, subheadline: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Bottom CTA Title</label>
          <input
            type="text"
            value={cms.bottomCtaTitle}
            onChange={(e) => setCms((p) => ({ ...p, bottomCtaTitle: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-slate-200"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Vendor Login Label</label>
            <input
              type="text"
              value={cms.ownerLoginLabel}
              onChange={(e) => setCms((p) => ({ ...p, ownerLoginLabel: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Add Property Label</label>
            <input
              type="text"
              value={cms.addPropertyLabel}
              onChange={(e) => setCms((p) => ({ ...p, addPropertyLabel: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200"
            />
          </div>
        </div>
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#C85A32] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          Save Property CMS
        </button>
      </div>
    </div>
  );
};

// 8. Reviews: Property & Vendor Reviews Moderation
export const PropertyReviewsModerationCard: React.FC = () => {
  const [reviews, setReviews] = useState([
    {
      id: 'REV-PROP-1',
      ownerName: 'Rajesh Kumar',
      customerName: 'Karan Mehta',
      rating: 5,
      comment: 'Smooth site visit and transparent owner pricing.',
      status: 'APPROVED' as 'APPROVED' | 'HIDDEN',
    },
    {
      id: 'REV-PROP-2',
      ownerName: 'Priya Sharma',
      customerName: 'Ritu Singh',
      rating: 4,
      comment: 'Great villa condition, exact match with 4 uploaded photos.',
      status: 'APPROVED' as 'APPROVED' | 'HIDDEN',
    },
  ]);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
      <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
        <Star className="w-5 h-5 text-amber-500" />
        Property &amp; Vendor Reviews
      </h3>
      <div className="space-y-2.5">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <div className="text-xs font-bold text-slate-900">
                {r.customerName} → Vendor: {r.ownerName} ({r.rating}★)
              </div>
              <div className="text-xs text-slate-600 mt-0.5">{r.comment}</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold">
                {r.status}
              </span>
              <button
                type="button"
                onClick={() =>
                  setReviews((prev) =>
                    prev.map((x) => (x.id === r.id ? { ...x, status: 'APPROVED' } : x))
                  )
                }
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() =>
                  setReviews((prev) =>
                    prev.map((x) => (x.id === r.id ? { ...x, status: 'HIDDEN' } : x))
                  )
                }
                className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1"
              >
                <EyeOff className="w-3 h-3" />
                Hide
              </button>
              <button
                type="button"
                onClick={() => setReviews((prev) => prev.filter((x) => x.id !== r.id))}
                className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 text-xs font-bold inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
