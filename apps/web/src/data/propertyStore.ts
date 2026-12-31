import { appendAuditTrailEntry } from './auditTrailStore.js';

export type ListingMode = 'BUY' | 'RENT';
export type PropertyCategory = 'Residential' | 'Commercial';

export interface PropertyListing {
  id: string;
  mode: ListingMode;
  category: PropertyCategory;
  subType: string;
  title: string;
  description: string;
  price: number; // In INR (total for BUY, monthly rent for RENT)
  securityDeposit?: number;
  areaSqFt: number;
  bhk?: string;
  bathrooms?: string;
  furnishing?: string;
  floorNo?: string;
  facing?: string;
  parking?: string;
  possession?: string;
  state: string;
  city: string;
  locality: string;
  pinCode: string;
  landmark?: string;
  images: string[];
  amenities: string[];
  ownerId: string;
  ownerName: string;
  ownerPhone: string;
  status: 'ACTIVE' | 'PENDING' | 'SOLD' | 'RENTED';
  createdAt: string;
}

export interface PropertyEnquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  ownerId: string;
  customerName: string;
  customerPhone: string;
  message: string;
  createdAt: string;
}

const PROPERTIES_KEY = 'gd_properties_v1';
const ENQUIRIES_KEY = 'gd_property_enquiries_v1';
const OWNER_SESSION_KEY = 'gd_property_owner_session_v1';

const SEED_PROPERTIES: PropertyListing[] = [
  {
    id: 'prop-101',
    mode: 'BUY',
    category: 'Residential',
    subType: 'Villa / House',
    title: '4 BHK Luxury Contemporary Villa with Private Lawn',
    description: 'Spacious architectural villa with Italian marble flooring, modular kitchen, home theatre, and landscaped garden.',
    price: 12500000,
    areaSqFt: 3200,
    bhk: '4 BHK',
    bathrooms: '4 Baths',
    furnishing: 'Semi-Furnished',
    floorNo: 'G+1',
    facing: 'East',
    parking: '2 Covered',
    possession: 'Ready to Move',
    state: 'Madhya Pradesh',
    city: 'Indore',
    locality: 'Vijay Nagar',
    pinCode: '452010',
    landmark: 'Near C21 Mall',
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=900&q=80',
    ],
    amenities: ['24x7 Security', 'Power Backup', 'Modular Kitchen', 'Private Garden', 'Covered Parking'],
    ownerId: 'owner-seed-1',
    ownerName: 'BuildGhar Verified Estates',
    ownerPhone: '+91 9826012345',
    status: 'ACTIVE',
    createdAt: '2026-12-20T10:00:00.000Z',
  },
  {
    id: 'prop-102',
    mode: 'RENT',
    category: 'Residential',
    subType: 'Flat / Apartment',
    title: '3 BHK Sky-View Apartment in Gated Township',
    description: 'Fully furnished modern apartment with clubhouse access, gym, swimming pool, and 24/7 power backup.',
    price: 45000,
    securityDeposit: 90000,
    areaSqFt: 1850,
    bhk: '3 BHK',
    bathrooms: '3 Baths',
    furnishing: 'Fully Furnished',
    floorNo: '8th of 14',
    facing: 'North-East',
    parking: '1 Covered',
    possession: 'Immediate',
    state: 'Karnataka',
    city: 'Bengaluru',
    locality: 'Whitefield',
    pinCode: '560066',
    landmark: 'Near ITPL Main Road',
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80',
    ],
    amenities: ['Lift', 'Gymnasium', 'Swimming Pool', 'Clubhouse', '24x7 Security'],
    ownerId: 'owner-seed-1',
    ownerName: 'BuildGhar Verified Estates',
    ownerPhone: '+91 9826012345',
    status: 'ACTIVE',
    createdAt: '2026-12-22T10:00:00.000Z',
  },
  {
    id: 'prop-103',
    mode: 'BUY',
    category: 'Commercial',
    subType: 'Office Space',
    title: 'Grade-A IT & Corporate Office Floor',
    description: 'Plug-and-play commercial office space with 40 workstations, 2 conference rooms, and reception.',
    price: 8500000,
    areaSqFt: 2400,
    furnishing: 'Fully Furnished',
    floorNo: '5th Floor',
    facing: 'Main Road',
    parking: '4 Reserved',
    possession: 'Ready to Move',
    state: 'Delhi NCR',
    city: 'Gurugram',
    locality: 'Cyber City Phase 2',
    pinCode: '122002',
    landmark: 'Near Rapid Metro',
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80',
    ],
    amenities: ['Central AC', 'High-Speed Lift', 'Power Backup', 'Conference Room', 'CCTV'],
    ownerId: 'owner-seed-1',
    ownerName: 'BuildGhar Commercial Desk',
    ownerPhone: '+91 9826012345',
    status: 'ACTIVE',
    createdAt: '2026-12-24T10:00:00.000Z',
  },
  {
    id: 'prop-104',
    mode: 'RENT',
    category: 'Commercial',
    subType: 'Shop / Showroom',
    title: 'Main Road Corner Retail Showroom',
    description: 'High-visibility ground floor glass-facade showroom ideal for electronics, furniture, or flagship retail.',
    price: 120000,
    securityDeposit: 360000,
    areaSqFt: 1600,
    furnishing: 'Bare Shell',
    floorNo: 'Ground Floor',
    facing: 'Main Road',
    parking: 'Open Visitor Parking',
    possession: 'Immediate',
    state: 'Maharashtra',
    city: 'Pune',
    locality: 'Baner High Street',
    pinCode: '411045',
    landmark: 'Opposite Balewadi High Street',
    images: [
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=900&q=80',
    ],
    amenities: ['Glass Facade', '3-Phase Power', 'Washroom', 'Visitor Parking'],
    ownerId: 'owner-seed-1',
    ownerName: 'BuildGhar Commercial Desk',
    ownerPhone: '+91 9826012345',
    status: 'ACTIVE',
    createdAt: '2026-12-26T10:00:00.000Z',
  },
];

