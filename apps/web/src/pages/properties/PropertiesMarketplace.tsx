import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MapPin,
  Search,
  Home,
  Building2,
  BedDouble,
  Bath,
  Car,
  ChevronLeft,
  ChevronRight,
  X,
  Phone,
  CheckCircle2,
  Plus,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { Header } from '../../components/common/Header.js';
import { Footer } from '../../components/common/Footer.js';
import {
  getProperties,
  PropertyListing,
  ListingMode,
  PropertyCategory,
  formatPropertyPrice,
  savePropertyEnquiry,
} from '../../data/propertyStore.js';
import { useToast } from '../../context/ToastContext.js';

const SUB_TYPES: Record<PropertyCategory, string[]> = {
  Residential: ['All', 'Villa / House', 'Flat / Apartment', 'Duplex', 'Residential Plot'],
  Commercial: ['All', 'Shop / Showroom', 'Office Space', 'Warehouse / Godown', 'Commercial Land'],
};

export const PropertiesMarketplace: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { success, error } = useToast();

  const initialMode = searchParams.get('mode') === 'RENT' ? 'RENT' : 'BUY';
  const [mode, setMode] = useState<ListingMode>(initialMode);
  const [category, setCategory] = useState<PropertyCategory>('Residential');
  const [subType, setSubType] = useState<string>('All');
  const [cityQuery, setCityQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [maxBudget, setMaxBudget] = useState('');

  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [cardSlideIdx, setCardSlideIdx] = useState<Record<string, number>>({});
  const [detailProp, setDetailProp] = useState<PropertyListing | null>(null);
  const [detailSlideIdx, setDetailSlideIdx] = useState(0);

  const [enquiryName, setEnquiryName] = useState('');
  const [enquiryPhone, setEnquiryPhone] = useState('');
  const [enquiryMsg, setEnquiryMsg] = useState('I am interested in scheduling a site visit for this property.');

  useEffect(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'RENT' || paramMode === 'BUY') {
      setMode(paramMode);
    }
  }, [searchParams]);

  const loadProps = () => {
    setProperties(getProperties().filter((p) => p.status === 'ACTIVE'));
  };

  useEffect(() => {
    loadProps();
    window.addEventListener('PROPERTIES_UPDATED', loadProps);
    window.addEventListener('storage', loadProps);
    return () => {
      window.removeEventListener('PROPERTIES_UPDATED', loadProps);
      window.removeEventListener('storage', loadProps);
    };
  }, []);

  const handleModeChange = (nextMode: ListingMode) => {
    setMode(nextMode);
    setSearchParams({ mode: nextMode });
  };

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (p.mode !== mode) return false;
      if (p.category !== category) return false;
      if (subType !== 'All' && p.subType !== subType) return false;
      if (typeFilter !== 'All' && p.subType !== typeFilter) return false;
      if (cityQuery.trim()) {
        const q = cityQuery.trim().toLowerCase();
        const hay = `${p.city} ${p.locality} ${p.pinCode} ${p.state} ${p.title}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (maxBudget) {
        const maxVal = Number(maxBudget);
        if (maxVal > 0 && p.price > maxVal) return false;
      }
      return true;
    });
  }, [properties, mode, category, subType, typeFilter, cityQuery, maxBudget]);

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailProp) return;
    if (!enquiryName.trim() || !enquiryPhone.trim()) {
      error('Please enter your name and mobile number.');
      return;
    }
    savePropertyEnquiry({
      id: `enq-${Date.now()}`,
      propertyId: detailProp.id,
      propertyTitle: detailProp.title,
      ownerId: detailProp.ownerId,
      customerName: enquiryName.trim(),
      customerPhone: enquiryPhone.trim(),
      message: enquiryMsg.trim(),
      createdAt: new Date().toISOString(),
    });
    success('Site visit & callback request sent to Property Owner!');
    setEnquiryName('');
    setEnquiryPhone('');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-slate-800 flex flex-col font-sans">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#F5EFE6] to-[#FAF7F2] border-b border-amber-200/50 py-10 px-4">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C85A32]/10 text-[#C85A32] text-xs font-bold border border-[#C85A32]/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>BUILDGHAR VERIFIED PROPERTIES</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-[#1E293B] tracking-tight">
                Find Your Dream Property to Buy or Rent
              </h1>
              <p className="text-sm text-slate-600 max-w-2xl">
                Explore verified residential villas, apartments, and commercial spaces directly from owners with zero hidden brokerage.
              </p>
            </div>

            {/* Buy / Rent Pill Toggle */}
            <div className="inline-flex p-1.5 bg-white rounded-2xl border border-slate-200 shadow-xs self-start">
              <button
                type="button"
                onClick={() => handleModeChange('BUY')}
                className={`px-6 py-2 rounded-xl text-xs font-black transition ${
                  mode === 'BUY' ? 'bg-[#C85A32] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Buy
              </button>
              <button
                type="button"
                onClick={() => handleModeChange('RENT')}
                className={`px-6 py-2 rounded-xl text-xs font-black transition ${
                  mode === 'RENT' ? 'bg-[#C85A32] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Rent
              </button>
            </div>
          </div>

          {/* Floating White Search Bar */}
          <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-md grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200/80">
              <MapPin className="w-4 h-4 text-[#C85A32] shrink-0" />
              <input
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder="City, Locality or PIN Code..."
                className="w-full bg-transparent text-xs font-medium focus:outline-none"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-700 focus:outline-none"
            >
              <option value="All">All Property Types</option>
              {SUB_TYPES[category]
                .filter((t) => t !== 'All')
                .map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
            </select>

            <select
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="px-3 py-2.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs font-semibold text-slate-700 focus:outline-none"
            >
              <option value="">Any Budget (₹)</option>
              {mode === 'BUY' ? (
                <>
                  <option value="5000000">Up to ₹50 Lakh</option>
                  <option value="10000000">Up to ₹1 Cr</option>
                  <option value="20000000">Up to ₹2 Cr</option>
                </>
              ) : (
                <>
                  <option value="30000">Up to ₹30,000/mo</option>
                  <option value="60000">Up to ₹60,000/mo</option>
                  <option value="150000">Up to ₹1.50 Lakh/mo</option>
                </>
              )}
            </select>

            <button
              type="button"
              className="py-2.5 px-5 bg-[#C85A32] hover:bg-[#b04d29] text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 transition shadow-sm"
            >
              <Search className="w-4 h-4" />
              <span>Search Properties</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Category Tabs + Sub-Type Chips */}
        <div className="space-y-4">
          <div className="flex items-center gap-6 border-b border-slate-200">
            {(['Residential', 'Commercial'] as PropertyCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setSubType('All');
                  setTypeFilter('All');
                }}
                className={`pb-3 text-sm font-black flex items-center gap-2 border-b-2 transition ${
                  category === cat
                    ? 'border-[#C85A32] text-[#C85A32]'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {cat === 'Residential' ? <Home className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                <span>{cat}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SUB_TYPES[category].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setSubType(chip)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
                  subType === chip
                    ? 'bg-[#1E293B] text-white border-[#1E293B]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Property Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
            <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-base font-black text-slate-800">No {mode} properties match your filters</h3>
            <p className="text-xs text-slate-500">Try clearing the city or budget filter, or switch between Buy &amp; Rent.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((prop) => {
              const imgs = prop.images?.length
                ? prop.images.slice(0, 4)
                : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80'];
              const activeIdx = Math.min(cardSlideIdx[prop.id] || 0, imgs.length - 1);

              return (
                <div
                  key={prop.id}
                  className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-xl transition overflow-hidden flex flex-col justify-between group"
                >
                  {/* 4-Photo Sliding Carousel */}
                  <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                    <img
                      src={imgs[activeIdx]}
                      alt={prop.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase text-white ${
                          prop.mode === 'BUY' ? 'bg-[#C85A32]' : 'bg-teal-600'
                        }`}
                      >
                        {prop.mode}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-white/90 text-slate-800 backdrop-blur-xs">
                        {prop.category} • {prop.subType}
                      </span>
                    </div>

                    {imgs.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setCardSlideIdx((prev) => ({
                              ...prev,
                              [prop.id]: (activeIdx - 1 + imgs.length) % imgs.length,
                            }))
                          }
                          className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCardSlideIdx((prev) => ({
                              ...prev,
                              [prop.id]: (activeIdx + 1) % imgs.length,
                            }))
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-black/45 px-2.5 py-1 rounded-full">
                          {imgs.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setCardSlideIdx((prev) => ({ ...prev, [prop.id]: idx }))}
                              className={`w-2 h-2 rounded-full transition ${
                                idx === activeIdx ? 'bg-white scale-110' : 'bg-white/45'
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-black text-[#1E293B] leading-snug line-clamp-2">{prop.title}</h3>
                        <div className="text-right shrink-0">
                          <div className="text-lg font-black text-[#C85A32] font-mono">
                            {formatPropertyPrice(prop.price, prop.mode)}
                          </div>
                          <div className="text-[10px] text-slate-400 font-semibold">{prop.areaSqFt} sq.ft</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-[#C85A32] shrink-0" />
                        <span className="truncate">
                          {prop.locality}, {prop.city}, {prop.state} ({prop.pinCode})
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-600 font-semibold">
                        {prop.bhk && (
                          <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            <BedDouble className="w-3.5 h-3.5 text-slate-400" /> {prop.bhk}
                          </span>
                        )}
                        {prop.bathrooms && (
                          <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            <Bath className="w-3.5 h-3.5 text-slate-400" /> {prop.bathrooms}
                          </span>
                        )}
                        {prop.parking && (
                          <span className="inline-flex items-center gap-1 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            <Car className="w-3.5 h-3.5 text-slate-400" /> {prop.parking}
                          </span>
                        )}
                        {prop.furnishing && (
                          <span className="bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                            {prop.furnishing}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setDetailProp(prop);
                          setDetailSlideIdx(0);
                        }}
                        className="py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-800 transition"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDetailProp(prop);
                          setDetailSlideIdx(0);
                        }}
                        className="py-2.5 rounded-xl bg-[#1E293B] hover:bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Contact</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Dark Bottom Banner CTA */}
        <div className="bg-[#1E293B] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1.5 text-center md:text-left">
            <h3 className="text-xl font-black">Are you a Property Owner?</h3>
            <p className="text-xs text-slate-300 max-w-xl">
              List your residential or commercial property for Sale or Rent on BuildGhar and connect directly with verified buyers and tenants.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/property-owner/login"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 border border-white/20 transition"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Owner Login</span>
            </Link>
            <Link
              to="/property-owner/add-property"
              className="px-5 py-2.5 rounded-xl bg-[#C85A32] hover:bg-[#b04d29] text-white text-xs font-black flex items-center gap-1.5 shadow-md transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Property</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Property Detail Modal */}
      {detailProp && (
        <div className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl my-8">
            <div className="flex items-center justify-between px-6 py-4 bg-[#1E293B] text-white">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  {detailProp.mode} • {detailProp.category} • {detailProp.subType}
                </span>
                <h3 className="text-base font-black truncate">{detailProp.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailProp(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 max-h-[80vh] overflow-y-auto">
              <div className="md:col-span-7 space-y-4">
                {(() => {
                  const imgs = detailProp.images?.length
                    ? detailProp.images.slice(0, 4)
                    : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80'];
                  const idx = Math.min(detailSlideIdx, imgs.length - 1);
                  return (
                    <div className="space-y-2">
                      <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-100">
                        <img src={imgs[idx]} alt={detailProp.title} className="w-full h-full object-cover" />
                      </div>
                      {imgs.length > 1 && (
                        <div className="grid grid-cols-4 gap-2">
                          {imgs.map((u, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => setDetailSlideIdx(i)}
                              className={`aspect-[16/10] rounded-xl overflow-hidden border-2 ${
                                i === idx ? 'border-[#C85A32]' : 'border-transparent opacity-70'
                              }`}
                            >
                              <img src={u} alt="" className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase text-slate-400">Property Overview</h4>
                  <p className="text-xs text-slate-700 leading-relaxed">{detailProp.description}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">Price</span>
                    <strong className="text-[#C85A32]">{formatPropertyPrice(detailProp.price, detailProp.mode)}</strong>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">Area</span>
                    <strong>{detailProp.areaSqFt} sq.ft</strong>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">Furnishing</span>
                    <strong>{detailProp.furnishing || '—'}</strong>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">Floor</span>
                    <strong>{detailProp.floorNo || '—'}</strong>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">Facing</span>
                    <strong>{detailProp.facing || '—'}</strong>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] text-slate-400 block">Possession</span>
                    <strong>{detailProp.possession || '—'}</strong>
                  </div>
                </div>

                {detailProp.amenities?.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-black uppercase text-slate-400">Amenities</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {detailProp.amenities.map((a, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg text-[11px] font-semibold border border-emerald-200"
                        >
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Contact Owner / Request Site Visit */}
              <div className="md:col-span-5">
                <form onSubmit={handleEnquirySubmit} className="bg-[#FAF7F2] p-5 rounded-2xl border border-slate-200 space-y-3">
                  <h4 className="text-sm font-black text-[#1E293B]">Contact Owner / Request Site Visit</h4>
                  <p className="text-[11px] text-slate-500">
                    Listed by <strong>{detailProp.ownerName}</strong> ({detailProp.ownerPhone})
                  </p>
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name *"
                    value={enquiryName}
                    onChange={(e) => setEnquiryName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Your Mobile Number *"
                    value={enquiryPhone}
                    onChange={(e) => setEnquiryPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                  <textarea
                    rows={3}
                    value={enquiryMsg}
                    onChange={(e) => setEnquiryMsg(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#C85A32] hover:bg-[#b04d29] text-white text-xs font-black shadow-sm transition"
                  >
                    Send Site Visit Request
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};
