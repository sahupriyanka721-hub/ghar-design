import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Building2,
  Plus,
  Trash2,
  CheckCircle2,
  LogOut,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { Header } from '../../components/common/Header.js';
import {
  getProperties,
  saveProperty,
  updatePropertyStatus,
  deleteProperty,
  getPropertyEnquiries,
  getPropertyOwnerSession,
  setPropertyOwnerSession,
  PropertyListing,
  ListingMode,
  PropertyCategory,
  formatPropertyPrice,
} from '../../data/propertyStore.js';
import { useToast } from '../../context/ToastContext.js';

const SUB_TYPES: Record<PropertyCategory, string[]> = {
  Residential: ['Villa / House', 'Flat / Apartment', 'Duplex', 'Residential Plot'],
  Commercial: ['Shop / Showroom', 'Office Space', 'Warehouse / Godown', 'Commercial Land'],
};

const AMENITIES_OPTIONS = [
  '24x7 Security',
  'Power Backup',
  'Covered Parking',
  'Lift',
  'Modular Kitchen',
  'Gymnasium',
  'Swimming Pool',
  'Clubhouse',
  'CCTV',
  'Water Supply',
];

export const PropertyOwnerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { success, error } = useToast();

  const isAddMode = location.pathname.includes('add-property');
  const [owner, setOwner] = useState(() => getPropertyOwnerSession());
  const [listings, setListings] = useState<PropertyListing[]>([]);
  const [enquiriesCount, setEnquiriesCount] = useState(0);

  // Add Property Form State
  const [mode, setMode] = useState<ListingMode>('BUY');
  const [category, setCategory] = useState<PropertyCategory>('Residential');
  const [subType, setSubType] = useState('Villa / House');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [securityDeposit, setSecurityDeposit] = useState('');
  const [areaSqFt, setAreaSqFt] = useState('');
  const [bhk, setBhk] = useState('3 BHK');
  const [bathrooms, setBathrooms] = useState('3 Baths');
  const [furnishing, setFurnishing] = useState('Semi-Furnished');
  const [floorNo, setFloorNo] = useState('Ground Floor');
  const [facing, setFacing] = useState('East');
  const [parking, setParking] = useState('1 Covered');
  const [possession, setPossession] = useState('Ready to Move');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [locality, setLocality] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [landmark, setLandmark] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [amenities, setAmenities] = useState<string[]>(['24x7 Security', 'Power Backup']);

  const loadData = () => {
    const sess = getPropertyOwnerSession();
    setOwner(sess);
    const all = getProperties();
    const mine = sess ? all.filter((p) => p.ownerId === sess.id) : [];
    setListings(mine);
    setEnquiriesCount(sess ? getPropertyEnquiries(sess.id).length : 0);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('PROPERTIES_UPDATED', loadData);
    return () => window.removeEventListener('PROPERTIES_UPDATED', loadData);
  }, []);

  const handleImageUpload = (files: FileList | null) => {
    if (!files || !files.length) return;
    const remaining = 4 - images.length;
    const toRead = Array.from(files).slice(0, Math.max(0, remaining));
    Promise.all(
      toRead.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
          })
      )
    ).then((urls) => {
      const valid = urls.filter(Boolean);
      if (valid.length) setImages((prev) => [...prev, ...valid].slice(0, 4));
    });
  };

  const handlePublishProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !price || !areaSqFt || !city.trim()) {
      error('Please fill Title, Price, Area (sq.ft), and City.');
      return;
    }
    const activeOwner = owner || {
      id: 'owner-guest',
      name: 'Verified Property Owner',
      phone: '+91 9876543210',
      email: 'owner@buildghar.in',
      role: 'PROPERTY_OWNER' as const,
    };

    const newProp: PropertyListing = {
      id: `prop-${Date.now()}`,
      mode,
      category,
      subType,
      title: title.trim(),
      description: description.trim() || `${subType} in ${locality || city}`,
      price: Number(price),
      securityDeposit: mode === 'RENT' && securityDeposit ? Number(securityDeposit) : undefined,
      areaSqFt: Number(areaSqFt),
      bhk: category === 'Residential' ? bhk : undefined,
      bathrooms,
      furnishing,
      floorNo,
      facing,
      parking,
      possession,
      state: state.trim() || 'India',
      city: city.trim(),
      locality: locality.trim() || city.trim(),
      pinCode: pinCode.trim() || '000000',
      landmark: landmark.trim(),
      images: images.length
        ? images
        : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80'],
      amenities,
      ownerId: activeOwner.id,
      ownerName: activeOwner.name,
      ownerPhone: activeOwner.phone,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    saveProperty(newProp);
    success('Property published live to BuildGhar Marketplace!');
    navigate('/property-owner/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex flex-col font-sans">
      <Header />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#C85A32]">
              Property Owner Portal
            </div>
            <h1 className="text-xl font-black text-[#1E293B]">
              {isAddMode ? 'Add New Property Listing' : `Welcome, ${owner?.name || 'Property Owner'}`}
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            {isAddMode ? (
              <Link
                to="/property-owner/dashboard"
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
              </Link>
            ) : (
              <Link
                to="/property-owner/add-property"
                className="px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#b04d29] text-white text-xs font-black flex items-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" /> Add Property
              </Link>
            )}
            <Link
              to="/properties"
              className="px-4 py-2 rounded-xl bg-[#1E293B] text-white text-xs font-bold"
            >
              View Marketplace
            </Link>
            {owner && (
              <button
                type="button"
                onClick={() => {
                  setPropertyOwnerSession(null);
                  navigate('/property-owner/login');
                }}
                className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-rose-600"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {isAddMode ? (
          <form onSubmit={handlePublishProperty} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6 text-xs">
            {/* Mode & Category */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Listing Mode *</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['BUY', 'RENT'] as ListingMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={`py-2.5 rounded-xl font-black border transition ${
                        mode === m ? 'bg-[#C85A32] text-white border-[#C85A32]' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {m === 'BUY' ? 'Sell (Buy)' : 'Rent / Lease'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Property Category *</label>
                <select
                  value={category}
                  onChange={(e) => {
                    const cat = e.target.value as PropertyCategory;
                    setCategory(cat);
                    setSubType(SUB_TYPES[cat][0]);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold"
                >
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Property Sub-Type *</label>
                <select
                  value={subType}
                  onChange={(e) => setSubType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 font-bold"
                >
                  {SUB_TYPES[category].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Title & Description */}
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Property Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. 3 BHK Luxury Corner Villa in Vijay Nagar"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Highlight key architectural & location features..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            {/* Price & Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {mode === 'RENT' ? 'Monthly Rent (₹) *' : 'Selling Price (₹) *'}
                </label>
                <input
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 8500000"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>
              {mode === 'RENT' && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Security Deposit (₹)</label>
                  <input
                    type="number"
                    value={securityDeposit}
                    onChange={(e) => setSecurityDeposit(e.target.value)}
                    placeholder="e.g. 90000"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              )}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Area (sq.ft) *</label>
                <input
                  type="number"
                  required
                  value={areaSqFt}
                  onChange={(e) => setAreaSqFt(e.target.value)}
                  placeholder="e.g. 2400"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200"
                />
              </div>
              {category === 'Residential' && (
                <div>
                  <label className="font-bold text-slate-700 block mb-1">BHK</label>
                  <select value={bhk} onChange={(e) => setBhk(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200">
                    {['1 BHK', '2 BHK', '3 BHK', '4 BHK', '5+ BHK'].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Furnishing</label>
                <select value={furnishing} onChange={(e) => setFurnishing(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200">
                  {['Unfurnished', 'Semi-Furnished', 'Fully Furnished', 'Bare Shell'].map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Floor No.</label>
                <input type="text" value={floorNo} onChange={(e) => setFloorNo(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Facing</label>
                <input type="text" value={facing} onChange={(e) => setFacing(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Parking</label>
                <input type="text" value={parking} onChange={(e) => setParking(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Possession</label>
                <input type="text" value={possession} onChange={(e) => setPossession(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-200" />
              </div>
            </div>

            {/* Location */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <input type="text" placeholder="State *" value={state} onChange={(e) => setState(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200" />
              <input type="text" required placeholder="City *" value={city} onChange={(e) => setCity(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200" />
              <input type="text" placeholder="Locality *" value={locality} onChange={(e) => setLocality(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200" />
              <input type="text" placeholder="PIN Code" value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200" />
              <input type="text" placeholder="Landmark" value={landmark} onChange={(e) => setLandmark(e.target.value)} className="px-3 py-2.5 rounded-xl border border-slate-200" />
            </div>

            {/* 4 Photo Upload Slots + Live Slider Preview */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700">Property Photos (Up to 4 — Slider Ready)</label>
                <span className="text-[11px] text-slate-500">{images.length}/4 uploaded</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((slot) => (
                  <div key={slot} className="relative aspect-[16/10] rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center">
                    {images[slot] ? (
                      <>
                        <img src={images[slot]} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setImages((prev) => prev.filter((_, i) => i !== slot))}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 text-white font-bold text-xs"
                        >
                          ×
                        </button>
                      </>
                    ) : (
                      <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer text-slate-500 hover:bg-slate-100">
                        <span className="text-lg font-bold text-[#C85A32]">+</span>
                        <span className="text-[10px] font-bold">Photo {slot + 1}</span>
                        <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleImageUpload(e.target.files)} />
                      </label>
                    )}
                  </div>
                ))}
              </div>
              {images.length > 0 && (
                <div className="relative aspect-[16/9] max-w-md rounded-2xl overflow-hidden border border-slate-200">
                  <img src={images[Math.min(previewIdx, images.length - 1)]} alt="" className="w-full h-full object-cover" />
                  {images.length > 1 && (
                    <>
                      <button type="button" onClick={() => setPreviewIdx((p) => (p - 1 + images.length) % images.length)} className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center">
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => setPreviewIdx((p) => (p + 1) % images.length)} className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Amenities */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="font-bold text-slate-700 block">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {AMENITIES_OPTIONS.map((am) => {
                  const checked = amenities.includes(am);
                  return (
                    <button
                      key={am}
                      type="button"
                      onClick={() =>
                        setAmenities((prev) => (checked ? prev.filter((x) => x !== am) : [...prev, am]))
                      }
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition ${
                        checked ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {checked ? '✓ ' : '+ '}
                      {am}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Link to="/property-owner/dashboard" className="px-5 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600">
                Cancel
              </Link>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#C85A32] hover:bg-[#b04d29] text-white font-black shadow-md">
                Publish Property Live
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-slate-400">Total Listings</span>
                <div className="text-2xl font-black text-[#1E293B] mt-1">{listings.length}</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-emerald-600">Active</span>
                <div className="text-2xl font-black text-emerald-700 mt-1">
                  {listings.filter((l) => l.status === 'ACTIVE').length}
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-amber-600">Sold / Rented</span>
                <div className="text-2xl font-black text-amber-700 mt-1">
                  {listings.filter((l) => l.status === 'SOLD' || l.status === 'RENTED').length}
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-bold uppercase text-blue-600">Enquiries</span>
                <div className="text-2xl font-black text-blue-700 mt-1">{enquiriesCount}</div>
              </div>
            </div>

            {/* Listings Table */}
            <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-black text-[#1E293B]">My Property Listings</h2>
              </div>
              {listings.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Building2 className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-600">No properties listed yet.</p>
                  <Link to="/property-owner/add-property" className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A32] hover:underline">
                    <Plus className="w-3.5 h-3.5" /> Add your first property
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                      <tr>
                        <th className="p-3.5">Property</th>
                        <th className="p-3.5">Mode &amp; Type</th>
                        <th className="p-3.5">Price</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {listings.map((l) => (
                        <tr key={l.id}>
                          <td className="p-3.5">
                            <div className="font-bold text-[#1E293B]">{l.title}</div>
                            <div className="text-[11px] text-slate-400 flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {l.locality}, {l.city}
                            </div>
                          </td>
                          <td className="p-3.5">
                            <span className="font-bold">{l.mode}</span> • {l.subType}
                          </td>
                          <td className="p-3.5 font-mono font-bold text-[#C85A32]">
                            {formatPropertyPrice(l.price, l.mode)}
                          </td>
                          <td className="p-3.5">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold text-[10px]">
                              {l.status}
                            </span>
                          </td>
                          <td className="p-3.5 text-right space-x-2">
                            {l.status === 'ACTIVE' && (
                              <button
                                type="button"
                                onClick={() => updatePropertyStatus(l.id, l.mode === 'BUY' ? 'SOLD' : 'RENTED')}
                                className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-bold text-[11px]"
                              >
                                <CheckCircle2 className="w-3 h-3 inline mr-1" />
                                Mark {l.mode === 'BUY' ? 'Sold' : 'Rented'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => deleteProperty(l.id)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