export const getProperties = (): PropertyListing[] => {
  try {
    const raw = localStorage.getItem(PROPERTIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
    localStorage.setItem(PROPERTIES_KEY, JSON.stringify(SEED_PROPERTIES));
    return SEED_PROPERTIES;
  } catch {
    return SEED_PROPERTIES;
  }
};

export const saveProperty = (prop: PropertyListing): PropertyListing[] => {
  const current = getProperties();
  const idx = current.findIndex((p) => p.id === prop.id);
  const updated = idx >= 0 ? current.map((p, i) => (i === idx ? prop : p)) : [prop, ...current];
  try {
    localStorage.setItem(PROPERTIES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
    if (idx < 0) {
      appendAuditTrailEntry({
        category: 'CUSTOMER_ACTIVITY',
        actorName: prop.ownerName || 'Property Vendor',
        actorRole: 'PROPERTY_OWNER',
        actorEmail: prop.ownerEmail,
        actionCode: 'SUBMIT_PROPERTY_LISTING',
        targetEntity: 'PROPERTY_LISTING',
        targetId: prop.id,
        newState: prop.status,
        ipAddress: '103.21.244.18',
        deviceOrChannel: 'Property Vendor Portal',
        status: 'SUCCESS',
        details: `Submitted ${prop.mode} listing "${prop.title}" in ${prop.city}.`,
      });
      pushPropertyNotification({
        audience: 'ADMIN',
        title: 'New Property Listing Submitted',
        message: `${prop.ownerName} submitted "${prop.title}" (${prop.mode}) in ${prop.city} for approval.`,
        propertyId: prop.id,
      });
    }
  } catch {}
  return updated;
};

export const updatePropertyStatus = (id: string, status: PropertyListing['status']): PropertyListing[] => {
  const current = getProperties();
  const updated = current.map((p) => (p.id === id ? { ...p, status } : p));
  try {
    localStorage.setItem(PROPERTIES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
    if (idx < 0) {
      appendAuditTrailEntry({
        category: 'CUSTOMER_ACTIVITY',
        actorName: prop.ownerName || 'Property Vendor',
        actorRole: 'PROPERTY_OWNER',
        actorEmail: prop.ownerEmail,
        actionCode: 'SUBMIT_PROPERTY_LISTING',
        targetEntity: 'PROPERTY_LISTING',
        targetId: prop.id,
        newState: prop.status,
        ipAddress: '103.21.244.18',
        deviceOrChannel: 'Property Vendor Portal',
        status: 'SUCCESS',
        details: `Submitted ${prop.mode} listing "${prop.title}" in ${prop.city}.`,
      });
      pushPropertyNotification({
        audience: 'ADMIN',
        title: 'New Property Listing Submitted',
        message: `${prop.ownerName} submitted "${prop.title}" (${prop.mode}) in ${prop.city} for approval.`,
        propertyId: prop.id,
      });
    }
  } catch {}
  return updated;
};

export const deleteProperty = (id: string): PropertyListing[] => {
  const current = getProperties();
  const updated = current.filter((p) => p.id !== id);
  try {
    localStorage.setItem(PROPERTIES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
  } catch {}
  return updated;
};

export const getPropertyEnquiries = (ownerId?: string): PropertyEnquiry[] => {
  try {
    const raw = localStorage.getItem(ENQUIRIES_KEY);
    const list: PropertyEnquiry[] = raw ? JSON.parse(raw) : [];
    if (!ownerId) return list;
    return list.filter((e) => e.ownerId === ownerId);
  } catch {
    return [];
  }
};

export const savePropertyEnquiry = (enq: PropertyEnquiry): void => {
  const list = getPropertyEnquiries();
  const updated = [enq, ...list];
  try {
    localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
    appendAuditTrailEntry({
      category: 'CUSTOMER_ACTIVITY',
      actorName: enq.customerName || 'Customer',
      actorRole: 'CUSTOMER',
      actionCode: 'PROPERTY_SITE_VISIT_REQUEST',
      targetEntity: 'PROPERTY_ENQUIRY',
      targetId: enq.propertyId,
      newState: 'REQUESTED',
      ipAddress: '103.21.244.18',
      deviceOrChannel: 'Property Marketplace',
      status: 'SUCCESS',
      details: `${enq.customerName} (${enq.customerPhone}) requested a site visit for ${enq.propertyTitle}.`,
    });
    pushPropertyNotification({
      audience: 'BOTH',
      title: 'New Property Site Visit Request',
      message: `${enq.customerName} (${enq.customerPhone}) requested a site visit for "${enq.propertyTitle}".`,
      propertyId: enq.propertyId,
    });
  } catch {}
};

export interface PropertyOwnerSession {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: 'PROPERTY_OWNER';
}

export const getPropertyOwnerSession = (): PropertyOwnerSession | null => {
  try {
    const raw = localStorage.getItem(OWNER_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setPropertyOwnerSession = (session: PropertyOwnerSession | null): void => {
  try {
    if (session) localStorage.setItem(OWNER_SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(OWNER_SESSION_KEY);
  } catch {}
};

export const formatPropertyPrice = (price: number, mode: ListingMode): string => {
  const suffix = mode === 'RENT' ? '/mo' : '';
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2).replace(/\.00$/, '')} Cr${suffix}`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2).replace(/\.00$/, '')} Lakh${suffix}`;
  return `₹${Number(price || 0).toLocaleString('en-IN')}${suffix}`;
};

// --- Property Commission Rules ---
export interface PropertyCommissionRules {
  vendorOnboardingFee: number;
  buyCommissionPercent: number;
  rentCommissionMonths: number;
  featuredListingFee: number;
}

const PROPERTY_COMMISSION_RULES_KEY = 'buildghar_property_commission_rules_v1';

export const DEFAULT_PROPERTY_COMMISSION_RULES: PropertyCommissionRules = {
  vendorOnboardingFee: 500,
  buyCommissionPercent: 1,
  rentCommissionMonths: 0.5,
  featuredListingFee: 499,
};

export const getPropertyCommissionRules = (): PropertyCommissionRules => {
  try {
    const raw = localStorage.getItem(PROPERTY_COMMISSION_RULES_KEY);
    if (!raw) return DEFAULT_PROPERTY_COMMISSION_RULES;
    return { ...DEFAULT_PROPERTY_COMMISSION_RULES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROPERTY_COMMISSION_RULES;
  }
};

export const savePropertyCommissionRules = (
  rules: PropertyCommissionRules
): PropertyCommissionRules => {
  try {
    localStorage.setItem(PROPERTY_COMMISSION_RULES_KEY, JSON.stringify(rules));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
  } catch {}
  return rules;
};

// --- Property Commission & Featured Listing Transactions ---
export interface PropertyCommissionTxn {
  id: string;
  propertyId: string;
  propertyTitle: string;
  ownerName: string;
  mode: ListingMode | 'ONBOARDING';
  category: 'PROPERTY_COMMISSION' | 'FEATURED_LISTING' | 'VENDOR_ONBOARDING_FEE';
  amount: number;
  status: 'PENDING' | 'COLLECTED';
  paymentMethod?: string;
  paymentRef?: string;
  createdAt: string;
  collectedAt?: string;
}

const PROPERTY_COMMISSIONS_KEY = 'buildghar_property_commissions_v1';

export const getPropertyCommissions = (): PropertyCommissionTxn[] => {
  try {
    const vendors = getPropertyVendors();
    const vendorFeeTxns: PropertyCommissionTxn[] = vendors
      .filter((v) => v.onboardingFeeStatus === 'PAID')
      .map((v) => ({
        id: `TXN-ONB-${v.id}`,
        propertyId: v.id,
        propertyTitle: `Vendor Onboarding Fee (${v.vendorType})`,
        ownerName: `${v.id} • ${v.name}`,
        mode: 'ONBOARDING',
        category: 'VENDOR_ONBOARDING_FEE',
        amount: v.onboardingFeeAmount || 500,
        status: 'COLLECTED',
        paymentMethod: v.paymentMethod || 'UPI / QR Code',
        paymentRef: v.paymentRef || 'N/A',
        createdAt: v.createdAt,
        collectedAt: v.createdAt,
      }));

    const raw = localStorage.getItem(PROPERTY_COMMISSIONS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return [...vendorFeeTxns, ...parsed];
      }
    }
    const rules = getPropertyCommissionRules();
    const props = getProperties();
    const generated: PropertyCommissionTxn[] = props
      .filter((p) => p.status === 'APPROVED' || p.status === 'ACTIVE')
      .map((p, idx) => ({
        id: `TXN-PROP-${p.id}`,
        propertyId: p.id,
        propertyTitle: p.title,
        ownerName: p.ownerName,
        mode: p.mode,
        category: idx % 3 === 2 ? 'FEATURED_LISTING' : 'PROPERTY_COMMISSION',
        amount:
          idx % 3 === 2
            ? rules.featuredListingFee
            : p.mode === 'RENT'
            ? Math.round(p.price * rules.rentCommissionMonths)
            : Math.round((p.price * rules.buyCommissionPercent) / 100),
        status: idx === 0 ? 'COLLECTED' : 'PENDING',
        createdAt: p.createdAt,
        collectedAt: idx === 0 ? p.createdAt : undefined,
      }));
    localStorage.setItem(PROPERTY_COMMISSIONS_KEY, JSON.stringify(generated));
    return generated;
  } catch {
    return [];
  }
};

export const markPropertyCommissionCollected = (id: string): PropertyCommissionTxn[] => {
  const list = getPropertyCommissions();
  const updated = list.map((t) =>
    t.id === id ? { ...t, status: 'COLLECTED' as const, collectedAt: new Date().toISOString() } : t
  );
  try {
    localStorage.setItem(PROPERTY_COMMISSIONS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
  } catch {}
  return updated;
};

// --- Property Marketplace CMS Content ---
export interface PropertyCmsContent {
  heroHeadline: string;
  subheadline: string;
  bottomCtaTitle: string;
  ownerLoginLabel: string;
  addPropertyLabel: string;
}

const PROPERTY_CMS_KEY = 'buildghar_property_cms_v1';

export const DEFAULT_PROPERTY_CMS_CONTENT: PropertyCmsContent = {
  heroHeadline: 'Find Your Dream Property to Buy or Rent',
  subheadline:
    'Verified residential & commercial properties directly from owners — zero hidden brokerage.',
  bottomCtaTitle: 'Are you a Property Vendor?',
  ownerLoginLabel: 'Vendor Login',
  addPropertyLabel: 'Add Property',
};

export const getPropertyCmsContent = (): PropertyCmsContent => {
  try {
    const raw = localStorage.getItem(PROPERTY_CMS_KEY);
    if (!raw) return DEFAULT_PROPERTY_CMS_CONTENT;
    return { ...DEFAULT_PROPERTY_CMS_CONTENT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROPERTY_CMS_CONTENT;
  }
};

export const savePropertyCmsContent = (cms: PropertyCmsContent): PropertyCmsContent => {
  try {
    localStorage.setItem(PROPERTY_CMS_KEY, JSON.stringify(cms));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
  } catch {}
  return cms;
};

// --- Property Notifications ---
export interface PropertyNotification {
  id: string;
  audience: 'ADMIN' | 'PROPERTY_OWNER' | 'BOTH';
  title: string;
  message: string;
  propertyId: string;
  createdAt: string;
  read: boolean;
}

const PROPERTY_NOTIFICATIONS_KEY = 'buildghar_property_notifications_v1';

export const getPropertyNotifications = (): PropertyNotification[] => {
  try {
    const raw = localStorage.getItem(PROPERTY_NOTIFICATIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const pushPropertyNotification = (
  notif: Omit<PropertyNotification, 'id' | 'createdAt' | 'read'>
): PropertyNotification => {
  const current = getPropertyNotifications();
  const entry: PropertyNotification = {
    ...notif,
    id: `PNTF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: new Date().toISOString(),
    read: false,
  };
  try {
    localStorage.setItem(PROPERTY_NOTIFICATIONS_KEY, JSON.stringify([entry, ...current]));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
  } catch {}
  return entry;
};

// --- Property Vendor Accounts (5-Step Onboarding) ---
export interface PropertyVendorAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  password?: string;
  vendorType: 'Individual Owner' | 'Real Estate Broker' | 'Builder / Developer';
  firmName?: string;
  city: string;
  state: string;
  locality: string;
  pincode: string;
  address: string;
  experienceYears: string;
  panNumber: string;
  panFileName?: string;
  aadhaarNumber: string;
  aadhaarFileName?: string;
  reraNumber?: string;
  bankOrUpi?: string;
  onboardingFeeStatus: 'PAID' | 'PENDING';
  onboardingFeeAmount: number;
  paymentRef?: string;
  paymentMethod?: string;
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';
  adminNotes?: string;
  createdAt: string;
}

const PROPERTY_VENDORS_KEY = 'buildghar_property_vendors_v1';

export const getPropertyVendors = (): PropertyVendorAccount[] => {
  try {
    const raw = localStorage.getItem(PROPERTY_VENDORS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const savePropertyVendor = (vendor: PropertyVendorAccount): PropertyVendorAccount[] => {
  const current = getPropertyVendors();
  const updated = [vendor, ...current.filter((v) => v.id !== vendor.id)];
  try {
    localStorage.setItem(PROPERTY_VENDORS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
    appendAuditTrailEntry({
      category: 'CUSTOMER_ACTIVITY',
      actorName: vendor.name,
      actorRole: 'PROPERTY_VENDOR',
      actorEmail: vendor.email,
      actionCode: 'REGISTER_PROPERTY_VENDOR',
      targetEntity: 'PROPERTY_VENDOR',
      targetId: vendor.id,
      newState: vendor.status,
      ipAddress: '103.21.244.18',
      deviceOrChannel: 'Property Vendor Onboarding',
      status: 'SUCCESS',
      details: `Registered Property Vendor "${vendor.name}" (${vendor.vendorType}) in ${vendor.city}.`,
    });
    if (vendor.onboardingFeeStatus === 'PAID') {
      appendAuditTrailEntry({
        category: 'PAYMENT_ACTIVITY',
        actorName: vendor.name,
        actorRole: 'PROPERTY_VENDOR',
        actorEmail: vendor.email,
        actionCode: 'PROPERTY_VENDOR_ONBOARDING_FEE',
        targetEntity: 'ONBOARDING_FEE',
        targetId: vendor.id,
        newState: 'COLLECTED',
        amountRupees: vendor.onboardingFeeAmount,
        utrOrTxnId: vendor.paymentRef,
        ipAddress: '103.21.244.18',
        deviceOrChannel: vendor.paymentMethod || 'UPI',
        status: 'SUCCESS',
        details: `Collected ₹${vendor.onboardingFeeAmount} Property Vendor Onboarding Fee (Ref: ${vendor.paymentRef || 'N/A'}).`,
      });
    }
    pushPropertyNotification({
      audience: 'ADMIN',
      title: 'New Property Vendor Registered',
      message: `${vendor.name} (${vendor.vendorType}) completed 5-step onboarding & paid ₹${vendor.onboardingFeeAmount}.`,
      propertyId: vendor.id,
    });
  } catch {}
  return updated;
};

export const updatePropertyVendorStatus = (
  id: string,
  status: 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED',
  adminNotes?: string
): PropertyVendorAccount[] => {
  const current = getPropertyVendors();
  const target = current.find((v) => v.id === id);
  const prevStatus = target?.status || 'PENDING_APPROVAL';
  const updated = current.map((v) =>
    v.id === id ? { ...v, status, adminNotes: adminNotes ?? v.adminNotes } : v
  );
  try {
    localStorage.setItem(PROPERTY_VENDORS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('PROPERTIES_UPDATED'));
    if (target) {
      const actionCode =
        status === 'APPROVED'
          ? 'APPROVE_PROPERTY_VENDOR'
          : status === 'REJECTED'
          ? 'REJECT_PROPERTY_VENDOR'
          : 'REQUEST_PROPERTY_VENDOR_CHANGES';
      appendAuditTrailEntry({
        category: 'ADMIN_ACTIVITY',
        actorName: 'Platform Super Admin',
        actorRole: 'SUPER_ADMIN',
        actorEmail: 'admin@buildghar.com',
        actionCode,
        targetEntity: 'PROPERTY_VENDOR',
        targetId: id,
        previousState: prevStatus,
        newState: status,
        ipAddress: '103.21.244.18',
        deviceOrChannel: 'Admin Console',
        status: status === 'REJECTED' ? 'WARNING' : 'SUCCESS',
        details: `${actionCode} for "${target.name}" (${id}).${adminNotes ? ` Note: ${adminNotes}` : ''}`,
      });
      appendAuditTrailEntry({
        category: 'STATUS_HISTORY',
        actorName: 'Platform Super Admin',
        actorRole: 'SUPER_ADMIN',
        actionCode: 'PROPERTY_VENDOR_STATUS_CHANGED',
        targetEntity: 'PROPERTY_VENDOR',
        targetId: id,
        previousState: prevStatus,
        newState: status,
        ipAddress: '103.21.244.18',
        deviceOrChannel: 'Admin Console',
        status: 'SUCCESS',
        details: `Property Vendor #${id} transitioned from ${prevStatus} to ${status}.`,
      });
    }
  } catch {}
  return updated;
};
