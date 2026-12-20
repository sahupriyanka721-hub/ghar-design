import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Palette,
  User,
  Building2,
  Layers,
  Award,
  FileCheck2,
  ImageIcon,
  CreditCard,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  Clock,
  Sparkles,
  MapPin,
  Eye,
  FileText,
  Search,
  Check,
  Globe,
  Phone,
  Mail,
  Lock,
  Save,
  CheckSquare,
} from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo.js';
import { useAuth } from '../../context/AuthContext.js';
import { useToast } from '../../context/ToastContext.js';
import {
  MASTER_INTERIOR_SERVICES,
  ALL_INTERIOR_BUSINESS_TYPES,
  ALL_INTERIOR_REGISTRATION_TYPES,
  InteriorDesignerBusinessType,
  InteriorPricingMethod,
  InteriorPortfolioProject,
  InteriorKycDocument,
  InteriorServiceItem,
  getInteriorDesignerByPhone,
  saveInteriorDesignerAccount,
} from '../../data/interiorDesignerStore.js';
import { saveOriginalFile } from '../../lib/documentStore.js';

export const InteriorDesignerProfileWizard: React.FC = () => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [activeUploadDocId, setActiveUploadDocId] = useState<string | null>(null);

  const [currentStep, setCurrentStep] = useState<number>(1);
  const totalSteps = 8;

  // ---------------- STEP A: PERSONAL INFORMATION ----------------
  const [personal, setPersonal] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    alternatePhone: '',
    profilePhoto: '',
    dob: '',
    gender: 'Female',
    residentialAddress: '',
    state: 'Delhi',
    city: 'New Delhi',
    district: '',
    pincode: '',
    country: 'India',
  });

  // ---------------- STEP B: BUSINESS INFORMATION ----------------
  const [business, setBusiness] = useState({
    businessName: '',
    businessType: 'Interior Design Studio' as InteriorDesignerBusinessType,
    businessRegistrationType: 'Private Limited Company',
    businessAddress: '',
    officeContact: '',
    businessEmail: '',
    website: '',
    gstNumber: '',
    businessRegistrationNumber: '',
    yearOfEstablishment: '2020' as any,
    teamSize: '5' as any,
    yearsOfExperience: '6' as any,
    completedProjectsCount: '25' as any,
    businessDescription: '',
  });

  // ---------------- STEP C: QUALIFICATION AND EXPERIENCE ----------------
  const [qualification, setQualification] = useState({
    highestQualification: 'B.Des Interior Design',
    degreeName: 'Bachelor of Design in Interior Architecture',
    institutionName: '',
    completionYear: '2018' as any,
    workExperienceYears: '6' as any,
    specialization: 'Contemporary Luxury & Modular Spaces',
    professionalRegistration: 'IIID Associate Member',
    certifications: 'AutoCAD, 3ds Max / V-Ray, SketchUp Pro',
    previousProjectsDescription: '',
  });

  // ---------------- STEP D: SERVICES OFFERED (23 Services) ----------------
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [serviceSearch, setServiceSearch] = useState('');
  const [pickerCategory, setPickerCategory] = useState('Residential');
  const [pickerSubCategory, setPickerSubCategory] = useState(MASTER_INTERIOR_SERVICES[0]?.name || '');
  const [previewDoc, setPreviewDoc] = useState<{ title: string; url: string } | null>(null);
  const [activeServiceCategory, setActiveServiceCategory] = useState<string>('All');
  const [pricingMethod, setPricingMethod] = useState<InteriorPricingMethod>('Per Square Foot');
  const [minBudget, setMinBudget] = useState<number | ''>(500000);
  const [maxBudget, setMaxBudget] = useState<number | ''>(5000000);
  const [typicalDurationWeeks, setTypicalDurationWeeks] = useState<number | ''>(8);
  const [consultationFee, setConsultationFee] = useState<number | ''>(2500);
  const [providesMaterials, setProvidesMaterials] = useState<boolean>(true);
  const [providesExecution, setProvidesExecution] = useState<boolean>(true);
  const [worksWithContractors, setWorksWithContractors] = useState<boolean>(true);

  // ---------------- STEP E: PORTFOLIO MANAGEMENT ----------------
  const [portfolioProjects, setPortfolioProjects] = useState<InteriorPortfolioProject[]>([]);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [newProject, setNewProject] = useState<Partial<InteriorPortfolioProject>>({
    title: '',
    category: 'Residential Apartment',
    location: '',
    budgetRange: '₹15 - ₹25 Lakhs',
    builtUpArea: '2,200 sq.ft',
    completionYear: '2025',
    description: '',
    renderImageUrl: '',
    afterImageUrl: '',
    beforeImageUrl: '',
    twoDLayoutUrl: '',
  });

  // ---------------- STEP F: KYC & DOCUMENT UPLOAD ----------------
  const [documents, setDocuments] = useState<InteriorKycDocument[]>([
    {
      id: 'doc-pan',
      documentType: 'PAN_CARD',
      title: '1. PAN Card (Individual / Firm)',
      fileUrl: '',
      fileSize: '',
      status: 'PENDING',
      uploadedAt: '',
    },
    {
      id: 'doc-aadhaar',
      documentType: 'AADHAAR_CARD',
      title: '2. Aadhaar / Accepted Identity Document',
      fileUrl: '',
      fileSize: '',
      status: 'PENDING',
      uploadedAt: '',
    },
    {
      id: 'doc-reg',
      documentType: 'BUSINESS_REGISTRATION',
      title: '3. Business Registration / Incorporation Certificate',
      fileUrl: '',
      fileSize: '',
      status: 'PENDING',
      uploadedAt: '',
    },
    {
      id: 'doc-gst',
      documentType: 'GSTIN_CERTIFICATE',
      title: '4. GST Certificate (if applicable)',
      fileUrl: '',
      fileSize: '',
      status: 'PENDING',
      uploadedAt: '',
    },
    {
      id: 'doc-degree',
      documentType: 'QUALIFICATION_CERTIFICATE',
      title: '5. Interior Design Degree / Qualification Certificates',
      fileUrl: '',
      fileSize: '',
      status: 'PENDING',
      uploadedAt: '',
    },
    {
      id: 'doc-address',
      documentType: 'ADDRESS_PROOF',
      title: '6. Office / Studio Address Proof (Utility / Lease)',
      fileUrl: '',
      fileSize: '',
      status: 'PENDING',
      uploadedAt: '',
    },
    {
      id: 'doc-bank',
      documentType: 'BANK_PROOF',
      title: '7. Cancelled Cheque / Bank Proof for Escrow Payouts',
      fileUrl: '',
      fileSize: '',
      status: 'PENDING',
      uploadedAt: '',
    },
    {
      id: 'doc-other',
      documentType: 'OTHER_DOCUMENT',
      title: '8. Other Supporting Documents / Accreditations',
      fileUrl: '',
      fileSize: '',
      status: 'PENDING',
      uploadedAt: '',
    },
  ]);

  // ---------------- STEP G: SERVICE AREAS ----------------
  const [serviceAreasState, setServiceAreasState] = useState({
    state: 'Delhi NCR',
    primaryCities: ['Gurugram', 'New Delhi', 'Noida'],
    pincodes: '110001, 110016, 122001, 122002, 201301',
    serviceRadiusKm: 50,
    onSiteServiceAvailable: true,
    onlineConsultationAvailable: true,
  });

  // ---------------- STEP H: BANK DETAILS ----------------
  const [bank, setBank] = useState({
    accountHolderName: '',
    bankName: 'HDFC Bank',
    accountNumber: '',
    confirmAccountNumber: '',
    ifscCode: '',
    branch: '',
    accountType: 'Current' as 'Current' | 'Savings',
    upiId: '',
  });

  // ---------------- STEP I: DECLARATION ----------------
  const [declarationAgreed, setDeclarationAgreed] = useState(false);
  const [adminFeedback, setAdminFeedback] = useState<string>('');
  const [designerStatus, setDesignerStatus] = useState<string>('');

  // Load existing profile or draft if available
  useEffect(() => {
    if (user?.phone) {
      const existing = getInteriorDesignerByPhone(user.phone);
      if (existing) {
        if (existing.adminReviewRemarks) {
          setAdminFeedback(existing.adminReviewRemarks);
        }
        setDesignerStatus(existing.accountStatus);
        setPersonal((prev) => ({
          ...prev,
          name: existing.name || prev.name,
          phone: existing.phone || prev.phone,
          email: existing.email || prev.email,
          city: existing.city || prev.city,
          state: existing.state || prev.state,
          pincode: existing.pincode || prev.pincode,
          residentialAddress: existing.residentialAddress || prev.residentialAddress,
          dob: existing.dob || prev.dob,
          gender: existing.gender || prev.gender,
        }));
        setBusiness((prev) => ({
          ...prev,
          businessName: existing.businessName || prev.businessName,
          businessType: existing.businessType || prev.businessType,
          businessRegistrationType: existing.businessRegistrationType || prev.businessRegistrationType,
          businessAddress: existing.businessAddress || prev.businessAddress,
          businessEmail: existing.businessEmail || prev.businessEmail,
          officeContact: existing.officeContact || prev.officeContact,
          website: existing.website || prev.website,
          gstNumber: existing.gstNumber || prev.gstNumber,
          businessRegistrationNumber: existing.businessRegistrationNumber || prev.businessRegistrationNumber,
          yearsOfExperience: existing.yearsOfExperience || prev.yearsOfExperience,
          teamSize: existing.teamSize || prev.teamSize,
          completedProjectsCount: existing.completedProjectsCount || prev.completedProjectsCount,
          businessDescription: existing.businessDescription || prev.businessDescription,
        }));
        if (existing.servicesOffered && existing.servicesOffered.length > 0) {
          setSelectedServices(existing.servicesOffered);
        } else if (existing.specializations && existing.specializations.length > 0) {
          setSelectedServices(existing.specializations);
        }
        if (existing.portfolioProjects && existing.portfolioProjects.length > 0) {
          setPortfolioProjects(existing.portfolioProjects);
        }
        if (existing.documents && existing.documents.length > 0) {
          setDocuments(existing.documents);
        }
        if (existing.bankDetails) {
          setBank((prev) => ({
            ...prev,
            accountHolderName: existing.bankDetails?.accountHolderName || prev.accountHolderName,
            bankName: existing.bankDetails?.bankName || prev.bankName,
            accountNumber: existing.bankDetails?.accountNumber || prev.accountNumber,
            confirmAccountNumber: existing.bankDetails?.accountNumber || prev.confirmAccountNumber,
            ifscCode: existing.bankDetails?.ifscCode || prev.ifscCode,
            branch: existing.bankDetails?.branch || prev.branch,
            accountType: (existing.bankDetails?.accountType as any) || prev.accountType,
            upiId: existing.bankDetails?.upiId || prev.upiId,
          }));
        }
        if (existing.serviceCities && existing.serviceCities.length > 0) {
          setServiceAreasState((prev) => ({
            ...prev,
            primaryCities: existing.serviceCities,
            serviceRadiusKm: existing.serviceRadiusKm || prev.serviceRadiusKm,
            onSiteServiceAvailable: existing.onSiteServiceAvailable ?? prev.onSiteServiceAvailable,
            onlineConsultationAvailable: existing.onlineConsultationAvailable ?? prev.onlineConsultationAvailable,
            pincodes: existing.servicePincodes ? existing.servicePincodes.join(', ') : prev.pincodes,
          }));
        }
      }
    }
  }, [user]);

  // ---------------- HANDLERS ----------------
  const toggleService = (name: string) => {
    if (selectedServices.includes(name)) {
      if (selectedServices.length === 1) {
        error('Please keep at least one service selected');
        return;
      }
      setSelectedServices(selectedServices.filter((s) => s !== name));
    } else {
      setSelectedServices([...selectedServices, name]);
    }
  };

  const handleSelectAllServices = () => {
    setSelectedServices(MASTER_INTERIOR_SERVICES.map((s) => s.name));
    success('All 23 services selected!');
  };

  const handleClearAllServices = () => {
    setSelectedServices([MASTER_INTERIOR_SERVICES[0].name]);
  };

  const [directors, setDirectors] = useState([
    {
      id: 'dir-1',
      name: '',
      panNumber: '',
      panFileUrl: '',
      panFileName: '',
      aadharNumber: '',
      aadharFileUrl: '',
      aadharFileName: '',
    },
  ]);

  const [businessKyc, setBusinessKyc] = useState({
    licenseNumber: '',
    firmPanNumber: '',
    gstNumber: '',
    businessProofType: 'Certificate of Incorporation',
    businessProofNumber: '',
  });

  const handleAddDirector = () => {
    setDirectors((prev) => [
      ...prev,
      {
        id: `dir-${Date.now()}`,
        name: '',
        panNumber: '',
        panFileUrl: '',
        panFileName: '',
        aadharNumber: '',
        aadharFileUrl: '',
        aadharFileName: '',
      },
    ]);
  };

  const handleRemoveDirector = (id: string) => {
    setDirectors((prev) => (prev.length > 1 ? prev.filter((d) => d.id !== id) : prev));
  };

  const handleUpdateDirector = (id: string, patch: Partial<(typeof directors)[0]>) => {
    setDirectors((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const triggerFileUpload = (docId: string) => {
    setActiveUploadDocId(docId);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeUploadDocId) return;

    const sizeFormatted =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    const extension = file.name.split('.').pop()?.toUpperCase() || 'PDF';
    const cleanUserPhone = (personal.phone || user?.phone || '').replace(/\D/g, '').slice(-10);
    const targetDocId = activeUploadDocId;
    const docStorageKey = `designer_doc_${cleanUserPhone || 'guest'}_${targetDocId}`;

    try {
      const savedDoc = await saveOriginalFile(docStorageKey, file);

      if (targetDocId.startsWith('dir-pan-')) {
        const dirId = targetDocId.replace('dir-pan-', '');
        handleUpdateDirector(dirId, { panFileUrl: savedDoc.dataUrl, panFileName: file.name });
      } else if (targetDocId.startsWith('dir-aadhar-')) {
        const dirId = targetDocId.replace('dir-aadhar-', '');
        handleUpdateDirector(dirId, { aadharFileUrl: savedDoc.dataUrl, aadharFileName: file.name });
      } else {
        setDocuments((prev) => {
          const exists = prev.some((d) => d.id === targetDocId);
          if (!exists) {
            return [
              ...prev,
              {
                id: targetDocId,
                documentType: targetDocId === 'doc-photo' ? 'PROFILE_PHOTO' : 'OTHER',
                title: targetDocId === 'doc-photo' ? 'Profile Photo' : 'Firm Brochure / Document',
                fileSize: `${sizeFormatted} (${extension}) - ${file.name}`,
                fileUrl: savedDoc.dataUrl,
                uploadedAt: new Date().toISOString(),
                status: 'PENDING' as const,
              },
            ];
          }
          return prev.map((d) => {
            if (d.id === targetDocId) {
              return {
                ...d,
                fileSize: `${sizeFormatted} (${extension}) - ${file.name}`,
                fileUrl: savedDoc.dataUrl,
                uploadedAt: new Date().toISOString(),
                status: 'PENDING' as const,
              };
            }
            return d;
          });
        });
      }

      success(`Document "${file.name}" (${sizeFormatted}) uploaded successfully!`);
    } catch (err) {
      console.warn('Failed to save document:', err);
      error('Failed to process file upload');
    }
    setActiveUploadDocId(null);
  };

  const handleAddProject = () => {
    if (!newProject.title?.trim() || !newProject.builtUpArea?.trim()) {
      error('Please provide project title and built-up area');
      return;
    }
    const created: InteriorPortfolioProject = {
      id: `i-port-${Date.now()}`,
      title: newProject.title.trim(),
      category: newProject.category || 'Residential Apartment',
      location: newProject.location || 'Gurugram',
      budgetRange: newProject.budgetRange || '₹20 Lakhs',
      builtUpArea: newProject.builtUpArea.trim(),
      completionYear: newProject.completionYear || '2025',
      description: newProject.description || 'Full-home architectural interior styling and execution.',
      renderImageUrl: newProject.renderImageUrl || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800',
      afterImageUrl: newProject.afterImageUrl || newProject.renderImageUrl || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800',
      beforeImageUrl: newProject.beforeImageUrl,
      twoDLayoutUrl: newProject.twoDLayoutUrl,
    };
    setPortfolioProjects([...portfolioProjects, created]);
    setShowAddProjectModal(false);
    setNewProject({
      title: '',
      category: 'Residential Apartment',
      location: '',
      budgetRange: '₹15 - ₹25 Lakhs',
      builtUpArea: '2,200 sq.ft',
      completionYear: '2025',
      description: '',
      renderImageUrl: '',
      afterImageUrl: '',
      beforeImageUrl: '',
      twoDLayoutUrl: '',
    });
    success('Portfolio project added!');
  };

  const handleSaveDraft = () => {
    const cleanPh = (personal.phone || user?.phone || '').replace(/\D/g, '').slice(-10);
    saveInteriorDesignerAccount({
      phone: cleanPh,
      name: personal.name,
      email: personal.email,
      alternatePhone: personal.alternatePhone,
      dob: personal.dob,
      gender: personal.gender,
      residentialAddress: personal.residentialAddress,
      state: personal.state,
      city: personal.city,
      pincode: personal.pincode,
      businessName: business.businessName,
      businessType: business.businessType,
      businessRegistrationType: business.businessRegistrationType,
      businessAddress: business.businessAddress,
      officeContact: business.officeContact,
      businessEmail: business.businessEmail,
      website: business.website,
      gstNumber: business.gstNumber,
      businessRegistrationNumber: business.businessRegistrationNumber,
      yearOfEstablishment: Number(business.yearOfEstablishment) || 2020,
      yearsOfExperience: Number(business.yearsOfExperience) || 0,
      teamSize: Number(business.teamSize) || 1,
      completedProjectsCount: Number(business.completedProjectsCount) || 0,
      businessDescription: business.businessDescription,
      highestQualification: qualification.highestQualification,
      degreeName: qualification.degreeName,
      institutionName: qualification.institutionName,
      completionYear: Number(qualification.completionYear) || 2020,
      specialization: qualification.specialization,
      professionalRegistration: qualification.professionalRegistration,
      certifications: qualification.certifications,
      previousProjectsDescription: qualification.previousProjectsDescription,
      servicesOffered: selectedServices,
      specializations: selectedServices,
      portfolioProjects,
      documents,
      serviceAreas: serviceAreasState.primaryCities,
      serviceCities: serviceAreasState.primaryCities,
      servicePincodes: serviceAreasState.pincodes.split(',').map((p) => p.trim()).filter(Boolean),
      serviceRadiusKm: serviceAreasState.serviceRadiusKm,
      onSiteServiceAvailable: serviceAreasState.onSiteServiceAvailable,
      onlineConsultationAvailable: serviceAreasState.onlineConsultationAvailable,
      pricingMethod,
      minProjectBudget: Number(minBudget) || 0,
      maxProjectBudget: Number(maxBudget) || 0,
      typicalDurationWeeks: Number(typicalDurationWeeks) || 0,
      consultationFee: Number(consultationFee) || 0,
      providesMaterials,
      providesExecution,
      worksWithContractors,
      bankDetails: {
        accountHolderName: bank.accountHolderName,
        bankName: bank.bankName,
        accountNumber: bank.accountNumber,
        ifscCode: bank.ifscCode,
        branch: bank.branch,
        accountType: bank.accountType,
        upiId: bank.upiId,
        isVerified: false,
      },
      accountStatus: 'PROFILE_INCOMPLETE',
    });
    success('Draft progress saved! You can resume anytime.');
  };

  const handleFinalSubmit = () => {
    if (!declarationAgreed) {
      error('Please accept the declaration checkbox and BuildGhar partner guidelines');
      return;
    }
    if (!personal.name.trim() || !personal.city.trim() || !personal.pincode.trim()) {
      error('Step A: Please complete personal details including name, city, and PIN code');
      setCurrentStep(1);
      return;
    }
    if (!business.businessName.trim() || !business.businessAddress.trim()) {
      error('Step B: Please complete business name and office address');
      setCurrentStep(2);
      return;
    }
    if (!qualification.institutionName.trim()) {
      error('Step C: Please provide your qualification institution name');
      setCurrentStep(3);
      return;
    }
    if (selectedServices.length === 0) {
      error('Step D: Please select at least one service offered');
      setCurrentStep(4);
      return;
    }
    if (!bank.accountHolderName.trim() || !bank.accountNumber.trim() || !bank.ifscCode.trim()) {
      error('Step H: Please provide complete bank details for escrow payouts');
      setCurrentStep(8);
      return;
    }
    if (bank.confirmAccountNumber && bank.accountNumber !== bank.confirmAccountNumber) {
      error('Step H: Bank account numbers do not match');
      setCurrentStep(8);
      return;
    }

    const cleanPh = (personal.phone || user?.phone || '').replace(/\D/g, '').slice(-10);

    const saved = saveInteriorDesignerAccount({
      phone: cleanPh,
      name: personal.name.trim(),
      email: personal.email.trim(),
      alternatePhone: personal.alternatePhone,
      profilePhoto: personal.profilePhoto,
      dob: personal.dob,
      gender: personal.gender,
      residentialAddress: personal.residentialAddress,
      state: personal.state,
      city: personal.city,
      pincode: personal.pincode,
      country: personal.country,

      businessName: business.businessName.trim(),
      businessType: business.businessType,
      businessRegistrationType: business.businessRegistrationType,
      businessAddress: business.businessAddress.trim(),
      officeContact: business.officeContact,
      businessEmail: business.businessEmail || personal.email,
      website: business.website,
      gstNumber: business.gstNumber,
      businessRegistrationNumber: business.businessRegistrationNumber,
      yearOfEstablishment: Number(business.yearOfEstablishment) || 2020,
      yearsOfExperience: Number(business.yearsOfExperience) || 0,
      teamSize: Number(business.teamSize) || 1,
      completedProjectsCount: Number(business.completedProjectsCount) || 0,
      businessDescription: business.businessDescription,

      highestQualification: qualification.highestQualification,
      degreeName: qualification.degreeName,
      institutionName: qualification.institutionName,
      completionYear: Number(qualification.completionYear) || 2020,
      specialization: qualification.specialization,
      professionalRegistration: qualification.professionalRegistration,
      certifications: qualification.certifications,
      previousProjectsDescription: qualification.previousProjectsDescription,

      servicesOffered: selectedServices,
      specializations: selectedServices,
      pricingMethod,
      minProjectBudget: Number(minBudget) || 0,
      maxProjectBudget: Number(maxBudget) || 0,
      typicalDurationWeeks: Number(typicalDurationWeeks) || 0,
      consultationFee: Number(consultationFee) || 0,
      providesMaterials,
      providesExecution,
      worksWithContractors,

      portfolioProjects,
      documents,

      serviceAreas: serviceAreasState.primaryCities,
      serviceCities: serviceAreasState.primaryCities,
      servicePincodes: serviceAreasState.pincodes.split(',').map((p) => p.trim()).filter(Boolean),
      serviceRadiusKm: serviceAreasState.serviceRadiusKm,
      onSiteServiceAvailable: serviceAreasState.onSiteServiceAvailable,
      onlineConsultationAvailable: serviceAreasState.onlineConsultationAvailable,

      bankDetails: {
        accountHolderName: bank.accountHolderName.trim(),
        bankName: bank.bankName.trim(),
        accountNumber: bank.accountNumber.trim(),
        ifscCode: bank.ifscCode.trim().toUpperCase(),
        branch: bank.branch.trim(),
        accountType: bank.accountType,
        upiId: bank.upiId.trim(),
        isVerified: false,
      },

      accountStatus: 'PENDING_APPROVAL',
      isVerified: false,
    });

    try {
      localStorage.setItem('buildghar_pending_interior_designer_id', saved.id || saved.applicationId || '');
      localStorage.setItem('pending_application_phone', personal.phone || '');
      localStorage.removeItem('gd_pro_user');
      localStorage.removeItem('gd_pro_token');
      localStorage.removeItem('pro_user');
      localStorage.removeItem('pro_token');
      localStorage.removeItem('user');
      localStorage.removeItem('currentUser');
    } catch {}

    success(`Application ${saved.applicationId} submitted to Operations Desk for review!`);
    navigate(`/interior-designer/application-status?id=${encodeURIComponent(saved.id || saved.applicationId || '')}&phone=${encodeURIComponent(personal.phone || '')}`);
  };

  const stepsList = [
    { num: 1, stepLetter: '1', label: 'Personal', icon: User },
    { num: 2, stepLetter: '2', label: 'Firm Details', icon: Building2 },
    { num: 3, stepLetter: '3', label: '23 Services', icon: Layers },
    { num: 4, stepLetter: '4', label: 'Portfolio', icon: ImageIcon },
    { num: 5, stepLetter: '5', label: 'KYC Docs', icon: FileCheck2 },
    { num: 6, stepLetter: '6', label: 'Bank & Cheque', icon: CreditCard },
    { num: 7, stepLetter: '7', label: 'Service Areas', icon: MapPin },
    { num: 8, stepLetter: '8', label: 'Final Review', icon: ShieldCheck },
  ];

  const serviceCategories = [
    'All',
    'Residential',
    'Living & Spaces',
    'Kitchen & Wardrobe',
    'Ceiling & Lighting',
    'Commercial & Hospitality',
    'Design & Technical',
    'Execution & Advisory',
  ];

  const filteredServices = MASTER_INTERIOR_SERVICES.filter((srv) => {
    const matchesCat = activeServiceCategory === 'All' || srv.category === activeServiceCategory;
    const matchesSearch =
      !serviceSearch ||
      srv.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
      srv.desc.toLowerCase().includes(serviceSearch.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const cityOptions = [
    'Gurugram',
    'New Delhi',
    'Noida',
    'Greater Noida',
    'Faridabad',
    'Ghaziabad',
    'Bengaluru',
    'Mumbai',
    'Pune',
    'Hyderabad',
    'Jaipur',
    'Chandigarh',
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdfa] via-white to-[#e6f8f5] text-slate-800 flex flex-col font-sans">
      {/* ---------------- STICKY TOPBAR ---------------- */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-blue-100 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <BrandLogo size="sm" subtitle="Interior Designer Portal" />
          </Link>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="text-xs font-bold text-slate-600 hover:text-navy-950 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5 text-blue-600" />
              <span>Save Draft</span>
            </button>
            <Link
              to="/interior-designer/application-status"
              className="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-800 text-xs font-bold hover:bg-blue-100 transition"
            >
              Status Tracker
            </Link>
          </div>
        </div>
      </header>

      {/* ---------------- MAIN CONTAINER ---------------- */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-navy-950 text-xs font-black uppercase font-mono mb-2">
            <Palette className="w-3.5 h-3.5 text-sky-600" />
            <span>BuildGhar Interior Designer Onboarding Wizard (Steps A through H)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-navy-950">
            Professional Practice & Credential Verification
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Complete the 8 official sections below to submit your practice for BuildGhar Centralized Admin verification.
          </p>
        </div>

        {/* Admin Feedback Notice if Corrections/Docs Required */}
        {adminFeedback &&
          (designerStatus === 'RESUBMISSION_REQUIRED' || designerStatus === 'DOCUMENTS_REQUIRED') && (
            <div className="mb-6 p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-black text-amber-900 uppercase tracking-wide">
                  Admin Verification Notice ({designerStatus.replace('_', ' ')})
                </div>
                <p className="text-xs font-medium text-amber-900 mt-0.5">
                  "{adminFeedback}"
                </p>
                <div className="text-[11px] text-amber-700 mt-1">
                  Please review the requested changes, update your profile or documents, and submit your application for re-verification.
                </div>
              </div>
            </div>
          )}

        {/* ---------------- STEP INDICATOR PILLS (8 Steps) ---------------- */}
        <div className="mb-8 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {stepsList.map((s) => {
            const isDone = s.num < currentStep;
            const isCurrent = s.num === currentStep;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setCurrentStep(s.num)}
                className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                  isCurrent
                    ? 'bg-sky-600 text-white border-sky-700 shadow-md scale-[1.02]'
                    : isDone
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-sky-50/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-mono font-bold">Step {s.num}</span>
                  {isDone ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <s.icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-sky-200' : 'text-slate-400'}`} />
                  )}
                </div>
                <div className="font-black text-[11px] truncate">{s.label}</div>
              </button>
            );
          })}
        </div>

        {/* ---------------- WIZARD CARD CONTAINER ---------------- */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-blue-100 shadow-sm relative">
          {/* ================= STEP 1: STEP A - PERSONAL INFORMATION ================= */}
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
            onChange={handleFileChange}
          />
          {currentStep === 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-black text-navy-950 flex items-center gap-2">
                  <User className="w-5 h-5 text-sky-600" />
                  <span>Step 1: Principal Interior Designer / Lead Personal Details</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Details of the lead practitioner spearheading this interior design practice.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Professional Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personal.name}
                    onChange={(e) => setPersonal({ ...personal, name: e.target.value })}
                    placeholder="Enter full name"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Designation / Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={personal.designation || 'Principal Interior Designer'}
                    onChange={(e) => setPersonal({ ...personal, designation: e.target.value } as any)}
                    placeholder="Principal Interior Designer"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number (OTP Verified) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    disabled
                    value={personal.phone}
                    className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-mono text-slate-600 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Professional Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={personal.email}
                    onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                    placeholder="designer@studio.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Alternate Phone / WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    value={personal.alternatePhone}
                    onChange={(e) => setPersonal({ ...personal, alternatePhone: e.target.value })}
                    placeholder="Enter 10-digit alternate mobile"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Gender
                  </label>
                  <select
                    value={personal.gender}
                    onChange={(e) => setPersonal({ ...personal, gender: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-Binary">Non-Binary</option>
                    <option value="Other">Other / Prefer not to say</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Years of Interior Design Experience <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={qualification.workExperienceYears}
                    onChange={(e) => setQualification({ ...qualification, workExperienceYears: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Profile Photo
                  </label>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {documents.find((d) => d.id === 'doc-photo')?.fileUrl ? (
                        <img
                          src={documents.find((d) => d.id === 'doc-photo')?.fileUrl}
                          alt="Profile Preview"
                          className="w-9 h-9 rounded-lg object-cover border border-sky-200 shrink-0"
                        />
                      ) : null}
                      <span className="text-xs text-slate-600 font-medium truncate">
                        {documents.find((d) => d.id === 'doc-photo')?.fileUrl ? 'Photo Attached' : 'No photo selected'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {documents.find((d) => d.id === 'doc-photo')?.fileUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewDoc({ title: 'Profile Photo', url: documents.find((d) => d.id === 'doc-photo')!.fileUrl })}
                          className="px-2.5 py-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-800 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => triggerFileUpload('doc-photo')}
                        className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>{documents.find((d) => d.id === 'doc-photo')?.fileUrl ? 'Change Photo' : 'Upload Photo'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Academic & Professional Credentials */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="text-xs font-black uppercase tracking-wider text-slate-500">
                  Academic &amp; Professional Credentials
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Highest Qualification <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={qualification.highestQualification}
                      onChange={(e) => setQualification({ ...qualification, highestQualification: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                    >
                      <option value="B.Des Interior Design">B.Des Interior Design</option>
                      <option value="M.Des Interior Architecture">M.Des Interior Architecture</option>
                      <option value="B.Arch">B.Arch (Bachelor of Architecture)</option>
                      <option value="Diploma in Interior Design">Diploma in Interior Design</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Degree / Specialization Title
                    </label>
                    <input
                      type="text"
                      value={qualification.degreeName}
                      onChange={(e) => setQualification({ ...qualification, degreeName: e.target.value })}
                      placeholder="Bachelor of Interior Design"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      College / University
                    </label>
                    <input
                      type="text"
                      value={qualification.institutionName}
                      onChange={(e) => setQualification({ ...qualification, institutionName: e.target.value })}
                      placeholder="e.g. NID / CEPT / Pearl"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Graduation Year
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={qualification.graduationYear}
                      onChange={(e) => setQualification({ ...qualification, graduationYear: e.target.value.replace(/\D/g, '') })}
                      placeholder="e.g. 2016"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Primary Interior Specialization <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={qualification.specialization || 'Residential Interior Design & Luxury Homes'}
                    onChange={(e) => setQualification({ ...qualification, specialization: e.target.value } as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  >
                    <option value="Residential Interior Design & Luxury Homes">Residential Interior Design &amp; Luxury Homes</option>
                    <option value="Modular Kitchens & Custom Joinery">Modular Kitchens &amp; Custom Joinery</option>
                    <option value="Commercial Offices & Retail Spaces">Commercial Offices &amp; Retail Spaces</option>
                    <option value="Turnkey Interior Execution & Styling">Turnkey Interior Execution &amp; Styling</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Languages for Customer Consultation
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {['English', 'Hindi', 'Punjabi', 'Bengali', 'Marathi', 'Gujarati', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Urdu'].map((lang) => {
                      const active = (personal.languages || ['English', 'Hindi']).includes(lang);
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => {
                            const cur = personal.languages || ['English', 'Hindi'];
                            const next = active ? cur.filter((l: string) => l !== lang) : [...cur, lang];
                            setPersonal({ ...personal, languages: next } as any);
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                            active ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-sky-50'
                          }`}
                        >
                          {active ? `✓ ${lang}` : lang}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Technical Software &amp; Drafting Tools Proficiencies
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {['AutoCAD', 'SketchUp', '3ds Max', 'V-Ray', 'Revit BIM', 'Lumion', 'Enscape', 'Photoshop', 'Rhino', 'Chief Architect'].map((tool) => {
                      const active = (qualification.softwareProficiencies || ['AutoCAD', 'SketchUp', '3ds Max']).includes(tool);
                      return (
                        <button
                          key={tool}
                          type="button"
                          onClick={() => {
                            const cur = qualification.softwareProficiencies || ['AutoCAD', 'SketchUp', '3ds Max'];
                            const next = active ? cur.filter((t: string) => t !== tool) : [...cur, tool];
                            setQualification({ ...qualification, softwareProficiencies: next } as any);
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                            active ? 'bg-sky-600 text-white border-sky-700' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-sky-50'
                          }`}
                        >
                          {active ? `✓ ${tool}` : tool}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Professional Biography &amp; Design Philosophy <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={qualification.bio || ''}
                    onChange={(e) => setQualification({ ...qualification, bio: e.target.value } as any)}
                    placeholder="Describe your design philosophy, specializations, and residential project experience..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 2: STEP B - BUSINESS INFORMATION ================= */}
          {currentStep === 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-black text-navy-950 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-sky-600" />
                  <span>Step 2: Interior Design Firm &amp; Practice Credentials</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Registration and statutory tax compliance details for invoicing and contracts.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Firm Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={business.businessName}
                    onChange={(e) => setBusiness({ ...business, businessName: e.target.value })}
                    placeholder="e.g. Studio Luxe Interiors"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Business Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={business.businessType}
                    onChange={(e) => setBusiness({ ...business, businessType: e.target.value as InteriorDesignerBusinessType })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  >
                    {ALL_INTERIOR_BUSINESS_TYPES.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Highlighted Registration Box */}
                <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-300 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-navy-950">
                      Council of Interior Design &amp; Decoration (CIDD) Registration Number
                    </label>
                    <span className="text-[10px] font-bold text-sky-700">Optional</span>
                  </div>
                  <input
                    type="text"
                    value={businessKyc.licenseNumber}
                    onChange={(e) => setBusinessKyc((p) => ({ ...p, licenseNumber: e.target.value.toUpperCase() }))}
                    placeholder="ENTER REGISTRATION NUMBER (E.G. CIDD/2026/12345)"
                    className="w-full px-3 py-2 bg-white border border-sky-200 rounded-xl text-xs font-mono font-bold uppercase focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Year of Establishment <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={business.yearOfEstablishment || ''}
                    onChange={(e) => setBusiness({ ...business, yearOfEstablishment: e.target.value === '' ? '' : Number(e.target.value) })}
                    placeholder="e.g. 2019"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Total Team Size <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={business.teamSize || ''}
                    onChange={(e) => setBusiness({ ...business, teamSize: e.target.value === '' ? '' : Number(e.target.value) })}
                    placeholder="1"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Designers on Team <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    defaultValue={1}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company / Firm PAN <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    value={businessKyc.firmPanNumber}
                    onChange={(e) =>
                      setBusinessKyc((p) => ({
                        ...p,
                        firmPanNumber: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10),
                      }))
                    }
                    placeholder="ENTER 10-CHARACTER PAN (E.G. ABCDE1234F)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold uppercase focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    GSTIN Number (Optional if unregistered)
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    value={business.gstNumber}
                    onChange={(e) => setBusiness({ ...business, gstNumber: e.target.value.toUpperCase() })}
                    placeholder="ENTER 15-CHARACTER GSTIN (OPTIONAL)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Studio / Official Business Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={business.businessEmail}
                    onChange={(e) => setBusiness({ ...business, businessEmail: e.target.value })}
                    placeholder="e.g. contact@designstudio.in"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Studio / Desk Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={business.officeContact}
                    onChange={(e) => setBusiness({ ...business, officeContact: e.target.value })}
                    placeholder="e.g. 011-23456789 / 080-..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Firm / MSME / ROC Reg No. (Optional)
                  </label>
                  <input
                    type="text"
                    value={business.businessRegistrationNumber}
                    onChange={(e) => setBusiness({ ...business, businessRegistrationNumber: e.target.value })}
                    placeholder="e.g. UDYAM-XX-00-0000000 / CIN / Reg No."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Firm Profile / Brochure (PDF/Doc)
                  </label>
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-xs text-slate-500 truncate">
                      {documents.find((d) => d.id === 'doc-brochure')?.fileUrl ? 'Brochure Attached' : 'No document selected'}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {documents.find((d) => d.id === 'doc-brochure')?.fileUrl && (
                        <button
                          type="button"
                          onClick={() => setPreviewDoc({ title: 'Firm Profile / Brochure', url: documents.find((d) => d.id === 'doc-brochure')!.fileUrl })}
                          className="px-2.5 py-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-800 text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => triggerFileUpload('doc-brochure')}
                        className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Upload className="w-3 h-3" />
                        <span>{documents.find((d) => d.id === 'doc-brochure')?.fileUrl ? 'Change' : 'Upload'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Office Street Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={business.businessAddress}
                  onChange={(e) => setBusiness({ ...business, businessAddress: e.target.value })}
                  placeholder="Office / studio street address"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(() => {
                  const LOCATION_DATA: Record<string, Record<string, { city: string; pincode: string }[]>> = {
                    'Andhra Pradesh': {
                      'Visakhapatnam': [{ city: 'Visakhapatnam', pincode: '530001' }],
                      'Krishna': [{ city: 'Vijayawada', pincode: '520001' }],
                      'Guntur': [{ city: 'Guntur', pincode: '522001' }],
                      'Tirupati': [{ city: 'Tirupati', pincode: '517501' }],
                    },
                    'Arunachal Pradesh': {
                      'Papum Pare': [{ city: 'Itanagar', pincode: '791111' }],
                    },
                    'Assam': {
                      'Kamrup Metropolitan': [{ city: 'Guwahati', pincode: '781001' }],
                      'Dibrugarh': [{ city: 'Dibrugarh', pincode: '786001' }],
                      'Cachar': [{ city: 'Silchar', pincode: '788001' }],
                    },
                    'Bihar': {
                      'Patna': [{ city: 'Patna', pincode: '800001' }],
                      'Gaya': [{ city: 'Gaya', pincode: '823001' }],
                      'Muzaffarpur': [{ city: 'Muzaffarpur', pincode: '842001' }],
                      'Bhagalpur': [{ city: 'Bhagalpur', pincode: '812001' }],
                    },
                    'Chhattisgarh': {
                      'Raipur': [{ city: 'Raipur', pincode: '492001' }],
                      'Durg': [{ city: 'Bhilai', pincode: '490001' }, { city: 'Durg', pincode: '491001' }],
                      'Bilaspur': [{ city: 'Bilaspur', pincode: '495001' }],
                    },
                    'Goa': {
                      'North Goa': [{ city: 'Panaji', pincode: '403001' }, { city: 'Mapusa', pincode: '403507' }],
                      'South Goa': [{ city: 'Margao', pincode: '403601' }, { city: 'Vasco da Gama', pincode: '403802' }],
                    },
                    'Gujarat': {
                      'Ahmedabad': [{ city: 'Ahmedabad', pincode: '380001' }],
                      'Surat': [{ city: 'Surat', pincode: '395003' }],
                      'Vadodara': [{ city: 'Vadodara', pincode: '390001' }],
                      'Rajkot': [{ city: 'Rajkot', pincode: '360001' }],
                    },
                    'Haryana': {
                      'Gurugram': [{ city: 'Gurugram', pincode: '122001' }, { city: 'DLF Phase 1-5', pincode: '122002' }, { city: 'Sohna', pincode: '122103' }],
                      'Faridabad': [{ city: 'Faridabad', pincode: '121001' }, { city: 'Ballabgarh', pincode: '121004' }],
                      'Panchkula': [{ city: 'Panchkula', pincode: '134109' }],
                      'Sonipat': [{ city: 'Sonipat', pincode: '131001' }],
                      'Panipat': [{ city: 'Panipat', pincode: '132103' }],
                      'Ambala': [{ city: 'Ambala', pincode: '134003' }],
                      'Karnal': [{ city: 'Karnal', pincode: '132001' }],
                      'Hisar': [{ city: 'Hisar', pincode: '125001' }],
                      'Rohtak': [{ city: 'Rohtak', pincode: '124001' }],
                    },
                    'Himachal Pradesh': {
                      'Shimla': [{ city: 'Shimla', pincode: '171001' }],
                      'Kangra': [{ city: 'Dharamshala', pincode: '176215' }],
                      'Solan': [{ city: 'Solan', pincode: '173212' }],
                    },
                    'Jharkhand': {
                      'Ranchi': [{ city: 'Ranchi', pincode: '834001' }],
                      'East Singhbhum': [{ city: 'Jamshedpur', pincode: '831001' }],
                      'Dhanbad': [{ city: 'Dhanbad', pincode: '826001' }],
                    },
                    'Karnataka': {
                      'Bengaluru Urban': [{ city: 'Bengaluru', pincode: '560001' }, { city: 'Whitefield', pincode: '560066' }, { city: 'Indiranagar', pincode: '560038' }],
                      'Mysuru': [{ city: 'Mysuru', pincode: '570001' }],
                      'Dakshina Kannada': [{ city: 'Mangaluru', pincode: '575001' }],
                      'Dharwad': [{ city: 'Hubballi', pincode: '580020' }],
                    },
                    'Kerala': {
                      'Ernakulam': [{ city: 'Kochi', pincode: '682001' }],
                      'Thiruvananthapuram': [{ city: 'Thiruvananthapuram', pincode: '695001' }],
                      'Kozhikode': [{ city: 'Kozhikode', pincode: '673001' }],
                      'Thrissur': [{ city: 'Thrissur', pincode: '680001' }],
                    },
                    'Madhya Pradesh': {
                      'Bhopal': [{ city: 'Bhopal', pincode: '462001' }],
                      'Indore': [{ city: 'Indore', pincode: '452001' }],
                      'Gwalior': [{ city: 'Gwalior', pincode: '474001' }],
                      'Jabalpur': [{ city: 'Jabalpur', pincode: '482001' }],
                      'Ujjain': [{ city: 'Ujjain', pincode: '456001' }],
                    },
                    'Maharashtra': {
                      'Mumbai': [{ city: 'Mumbai', pincode: '400001' }, { city: 'Andheri', pincode: '400053' }, { city: 'Bandra', pincode: '400050' }],
                      'Pune': [{ city: 'Pune', pincode: '411001' }, { city: 'Hinjewadi', pincode: '411057' }],
                      'Thane': [{ city: 'Thane', pincode: '400601' }, { city: 'Navi Mumbai', pincode: '400703' }],
                      'Nagpur': [{ city: 'Nagpur', pincode: '440001' }],
                      'Nashik': [{ city: 'Nashik', pincode: '422001' }],
                    },
                    'Manipur': {
                      'Imphal West': [{ city: 'Imphal', pincode: '795001' }],
                    },
                    'Meghalaya': {
                      'East Khasi Hills': [{ city: 'Shillong', pincode: '793001' }],
                    },
                    'Mizoram': {
                      'Aizawl': [{ city: 'Aizawl', pincode: '796001' }],
                    },
                    'Nagaland': {
                      'Kohima': [{ city: 'Kohima', pincode: '797001' }],
                      'Dimapur': [{ city: 'Dimapur', pincode: '797112' }],
                    },
                    'Odisha': {
                      'Khordha': [{ city: 'Bhubaneswar', pincode: '751001' }],
                      'Cuttack': [{ city: 'Cuttack', pincode: '753001' }],
                      'Sundargarh': [{ city: 'Rourkela', pincode: '769001' }],
                    },
                    'Punjab': {
                      'SAS Nagar': [{ city: 'Mohali', pincode: '160055' }],
                      'Ludhiana': [{ city: 'Ludhiana', pincode: '141001' }],
                      'Amritsar': [{ city: 'Amritsar', pincode: '143001' }],
                      'Jalandhar': [{ city: 'Jalandhar', pincode: '144001' }],
                      'Patiala': [{ city: 'Patiala', pincode: '147001' }],
                    },
                    'Rajasthan': {
                      'Jaipur': [{ city: 'Jaipur', pincode: '302001' }, { city: 'Vaishali Nagar', pincode: '302021' }],
                      'Udaipur': [{ city: 'Udaipur', pincode: '313001' }],
                      'Jodhpur': [{ city: 'Jodhpur', pincode: '342001' }],
                      'Kota': [{ city: 'Kota', pincode: '324001' }],
                    },
                    'Sikkim': {
                      'Gangtok': [{ city: 'Gangtok', pincode: '737101' }],
                    },
                    'Tamil Nadu': {
                      'Chennai': [{ city: 'Chennai', pincode: '600001' }, { city: 'Adyar', pincode: '600020' }],
                      'Coimbatore': [{ city: 'Coimbatore', pincode: '641001' }],
                      'Madurai': [{ city: 'Madurai', pincode: '625001' }],
                    },
                    'Telangana': {
                      'Hyderabad': [{ city: 'Hyderabad', pincode: '500001' }, { city: 'HITEC City', pincode: '500081' }, { city: 'Gachibowli', pincode: '500032' }],
                      'Warangal': [{ city: 'Warangal', pincode: '506002' }],
                    },
                    'Tripura': {
                      'West Tripura': [{ city: 'Agartala', pincode: '799001' }],
                    },
                    'Uttar Pradesh': {
                      'Gautam Buddha Nagar': [{ city: 'Noida', pincode: '201301' }, { city: 'Greater Noida', pincode: '201310' }],
                      'Ghaziabad': [{ city: 'Ghaziabad', pincode: '201001' }, { city: 'Indirapuram', pincode: '201014' }],
                      'Lucknow': [{ city: 'Lucknow', pincode: '226001' }, { city: 'Gomti Nagar', pincode: '226010' }],
                      'Agra': [{ city: 'Agra', pincode: '282001' }],
                      'Varanasi': [{ city: 'Varanasi', pincode: '221001' }],
                      'Kanpur Nagar': [{ city: 'Kanpur', pincode: '208001' }],
                      'Prayagraj': [{ city: 'Prayagraj', pincode: '211001' }],
                      'Meerut': [{ city: 'Meerut', pincode: '250001' }],
                    },
                    'Uttarakhand': {
                      'Dehradun': [{ city: 'Dehradun', pincode: '248001' }, { city: 'Rishikesh', pincode: '249201' }],
                      'Haridwar': [{ city: 'Haridwar', pincode: '249401' }],
                      'Nainital': [{ city: 'Haldwani', pincode: '263139' }],
                    },
                    'West Bengal': {
                      'Kolkata': [{ city: 'Kolkata', pincode: '700001' }, { city: 'Salt Lake', pincode: '700091' }],
                      'Howrah': [{ city: 'Howrah', pincode: '711101' }],
                      'Darjeeling': [{ city: 'Siliguri', pincode: '734001' }],
                    },
                    'Andaman and Nicobar Islands': {
                      'South Andaman': [{ city: 'Port Blair', pincode: '744101' }],
                    },
                    'Chandigarh': {
                      'Chandigarh': [{ city: 'Chandigarh', pincode: '160001' }],
                    },
                    'Dadra and Nagar Haveli and Daman and Diu': {
                      'Daman': [{ city: 'Daman', pincode: '396210' }],
                      'Dadra and Nagar Haveli': [{ city: 'Silvassa', pincode: '396230' }],
                    },
                    'Delhi': {
                      'New Delhi': [{ city: 'New Delhi', pincode: '110001' }, { city: 'Connaught Place', pincode: '110001' }],
                      'South Delhi': [{ city: 'South Delhi', pincode: '110017' }, { city: 'Hauz Khas', pincode: '110016' }, { city: 'Saket', pincode: '110017' }],
                      'South West Delhi': [{ city: 'Dwarka', pincode: '110075' }, { city: 'Vasant Kunj', pincode: '110070' }],
                      'North West Delhi': [{ city: 'Rohini', pincode: '110085' }, { city: 'Pitampura', pincode: '110034' }],
                      'East Delhi': [{ city: 'Preet Vihar', pincode: '110092' }, { city: 'Mayur Vihar', pincode: '110091' }],
                    },
                    'Jammu and Kashmir': {
                      'Srinagar': [{ city: 'Srinagar', pincode: '190001' }],
                      'Jammu': [{ city: 'Jammu', pincode: '180001' }],
                    },
                    'Ladakh': {
                      'Leh': [{ city: 'Leh', pincode: '194101' }],
                    },
                    'Lakshadweep': {
                      'Lakshadweep': [{ city: 'Kavaratti', pincode: '682555' }],
                    },
                    'Puducherry': {
                      'Puducherry': [{ city: 'Puducherry', pincode: '605001' }],
                    },
                  };

                  const states = Object.keys(LOCATION_DATA);
                  const stateObj = LOCATION_DATA[personal.state] || {};
                  const districts = Object.keys(stateObj);
                  const matchedDistrict = districts.find((d) =>
                    stateObj[d].some((c) => c.city === personal.city)
                  ) || districts[0] || '';
                  const cities = matchedDistrict && stateObj[matchedDistrict] ? stateObj[matchedDistrict] : Object.values(stateObj).flat();

                  return (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          State <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={personal.state}
                          onChange={(e) => {
                            const newState = e.target.value;
                            const firstDist = Object.keys(LOCATION_DATA[newState] || {})[0];
                            const firstCity = firstDist ? LOCATION_DATA[newState][firstDist][0] : null;
                            setPersonal({
                              ...personal,
                              state: newState,
                              city: firstCity ? firstCity.city : '',
                              pincode: firstCity ? firstCity.pincode : '',
                            });
                          }}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                        >
                          <option value="">Select State</option>
                          {states.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          District
                        </label>
                        <select
                          value={matchedDistrict}
                          onChange={(e) => {
                            const dist = e.target.value;
                            const firstCity = (stateObj[dist] || [])[0];
                            setPersonal({
                              ...personal,
                              city: firstCity ? firstCity.city : '',
                              pincode: firstCity ? firstCity.pincode : '',
                            });
                          }}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                        >
                          <option value="">Select District</option>
                          {districts.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          City <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={personal.city}
                          onChange={(e) => {
                            const cityName = e.target.value;
                            const found = cities.find((c) => c.city === cityName);
                            setPersonal({
                              ...personal,
                              city: cityName,
                              pincode: found ? found.pincode : personal.pincode,
                            });
                          }}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                        >
                          <option value="">Select City</option>
                          {cities.map((c) => (
                            <option key={c.city} value={c.city}>
                              {c.city}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Pincode <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          value={personal.pincode}
                          onChange={(e) => setPersonal({ ...personal, pincode: e.target.value.replace(/\D/g, '') })}
                          placeholder="Enter 6-digit PIN code"
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                        />
                      </div>
                    </>
                  );
                })()}
              </div>
            </motion.div>
          )}

          {/* ================= STEP C - QUALIFICATION (MERGED INTO 8-STEP FLOW) ================= */}
          {false && currentStep === 3 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-black text-navy-950 flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  <span>Step C: Qualification and Experience</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Design degree, academy certifications, Council / IIID registrations, and signature project track record.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Educational Qualification <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={qualification.highestQualification}
                    onChange={(e) => setQualification({ ...qualification, highestQualification: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                  >
                    <option value="B.Des Interior Design">B.Des Interior Design</option>
                    <option value="B.Arch (Architecture & Interiors)">B.Arch (Architecture & Interiors)</option>
                    <option value="Diploma in Interior Design">Diploma in Interior Design</option>
                    <option value="M.Des (Interior & Furniture)">M.Des (Interior & Furniture)</option>
                    <option value="Other Design Degree / Certification">Other Design Degree / Certification</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Interior Design Course / Degree Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={qualification.degreeName}
                    onChange={(e) => setQualification({ ...qualification, degreeName: e.target.value })}
                    placeholder="e.g. Bachelor of Interior Design"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Institution / University Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={qualification.institutionName}
                    onChange={(e) => setQualification({ ...qualification, institutionName: e.target.value })}
                    placeholder="e.g. NID, CEPT, Pearl Academy, Sushant School of Art"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Year of Completion <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={qualification.completionYear || ''}
                    onChange={(e) => setQualification({ ...qualification, completionYear: e.target.value === '' ? '' : Number(e.target.value) })}
                    placeholder="e.g. 2018"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Work Experience (in Years) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={qualification.workExperienceYears || ''}
                    onChange={(e) => setQualification({ ...qualification, workExperienceYears: e.target.value === '' ? '' : Number(e.target.value) })}
                    placeholder="e.g. 7"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Specialization Focus
                  </label>
                  <input
                    type="text"
                    value={qualification.specialization}
                    onChange={(e) => setQualification({ ...qualification, specialization: e.target.value })}
                    placeholder="e.g. Contemporary Minimalist & Luxury Penthouses"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Professional Registration (IIID / COA / etc.)
                  </label>
                  <input
                    type="text"
                    value={qualification.professionalRegistration}
                    onChange={(e) => setQualification({ ...qualification, professionalRegistration: e.target.value })}
                    placeholder="e.g. IIID-MEM-2022-819"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Software & Technical Certifications
                  </label>
                  <input
                    type="text"
                    value={qualification.certifications}
                    onChange={(e) => setQualification({ ...qualification, certifications: e.target.value })}
                    placeholder="e.g. AutoCAD, SketchUp Pro, 3ds Max / V-Ray, Revit"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Summary of Past Signature Projects
                  </label>
                  <textarea
                    rows={2}
                    value={qualification.previousProjectsDescription}
                    onChange={(e) => setQualification({ ...qualification, previousProjectsDescription: e.target.value })}
                    placeholder="List notable apartment complexes, villas, or commercial properties designed in Delhi NCR or India."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 3: 23 SERVICES OFFERED ================= */}
          {currentStep === 3 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black text-navy-950 flex items-center gap-2">
                    <Layers className="w-5 h-5 text-blue-600" />
                    <span>Step D: Services Offered (23 Master Design Services)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Select all service categories your practice provides to homeowners and commercial clients.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAllServices}
                    className="px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200 transition"
                  >
                    Select All (23)
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllServices}
                    className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition"
                  >
                    Reset
                  </button>
                  <div className="text-xs font-black px-3 py-1 bg-blue-100 text-navy-950 rounded-full font-mono">
                    {selectedServices.length} of 23 Selected
                  </div>
                </div>
              </div>

              {/* Choose Category, Sub-Category & Description */}
              <div className="p-4 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-3">
                <div className="text-xs font-black text-navy-950">Choose Service by Category &amp; Sub-Category</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Category</label>
                    <select
                      value={pickerCategory}
                      onChange={(e) => {
                        const cat = e.target.value;
                        setPickerCategory(cat);
                        const firstInCat = MASTER_INTERIOR_SERVICES.find((s) => s.category === cat);
                        setPickerSubCategory(firstInCat ? firstInCat.name : '');
                      }}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500"
                    >
                      {serviceCategories
                        .filter((c) => c !== 'All')
                        .map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Sub-Category</label>
                    <select
                      value={pickerSubCategory}
                      onChange={(e) => setPickerSubCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500"
                    >
                      {MASTER_INTERIOR_SERVICES.filter((s) => s.category === pickerCategory).map((srv) => (
                        <option key={srv.id} value={srv.name}>
                          {srv.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        if (pickerSubCategory && !selectedServices.includes(pickerSubCategory)) {
                          setSelectedServices((prev) => [...prev, pickerSubCategory]);
                          success(`Added "${pickerSubCategory}"`);
                        }
                      }}
                      className="w-full py-2 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{selectedServices.includes(pickerSubCategory) ? 'Already Selected' : 'Add Service'}</span>
                    </button>
                  </div>
                </div>

                {(() => {
                  const chosen = MASTER_INTERIOR_SERVICES.find((s) => s.name === pickerSubCategory);
                  return chosen ? (
                    <div className="p-3 rounded-xl bg-white border border-sky-100 text-xs">
                      <span className="font-bold text-slate-700">Description: </span>
                      <span className="text-slate-600">{chosen.desc}</span>
                    </div>
                  ) : null;
                })()}
              </div>

              {/* Added Services List */}
              <div className="space-y-3">
                <div className="text-xs font-black text-navy-950">
                  Selected Services ({selectedServices.length})
                </div>
                {selectedServices.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center text-xs text-slate-500">
                    No services added yet. Choose a Category and Sub-Category above and click <strong>Add Service</strong>.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {selectedServices.map((srvName) => {
                      const srv = MASTER_INTERIOR_SERVICES.find((s) => s.name === srvName);
                      return (
                        <div
                          key={srvName}
                          className="p-3.5 rounded-2xl border-2 bg-sky-50/70 border-sky-400 shadow-2xs flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-sky-600 text-white">
                                {srv?.category || 'Service'}
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleService(srvName)}
                                className="text-[10px] font-bold text-rose-600 hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                            <h4 className="text-xs font-bold text-navy-950 mb-1">{srvName}</h4>
                            {srv?.desc && <p className="text-[11px] text-slate-600 leading-snug">{srv.desc}</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Pricing & Commercial Scope Configuration */}
              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Primary Pricing Method
                  </label>
                  <select
                    value={pricingMethod}
                    onChange={(e) => setPricingMethod(e.target.value as InteriorPricingMethod)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                  >
                    <option value="Per Square Foot">Per Square Foot</option>
                    <option value="Fixed Price">Fixed Price</option>
                    <option value="Percentage of Project Cost">Percentage of Project Cost</option>
                    <option value="Custom Estimate">Custom Estimate</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Min Project Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={minBudget || ''}
                    onChange={(e) => setMinBudget(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="e.g. 500000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Max Project Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={maxBudget || ''}
                    onChange={(e) => setMaxBudget(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="e.g. 5000000"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Consultation Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={consultationFee || ''}
                    onChange={(e) => setConsultationFee(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="e.g. 2500"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Execution Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-semibold text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={providesMaterials}
                    onChange={(e) => setProvidesMaterials(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>Provides Raw & Finished Materials Procurement</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={providesExecution}
                    onChange={(e) => setProvidesExecution(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>Provides Turnkey On-Site Execution</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={worksWithContractors}
                    onChange={(e) => setWorksWithContractors(e.target.checked)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span>Supports Client's External Contractors</span>
                </label>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 4: PORTFOLIO MANAGEMENT ================= */}
          {currentStep === 4 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="border-b border-slate-100 pb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-black text-navy-950 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-blue-600" />
                    <span>Step E: Portfolio Management</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Upload completed residential, modular kitchen, and commercial transformations with 2D/3D renders.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddProjectModal(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Project</span>
                </button>
              </div>

              {/* Projects Grid */}
              {portfolioProjects.length === 0 ? (
                <div className="p-8 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50">
                  <ImageIcon className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">No portfolio projects added yet</p>
                  <p className="text-[11px] text-slate-500 mt-1 mb-4">
                    Adding past projects boosts your profile credibility during Admin quotation approvals.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddProjectModal(true)}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
                  >
                    Add Your First Portfolio Project
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {portfolioProjects.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between group"
                    >
                      <div>
                        <div className="relative h-44 rounded-xl overflow-hidden mb-3 bg-slate-100">
                          <img
                            src={p.renderImageUrl || p.afterImageUrl}
                            alt={p.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-md bg-navy-950/80 backdrop-blur-md text-white text-[10px] font-bold">
                            {p.category}
                          </span>
                        </div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-black text-navy-950">{p.title}</h4>
                          <button
                            type="button"
                            onClick={() => setPortfolioProjects(portfolioProjects.filter((item) => item.id !== p.id))}
                            className="text-slate-400 hover:text-rose-600 transition"
                            title="Delete Project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{p.location}</span>
                          <span>•</span>
                          <span className="font-mono font-bold text-slate-700">{p.builtUpArea}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-2 line-clamp-2">{p.description}</p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between font-mono">
                        <span>Completed: {p.completionYear}</span>
                        <span className="text-emerald-600 font-bold">Verified Portfolio Entry</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Project Modal */}
              {showAddProjectModal && (
                <div className="fixed inset-0 z-50 bg-navy-950/40 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <h4 className="text-base font-black text-navy-950">Add Portfolio Project</h4>
                      <button onClick={() => setShowAddProjectModal(false)} className="text-slate-400 hover:text-slate-600">
                        ✕
                      </button>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Project Name <span className="text-rose-500">*</span></label>
                        <input
                          type="text"
                          value={newProject.title}
                          onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                          placeholder="e.g. DLF Magnolias Penthouse Interior"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Project Type</label>
                          <select
                            value={newProject.category}
                            onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:border-blue-500"
                          >
                            <option value="Residential Apartment">Residential Apartment</option>
                            <option value="Luxury Villa">Luxury Villa</option>
                            <option value="Duplex / Builder Floor">Duplex / Builder Floor</option>
                            <option value="Modular Kitchen & Bath">Modular Kitchen & Bath</option>
                            <option value="Corporate Office">Corporate Office</option>
                            <option value="Retail Store">Retail Store</option>
                            <option value="Restaurant / Cafe">Restaurant / Cafe</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Built-Up Area <span className="text-rose-500">*</span></label>
                          <input
                            type="text"
                            value={newProject.builtUpArea}
                            onChange={(e) => setNewProject({ ...newProject, builtUpArea: e.target.value })}
                            placeholder="e.g. 2,800 sq.ft"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Location</label>
                          <input
                            type="text"
                            value={newProject.location}
                            onChange={(e) => setNewProject({ ...newProject, location: e.target.value })}
                            placeholder="e.g. Sector 54, Gurugram"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">Completion Year</label>
                          <input
                            type="text"
                            value={newProject.completionYear}
                            onChange={(e) => setNewProject({ ...newProject, completionYear: e.target.value })}
                            placeholder="2025"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">3D Render / Photography Image URL</label>
                        <input
                          type="url"
                          value={newProject.renderImageUrl}
                          onChange={(e) => setNewProject({ ...newProject, renderImageUrl: e.target.value })}
                          placeholder="https://... (image URL)"
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold focus:outline-none focus:border-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">Project Description</label>
                        <textarea
                          rows={2}
                          value={newProject.description}
                          onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                          placeholder="Brief description of materials, finishes, false ceiling, and modular scope..."
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setShowAddProjectModal(false)}
                        className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleAddProject}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                      >
                        Save Project
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* ================= STEP 5: KYC AND DOCUMENT UPLOAD ================= */}
          {currentStep === 5 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-black text-navy-950 flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-sky-600" />
                  <span>Step 5: KYC Verification Documents</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Statutory identity proofs for Directors / Business Owners and official business compliance verification.
                </p>
              </div>

              {/* ================= 1. DIRECTOR / BUSINESS OWNER KYC ================= */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
                  <div>
                    <div className="text-sm font-black text-navy-950 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-sky-600 text-white flex items-center justify-center text-xs font-bold">1</span>
                      <span>Director / Business Owner KYC</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Enter details and upload PAN & Aadhaar for all Directors, Partners, or Business Owners.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddDirector}
                    className="px-3.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-300 text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer shrink-0 self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Add Director / Owner</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {directors.map((dir, idx) => (
                    <div
                      key={dir.id}
                      className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 transition-all shadow-xs space-y-4"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-xs font-extrabold text-navy-950 flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-800 text-[10px] font-black">
                            #{idx + 1}
                          </span>
                          <span>Director / Partner / Owner</span>
                        </span>
                        {directors.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveDirector(dir.id)}
                            className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg transition text-xs font-bold flex items-center gap-1 cursor-pointer"
                            title="Remove this director"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="text-[10px]">Remove</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="sm:col-span-3">
                          <label className="block text-xs font-bold text-slate-700 mb-1">
                            Director / Business Owner Name <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={dir.name}
                            onChange={(e) => handleUpdateDirector(dir.id, { name: e.target.value })}
                            placeholder="Enter full name as per official ID (PAN / Aadhaar)"
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                          />
                        </div>

                        {/* PAN Column */}
                        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                          <label className="block text-xs font-bold text-slate-700">
                            PAN Number <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            maxLength={10}
                            value={dir.panNumber}
                            onChange={(e) =>
                              handleUpdateDirector(dir.id, {
                                panNumber: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10),
                              })
                            }
                            placeholder="10-character PAN (e.g. ABCDE1234F)"
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold uppercase focus:outline-none focus:border-sky-500"
                          />
                          <div className="pt-1">
                            {dir.panFileUrl ? (
                              <div className="flex items-center justify-between gap-1 p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                                <div className="flex items-center gap-1.5 truncate text-[11px] text-emerald-800 font-bold">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  <span className="truncate">{dir.panFileName || 'PAN Attached'}</span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setPreviewDoc({ title: `${dir.name || 'Director'} - PAN Card`, url: dir.panFileUrl })}
                                    className="px-2 py-0.5 rounded bg-sky-100 hover:bg-sky-200 text-sky-800 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
                                  >
                                    <Eye className="w-3 h-3" />
                                    <span>View</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => triggerFileUpload(`dir-pan-${dir.id}`)}
                                    className="text-[10px] text-sky-700 hover:underline font-bold cursor-pointer"
                                  >
                                    Change
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => triggerFileUpload(`dir-pan-${dir.id}`)}
                                className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
                              >
                                <Upload className="w-3 h-3" />
                                <span>Upload PAN Card</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Aadhaar Column */}
                        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-700">
                            Aadhaar Number <span className="text-rose-500">*</span>
                          </label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                            <input
                              type="text"
                              maxLength={12}
                              value={dir.aadharNumber}
                              onChange={(e) =>
                                handleUpdateDirector(dir.id, {
                                  aadharNumber: e.target.value.replace(/\D/g, '').slice(0, 12),
                                })
                              }
                              placeholder="12-digit Aadhaar Number"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold focus:outline-none focus:border-sky-500"
                            />
                            <div>
                              {dir.aadharFileUrl ? (
                                <div className="flex items-center justify-between gap-1 p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                                  <div className="flex items-center gap-1.5 truncate text-[11px] text-emerald-800 font-bold">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    <span className="truncate">{dir.aadharFileName || 'Aadhaar Attached'}</span>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => setPreviewDoc({ title: `${dir.name || 'Director'} - Aadhaar Card`, url: dir.aadharFileUrl })}
                                      className="px-2 py-0.5 rounded bg-sky-100 hover:bg-sky-200 text-sky-800 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
                                    >
                                      <Eye className="w-3 h-3" />
                                      <span>View</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => triggerFileUpload(`dir-aadhar-${dir.id}`)}
                                      className="text-[10px] text-sky-700 hover:underline font-bold cursor-pointer"
                                    >
                                      Change
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => triggerFileUpload(`dir-aadhar-${dir.id}`)}
                                  className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
                                >
                                  <Upload className="w-3 h-3" />
                                  <span>Upload Aadhaar Card</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleAddDirector}
                  className="w-full py-2.5 rounded-xl border border-dashed border-sky-300 bg-sky-50/40 hover:bg-sky-50 text-sky-700 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another Director / Partner / Business Owner</span>
                </button>
              </div>

              {/* ================= 2. BUSINESS VERIFICATION ================= */}
              <div className="space-y-4">
                <div className="pb-2 border-b border-slate-200">
                  <div className="text-sm font-black text-navy-950 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">2</span>
                    <span>Business Verification</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Fill statutory business details and upload official documents column-wise.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Card 1: CIDD Registration */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 transition-all shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-navy-950">Council of Interior Design &amp; Decoration (CIDD)</span>
                      <span className="text-[10px] font-mono text-slate-400">Optional</span>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">CIDD Registration Number</label>
                      <input
                        type="text"
                        value={businessKyc.licenseNumber}
                        onChange={(e) => setBusinessKyc((p) => ({ ...p, licenseNumber: e.target.value.toUpperCase() }))}
                        placeholder="E.G. CIDD/2026/12345"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Registration Certificate Document</label>
                      <div className="flex items-center gap-2">
                        {documents.find((d) => d.id === 'doc-reg')?.fileUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc({ title: 'CIDD Registration Certificate', url: documents.find((d) => d.id === 'doc-reg')!.fileUrl })}
                            className="px-3 py-2 bg-sky-100 hover:bg-sky-200 text-sky-800 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => triggerFileUpload('doc-reg')}
                          className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{documents.find((d) => d.id === 'doc-reg')?.fileUrl ? 'Certificate Attached (Replace)' : 'Upload Registration Certificate'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Company / Firm PAN */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 transition-all shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-navy-950">
                        Company / Firm PAN <span className="text-rose-500">*</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">10 Characters</span>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Firm PAN Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        maxLength={10}
                        value={businessKyc.firmPanNumber}
                        onChange={(e) =>
                          setBusinessKyc((p) => ({
                            ...p,
                            firmPanNumber: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10),
                          }))
                        }
                        placeholder="E.G. ABCDE1234F"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold uppercase focus:outline-none focus:border-sky-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Firm PAN Document <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        {documents.find((d) => d.id === 'doc-pan')?.fileUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc({ title: 'Company / Firm PAN Card', url: documents.find((d) => d.id === 'doc-pan')!.fileUrl })}
                            className="px-3 py-2 bg-sky-100 hover:bg-sky-200 text-sky-800 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => triggerFileUpload('doc-pan')}
                          className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{documents.find((d) => d.id === 'doc-pan')?.fileUrl ? 'Firm PAN Attached (Replace)' : 'Upload Firm PAN Card'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: GST Registration */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 transition-all shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-navy-950">GST Registration (Optional / If Applicable)</span>
                      <span className="text-[10px] font-mono text-slate-400">15 Characters</span>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">GSTIN Number (Optional)</label>
                      <input
                        type="text"
                        maxLength={15}
                        value={businessKyc.gstNumber}
                        onChange={(e) =>
                          setBusinessKyc((p) => ({
                            ...p,
                            gstNumber: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15),
                          }))
                        }
                        placeholder="ENTER GSTIN (OPTIONAL IF EXEMPT)"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono font-bold uppercase focus:outline-none focus:border-sky-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">GST Certificate (Optional)</label>
                      <div className="flex items-center gap-2">
                        {documents.find((d) => d.id === 'doc-gst')?.fileUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc({ title: 'GST Registration Certificate', url: documents.find((d) => d.id === 'doc-gst')!.fileUrl })}
                            className="px-3 py-2 bg-sky-100 hover:bg-sky-200 text-sky-800 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => triggerFileUpload('doc-gst')}
                          className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{documents.find((d) => d.id === 'doc-gst')?.fileUrl ? 'GST Certificate Attached (Replace)' : 'Upload GST Certificate'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Card 4: Business Proof / Firm Registration */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 transition-all shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-navy-950">
                        Business Proof / Firm Registration <span className="text-rose-500">*</span>
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Proof Type <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={businessKyc.businessProofType}
                          onChange={(e) => setBusinessKyc((p) => ({ ...p, businessProofType: e.target.value }))}
                          className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                        >
                          <option value="Certificate of Incorporation">Certificate of Incorporation</option>
                          <option value="MSME / Udyam Certificate">MSME / Udyam Certificate</option>
                          <option value="Shop & Establishment License">Shop & Establishment License</option>
                          <option value="Partnership Deed">Partnership Deed</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Registration / Doc Number</label>
                        <input
                          type="text"
                          value={businessKyc.businessProofNumber}
                          onChange={(e) => setBusinessKyc((p) => ({ ...p, businessProofNumber: e.target.value }))}
                          placeholder="Enter document number"
                          className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">
                        Business Proof Document <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        {documents.find((d) => d.id === 'doc-address')?.fileUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewDoc({ title: 'Business Proof / Firm Registration', url: documents.find((d) => d.id === 'doc-address')!.fileUrl })}
                            className="px-3 py-2 bg-sky-100 hover:bg-sky-200 text-sky-800 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => triggerFileUpload('doc-address')}
                          className="w-full py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{documents.find((d) => d.id === 'doc-address')?.fileUrl ? 'Business Proof Attached (Replace)' : 'Upload Business Proof Document'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 7: STEP G - SERVICE AREAS ================= */}
          {currentStep === 7 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-black text-navy-950 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <span>Step G: Service Areas & Operational Reach</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Define your geographic coverage, operating radius from studio, and consultation modes.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Primary Operational State <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={serviceAreasState.state}
                    onChange={(e) => setServiceAreasState({ ...serviceAreasState, state: e.target.value })}
                    placeholder="e.g. Delhi NCR"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Service Radius (km from office): <strong className="font-mono text-blue-700">{serviceAreasState.serviceRadiusKm} km</strong>
                  </label>
                  <input
                    type="range"
                    min={5}
                    max={150}
                    step={5}
                    value={serviceAreasState.serviceRadiusKm}
                    onChange={(e) => setServiceAreasState({ ...serviceAreasState, serviceRadiusKm: Number(e.target.value) })}
                    className="w-full accent-blue-600 cursor-pointer mt-2"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
                    <span>5 km</span>
                    <span>50 km</span>
                    <span>100 km</span>
                    <span>150 km</span>
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-700">
                      Select Operating Cities / Localities: <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex items-center gap-2 text-[11px] font-bold">
                      <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">{serviceAreasState.primaryCities.length} Selected</span>
                      {serviceAreasState.primaryCities.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setServiceAreasState({ ...serviceAreasState, primaryCities: [], pincodes: '' })}
                          className="text-rose-600 hover:underline cursor-pointer"
                        >
                          Clear All
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Active Coverage Areas */}
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      ✓ ACTIVE COVERAGE AREAS ({serviceAreasState.primaryCities.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {serviceAreasState.primaryCities.map((c) => (
                        <span
                          key={c}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-600 text-white text-xs font-bold"
                        >
                          <MapPin className="w-3 h-3" />
                          <span>{c}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextCities = serviceAreasState.primaryCities.filter((x) => x !== c);
                              const CITY_PINS: Record<string, string> = {
                                'New Delhi': '110001', 'South Delhi': '110017', 'North Delhi': '110007',
                                'Gurugram': '122001', 'Noida': '201301', 'Greater Noida': '201310',
                                'Faridabad': '121001', 'Ghaziabad': '201001', 'Mumbai': '400001',
                                'Pune': '411001', 'Bengaluru': '560001', 'Hyderabad': '500001',
                                'Chennai': '600001', 'Jaipur': '302001', 'Bhopal': '462001',
                              };
                              const nextPins = nextCities.map((ct) => CITY_PINS[ct]).filter(Boolean).join(', ');
                              setServiceAreasState({ ...serviceAreasState, primaryCities: nextCities, pincodes: nextPins });
                            }}
                            className="hover:text-sky-200 cursor-pointer font-black"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* City Dropdown */}
                  <select
                    value=""
                    onChange={(e) => {
                      const c = e.target.value;
                      if (!c || serviceAreasState.primaryCities.includes(c)) return;
                      const nextCities = [...serviceAreasState.primaryCities, c];
                      const CITY_PINS: Record<string, string> = {
                        'New Delhi': '110001', 'South Delhi': '110017', 'North Delhi': '110007',
                        'Gurugram': '122001', 'Noida': '201301', 'Greater Noida': '201310',
                        'Faridabad': '121001', 'Ghaziabad': '201001', 'Mumbai': '400001',
                        'Pune': '411001', 'Bengaluru': '560001', 'Hyderabad': '500001',
                        'Chennai': '600001', 'Jaipur': '302001', 'Bhopal': '462001',
                      };
                      const nextPins = nextCities.map((ct) => CITY_PINS[ct]).filter(Boolean).join(', ');
                      setServiceAreasState({ ...serviceAreasState, primaryCities: nextCities, pincodes: nextPins });
                    }}
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
                  >
                    <option value="">Search &amp; select cities from dropdown (e.g. Jaipur, Delhi, Mumbai)...</option>
                    {cityOptions.map((c) => (
                      <option key={c} value={c} disabled={serviceAreasState.primaryCities.includes(c)}>
                        {c} {serviceAreasState.primaryCities.includes(c) ? '(Selected)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Covered PIN Codes (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={serviceAreasState.pincodes}
                    onChange={(e) => setServiceAreasState({ ...serviceAreasState, pincodes: e.target.value })}
                    placeholder="e.g. 110001, 110016, 122001, 122002, 201301"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-medium focus:outline-none focus:border-blue-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Homeowners searching within these PIN codes will see your verified design center.
                  </p>
                </div>

                <div className="sm:col-span-2 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-black text-navy-950">On-Site Service Availability</div>
                      <div className="text-[11px] text-slate-500">Available for site visits & measurements</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={serviceAreasState.onSiteServiceAvailable}
                        onChange={(e) => setServiceAreasState({ ...serviceAreasState, onSiteServiceAvailable: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-black text-navy-950">Online Consultation Availability</div>
                      <div className="text-[11px] text-slate-500">Available for virtual 2D/3D design reviews</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={serviceAreasState.onlineConsultationAvailable}
                        onChange={(e) => setServiceAreasState({ ...serviceAreasState, onlineConsultationAvailable: e.target.checked })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 6: BANK & CHEQUE DETAILS ================= */}
          {currentStep === 6 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-black text-navy-950">Bank Account for Direct Milestone Escrow Settlements</div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Client funds are deposited in multi-signature escrow tranches and automatically disbursed to this verified bank account upon landowner design phase approvals.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Bank Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Bank Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={bank.bankName}
                    onChange={(e) => setBank({ ...bank, bankName: e.target.value })}
                    placeholder="Type to search Bank (e.g. HDFC, SBI, ICICI, Axis, PNB)..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                {/* Account Type Toggle */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Account Type <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBank({ ...bank, accountType: 'Current' })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        bank.accountType === 'Current'
                          ? 'bg-sky-700 text-white border-sky-800 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Current Account (Firm)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBank({ ...bank, accountType: 'Savings' })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        bank.accountType === 'Savings'
                          ? 'bg-sky-700 text-white border-sky-800 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>Savings Account</span>
                    </button>
                  </div>
                </div>

                {/* Beneficiary Account Holder Name */}
                <div className="sm:col-span-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-bold text-slate-700">
                      Beneficiary Account Holder Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex items-center gap-3 text-[11px] font-bold text-sky-700">
                      <button
                        type="button"
                        onClick={() => business.businessName && setBank({ ...bank, accountHolderName: business.businessName })}
                        className="hover:underline cursor-pointer"
                      >
                        Use Firm Name ({business.businessName || 'Firm'})
                      </button>
                      <button
                        type="button"
                        onClick={() => personal.name && setBank({ ...bank, accountHolderName: personal.name })}
                        className="hover:underline cursor-pointer"
                      >
                        Use Principal Name ({personal.name || 'Principal'})
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={bank.accountHolderName}
                    onChange={(e) => setBank({ ...bank, accountHolderName: e.target.value })}
                    placeholder="As printed on bank records"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                {/* Bank Account Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Bank Account Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={bank.accountNumber}
                    onChange={(e) => setBank({ ...bank, accountNumber: e.target.value.replace(/\D/g, '').slice(0, 18) })}
                    placeholder="Enter bank account number (9-18 digits)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                </div>

                {/* Confirm Account Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Confirm Account Number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={18}
                    value={bank.confirmAccountNumber}
                    onChange={(e) => setBank({ ...bank, confirmAccountNumber: e.target.value.replace(/\D/g, '').slice(0, 18) })}
                    placeholder="Re-enter bank account number"
                    className={`w-full px-3.5 py-2.5 bg-slate-50 border rounded-xl text-xs font-mono font-bold focus:outline-none focus:bg-white ${
                      bank.confirmAccountNumber
                        ? bank.accountNumber === bank.confirmAccountNumber
                          ? 'border-emerald-400 focus:border-emerald-500'
                          : 'border-rose-400 focus:border-rose-500'
                        : 'border-slate-200 focus:border-sky-500'
                    }`}
                  />
                  {bank.confirmAccountNumber && (
                    <p className={`text-[11px] font-bold mt-1 ${bank.accountNumber === bank.confirmAccountNumber ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {bank.accountNumber === bank.confirmAccountNumber ? '✓ Account numbers match' : '✗ Account numbers do not match'}
                    </p>
                  )}
                </div>

                {/* IFSC Code */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    IFSC Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={11}
                    value={bank.ifscCode}
                    onChange={async (e) => {
                      const code = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
                      setBank((prev) => ({ ...prev, ifscCode: code }));
                      if (code.length === 11) {
                        try {
                          const res = await fetch(`https://ifsc.razorpay.com/${code}`);
                          if (res.ok) {
                            const data = await res.json();
                            setBank((prev) => ({
                              ...prev,
                              ifscCode: code,
                              bankName: data.BANK || prev.bankName,
                              branch: [data.BRANCH, data.CITY].filter(Boolean).join(', ') || prev.branch,
                            }));
                            return;
                          }
                        } catch {}
                        const prefixMap: Record<string, string> = {
                          HDFC: 'HDFC Bank',
                          SBIN: 'State Bank of India',
                          ICIC: 'ICICI Bank',
                          UTIB: 'Axis Bank',
                          AXIS: 'Axis Bank',
                          PUNB: 'Punjab National Bank',
                          KKBK: 'Kotak Mahindra Bank',
                          BARB: 'Bank of Baroda',
                          CNRB: 'Canara Bank',
                          IDFB: 'IDFC First Bank',
                          YESB: 'Yes Bank',
                        };
                        const bankGuess = prefixMap[code.slice(0, 4)];
                        if (bankGuess) {
                          setBank((prev) => ({
                            ...prev,
                            ifscCode: code,
                            bankName: bankGuess,
                            branch: prev.branch || `${bankGuess} Main Branch`,
                          }));
                        }
                      }
                    }}
                    placeholder="ENTER 11-DIGIT IFSC CODE (E.G. HDFC0000123)"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold uppercase focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">11-character code from cheque or passbook (Bank &amp; Branch auto-fills)</p>
                </div>

                {/* Branch Name & City */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Branch Name &amp; City
                  </label>
                  <input
                    type="text"
                    value={bank.branch}
                    onChange={(e) => setBank({ ...bank, branch: e.target.value })}
                    placeholder="Enter branch name / location"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 focus:bg-white"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Auto-filled on entering IFSC, or enter manually if needed</p>
                </div>
              </div>

              {/* Cheque Document Proof */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    Cheque Document Proof <span className="text-rose-500">*</span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {documents.find((d) => d.id === 'doc-cheque')?.fileUrl
                      ? `Attached: ${documents.find((d) => d.id === 'doc-cheque')?.fileSize || 'Cheque Uploaded'}`
                      : 'Scanned cheque / passbook'}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {documents.find((d) => d.id === 'doc-cheque')?.fileUrl && (
                    <button
                      type="button"
                      onClick={() => setPreviewDoc({ title: 'Cancelled Cheque / Passbook', url: documents.find((d) => d.id === 'doc-cheque')!.fileUrl })}
                      className="px-3 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-800 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => triggerFileUpload('doc-cheque')}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{documents.find((d) => d.id === 'doc-cheque')?.fileUrl ? 'Replace Cheque' : 'Upload Cheque'}</span>
                  </button>
                </div>
              </div>

              {/* Accept Cheque & Verify Account Details */}
              <label className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-white border border-slate-200 cursor-pointer hover:border-sky-300 transition">
                <input
                  type="checkbox"
                  className="mt-0.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                <div className="text-xs">
                  <span className="font-bold text-navy-950 block">Accept Cheque &amp; Verify Account Details</span>
                  <span className="text-[11px] text-slate-500">
                    I confirm and accept that the attached cheque belongs to this registered practice and all milestone escrow disbursements should be sent to this verified bank account.
                  </span>
                </div>
              </label>
            </motion.div>
          )}

          {/* ================= STEP 8: FINAL REVIEW & SUBMIT ================= */}
          {currentStep === 8 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-black text-navy-950 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-sky-600" />
                    <span>Step 8: Final Review &amp; Submit</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Review your complete profile summary below before dispatching your application for verification.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold self-start sm:self-auto">
                  ✓ Ready for Submission
                </span>
              </div>

              {/* Step-by-Step Review Cards (Steps 1 to 7) */}
              <div className="space-y-4 text-xs">
                {/* Step 1: Personal */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-black text-navy-950 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-sky-600" />
                      <span>Step 1: Personal Details</span>
                    </span>
                    <button type="button" onClick={() => setCurrentStep(1)} className="text-[11px] font-bold text-sky-700 hover:underline cursor-pointer">
                      Edit
                    </button>
                  </div>
                  <div><span className="text-slate-500">Full Name:</span> <strong className="text-slate-900">{personal.name || 'Not provided'}</strong></div>
                  <div><span className="text-slate-500">Mobile:</span> <strong className="font-mono text-slate-900">+91 {personal.phone}</strong></div>
                  <div><span className="text-slate-500">Email:</span> <strong className="text-slate-900">{personal.email || 'Not provided'}</strong></div>
                  <div><span className="text-slate-500">Location:</span> <strong className="text-slate-900">{personal.city}, {personal.state} - {personal.pincode}</strong></div>
                  {documents.find((d) => d.id === 'doc-photo')?.fileUrl && (
                    <div className="pt-1 flex items-center gap-2">
                      <span className="text-slate-500">Profile Photo:</span>
                      <button
                        type="button"
                        onClick={() => setPreviewDoc({ title: 'Profile Photo', url: documents.find((d) => d.id === 'doc-photo')!.fileUrl })}
                        className="px-2 py-0.5 rounded bg-sky-100 hover:bg-sky-200 text-sky-800 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View Photo</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Step 2: Firm Details */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-black text-navy-950 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-sky-600" />
                      <span>Step 2: Firm &amp; Qualifications</span>
                    </span>
                    <button type="button" onClick={() => setCurrentStep(2)} className="text-[11px] font-bold text-sky-700 hover:underline cursor-pointer">
                      Edit
                    </button>
                  </div>
                  <div><span className="text-slate-500">Firm Name:</span> <strong className="text-slate-900">{business.businessName || 'Not provided'}</strong></div>
                  <div><span className="text-slate-500">Entity:</span> <strong className="text-slate-900">{business.businessType} ({business.businessRegistrationType})</strong></div>
                  <div><span className="text-slate-500">Qualification:</span> <strong className="text-slate-900">{qualification.highestQualification} ({qualification.degreeName})</strong></div>
                  <div><span className="text-slate-500">Experience:</span> <strong className="text-slate-900">{qualification.workExperienceYears} Years • Team of {business.teamSize}</strong></div>
                </div>

                {/* Step 3: Services */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-black text-navy-950 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-sky-600" />
                      <span>Step 3: Services Offered</span>
                    </span>
                    <button type="button" onClick={() => setCurrentStep(3)} className="text-[11px] font-bold text-sky-700 hover:underline cursor-pointer">
                      Edit
                    </button>
                  </div>
                  <div><span className="text-slate-500">Selected Services:</span> <strong className="text-sky-700 font-bold">{selectedServices.length} of 23 Services</strong></div>
                  <div className="text-[11px] text-slate-600 line-clamp-2">{selectedServices.join(', ') || 'None selected'}</div>
                  <div><span className="text-slate-500">Pricing Method:</span> <strong className="text-slate-900">{pricingMethod}</strong></div>
                </div>

                {/* Step 4: Portfolio */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-black text-navy-950 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-sky-600" />
                      <span>Step 4: Portfolio Projects</span>
                    </span>
                    <button type="button" onClick={() => setCurrentStep(4)} className="text-[11px] font-bold text-sky-700 hover:underline cursor-pointer">
                      Edit
                    </button>
                  </div>
                  <div><span className="text-slate-500">Projects Added:</span> <strong className="text-slate-900">{portfolioProjects.length} Projects</strong></div>
                  <div className="text-[11px] text-slate-600 line-clamp-2">
                    {portfolioProjects.map((p) => p.title).join(', ') || 'No portfolio projects added yet'}
                  </div>
                </div>

                {/* Step 5: KYC Docs */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-black text-navy-950 flex items-center gap-1.5">
                      <FileCheck2 className="w-3.5 h-3.5 text-sky-600" />
                      <span>Step 5: KYC Verification Docs</span>
                    </span>
                    <button type="button" onClick={() => setCurrentStep(5)} className="text-[11px] font-bold text-sky-700 hover:underline cursor-pointer">
                      Edit
                    </button>
                  </div>
                  <div><span className="text-slate-500">Directors / Owners:</span> <strong className="text-slate-900">{directors.length} Added ({directors.filter((d) => d.name).length} Named)</strong></div>
                  <div><span className="text-slate-500">Firm PAN:</span> <strong className="font-mono text-slate-900">{businessKyc.firmPanNumber || 'Not provided'}</strong></div>
                  <div><span className="text-slate-500">Documents Uploaded:</span> <strong className="text-slate-900">{documents.filter((d) => d.fileUrl && d.fileUrl !== '#').length} of {documents.length}</strong></div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {documents
                      .filter((d) => d.fileUrl && d.fileUrl !== '#')
                      .map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setPreviewDoc({ title: d.title, url: d.fileUrl })}
                          className="px-2 py-0.5 rounded bg-sky-100 hover:bg-sky-200 text-sky-800 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View {d.title.split(' ')[0]}</span>
                        </button>
                      ))}
                  </div>
                </div>

                {/* Step 6: Bank & Cheque */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-black text-navy-950 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-sky-600" />
                      <span>Step 6: Bank &amp; Cheque</span>
                    </span>
                    <button type="button" onClick={() => setCurrentStep(6)} className="text-[11px] font-bold text-sky-700 hover:underline cursor-pointer">
                      Edit
                    </button>
                  </div>
                  <div><span className="text-slate-500">Account Holder:</span> <strong className="text-slate-900">{bank.accountHolderName || 'Not specified'}</strong></div>
                  <div><span className="text-slate-500">Bank &amp; Type:</span> <strong className="text-slate-900">{bank.bankName || 'Not specified'} ({bank.accountType})</strong></div>
                  <div><span className="text-slate-500">IFSC Code:</span> <strong className="font-mono text-slate-900">{bank.ifscCode || 'Not specified'}</strong></div>
                  {documents.find((d) => d.id === 'doc-cheque')?.fileUrl && (
                    <div className="pt-1 flex items-center gap-2">
                      <span className="text-slate-500">Cancelled Cheque:</span>
                      <button
                        type="button"
                        onClick={() => setPreviewDoc({ title: 'Cancelled Cheque', url: documents.find((d) => d.id === 'doc-cheque')!.fileUrl })}
                        className="px-2 py-0.5 rounded bg-sky-100 hover:bg-sky-200 text-sky-800 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View Cheque</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Step 7: Service Areas */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 md:col-span-2">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="font-black text-navy-950 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-sky-600" />
                      <span>Step 7: Service Areas &amp; Reach</span>
                    </span>
                    <button type="button" onClick={() => setCurrentStep(7)} className="text-[11px] font-bold text-sky-700 hover:underline cursor-pointer">
                      Edit
                    </button>
                  </div>
                  <div><span className="text-slate-500">Service Radius:</span> <strong className="text-slate-900">{serviceAreasState.serviceRadiusKm} km</strong></div>
                  <div><span className="text-slate-500">Operating Cities:</span> <strong className="text-slate-900">{serviceAreasState.primaryCities.join(', ') || 'None selected'}</strong></div>
                </div>
              </div>

              {/* Selected Services Tags */}
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-2 text-xs">
                <div className="font-bold text-navy-950">Active Services to be Displayed on BuildGhar:</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedServices.map((s) => (
                    <span key={s} className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800 text-[11px] font-bold">
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Accuracy & Code of Conduct Declaration */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3 text-xs">
                <label className="flex items-start gap-2.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={declarationAgreed}
                    onChange={(e) => setDeclarationAgreed(e.target.checked)}
                    className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                  />
                  <span>
                    I hereby declare that all submitted personal details, business entity credentials, professional certifications, and past project representations are truthful and accurate. I agree to comply with the BuildGhar Professional Code of Conduct, Centralized Admin Mediation & Milestone Escrow Terms.
                  </span>
                </label>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-navy-950 flex items-center gap-3">
                <Clock className="w-5 h-5 text-blue-600 shrink-0" />
                <span>
                  Our Operations Governance Desk reviews submitted applications within <strong>24 to 48 hours</strong>. You can monitor review progress on your status tracker anytime.
                </span>
              </div>
            </motion.div>
          )}

          {/* ---------------- NAVIGATION BUTTONS FOOTER ---------------- */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep - 1)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Previous Step</span>
              </button>
            ) : (
              <div />
            )}

            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep + 1)}
                className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold transition flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <span>Continue to Step {currentStep + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="px-7 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-black transition flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Submit Profile for Verification</span>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Document / Image Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4" onClick={() => setPreviewDoc(null)}>
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-sm font-black text-navy-950">{previewDoc.title}</h4>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="max-h-[70vh] overflow-auto rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2">
              {previewDoc.url.startsWith('data:image') || /\.(png|jpe?g|webp|gif)$/i.test(previewDoc.url) ? (
                <img src={previewDoc.url} alt={previewDoc.title} className="max-h-[65vh] w-auto rounded-xl object-contain" />
              ) : (
                <iframe src={previewDoc.url} title={previewDoc.title} className="w-full h-[65vh] rounded-xl border-0" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
