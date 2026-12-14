import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface IndustryTemplate {
  id: string;
  name: string;
  badge: string;
  description: string;
  brandData: Partial<BrandSettings>;
}

export interface BrandSettings {
  // Identity
  companyName: string;
  shortName: string;
  slogan: string;
  subtitle: string;
  foundedYear: string;
  registrationNumber: string;
  taxId: string;
  licenseNumber: string;
  certifications: string;
  industryCategory: string;
  websiteUrl: string;

  // Visuals & Styling
  logoUrl: string;
  logoDarkUrl: string;
  faviconUrl: string;
  primaryColor: string; // e.g. '#F26A36'
  secondaryColor: string; // e.g. '#3B82F6'
  accentGradient: string;
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  
  // Contact & Office
  hqAddress: string;
  city: string;
  country: string;
  region: string;
  postalCode: string;
  primaryEmail: string;
  secondaryEmail: string;
  dispatchEmails: string; // Comma separated for all form dispatches
  phone1: string;
  phone2: string;
  phone3?: string;
  whatsappNumber: string;
  whatsappNumber2?: string;
  developerName?: string;
  workingHours: string;
  mapEmbedUrl: string;

  // Financial & Regional Defaults
  defaultCurrency: string;
  baseCostPerSqmXaf: number;
  measurementUnit: 'm2' | 'sqft';
  defaultContingencyRate: number;
  defaultContractorMargin: number;

  // Social Channels & Sharing Links
  linkedinUrl: string;
  twitterUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
  pinterestUrl: string;
  whatsappUrl: string;
  enableSocialSharing: boolean;
  shareHeadline: string;

  // AI Assistant Personalization
  aiAssistantName: string;
  aiAssistantTitle: string;
  aiWelcomeMessage: string;
  aiSystemInstruction: string;

  // Legal & Terms
  termsComplianceTitle: string;
  termsBodySummary: string;
  securityEquationFormula: string;
  securityEquationSolution: string;
}

export const DEFAULT_BRAND_SETTINGS: BrandSettings = {
  companyName: 'KRR GROUP',
  shortName: 'KRR',
  slogan: "Building Cameroon's Future Through Engineering Excellence",
  subtitle: 'Civil Engineering, Infrastructure & Turnkey EPC • Yaoundé, Cameroon',
  foundedYear: '2012',
  registrationNumber: 'RC/YAO/2026/B/891',
  taxId: 'M051214002931K',
  licenseNumber: 'MINTP/CAT-A/2026/0442',
  certifications: 'ISO 9001:2015 Quality Management • ISO 45001:2018 Safety • MINTP License A1',
  industryCategory: 'Civil Engineering & Infrastructure EPC',
  websiteUrl: 'https://krrgroup.online',

  logoUrl: '',
  logoDarkUrl: '',
  faviconUrl: '',
  primaryColor: '#F26A36',
  secondaryColor: '#3B82F6',
  accentGradient: 'from-[#F26A36] to-[#FF8C5A]',
  borderRadius: 'xl',

  hqAddress: 'Mbankolo Hilltop Road, Bastos Zone, Yaoundé, Cameroon',
  city: 'Yaoundé',
  country: 'Cameroon',
  region: 'Central Africa',
  postalCode: 'BP 1422 Yaoundé',
  primaryEmail: 'madecccons@gmail.com',
  secondaryEmail: 'Infomadeccconstruction@gmail.com',
  dispatchEmails: 'madecccons@gmail.com, Infomadeccconstruction@gmail.com, kreboya603@gmail.com, notifications@krrgroup.online',
  phone1: '+237 671 063 511',
  phone2: '+237 683 316 486',
  phone3: '+237 640 194 505',
  whatsappNumber: '+237 683 316 486',
  whatsappNumber2: '+237 671 063 511',
  developerName: 'Kasah Rodrick Reboya',
  workingHours: 'Mon - Fri: 07:30 - 18:30 | Sat: 08:00 - 14:00',
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127357.29133857393!2d11.4542!3d3.8480!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x108bcf7a309a7977%3A0x7f457ff5c20cb127!2sYaounde%2C%20Cameroon!5e0!3m2!1sen!2scm!4v1680000000000!5m2!1sen!2scm',

  defaultCurrency: 'XAF',
  baseCostPerSqmXaf: 450000,
  measurementUnit: 'm2',
  defaultContingencyRate: 8,
  defaultContractorMargin: 12,

  linkedinUrl: 'https://linkedin.com/company/krr-group',
  twitterUrl: 'https://twitter.com/krrgroup',
  facebookUrl: 'https://facebook.com/krrgroup',
  instagramUrl: 'https://instagram.com/krrgroup',
  youtubeUrl: 'https://youtube.com/@krrgroup',
  tiktokUrl: 'https://tiktok.com/@krrgroup',
  pinterestUrl: 'https://pinterest.com/krrgroup',
  whatsappUrl: 'https://wa.me/237683316486',
  enableSocialSharing: true,
  shareHeadline: 'KRR Group - Premier Civil Engineering & Infrastructure in Cameroon',

  aiAssistantName: 'KRR Bot',
  aiAssistantTitle: 'Chief AI Structural Advisory System',
  aiWelcomeMessage: 'Welcome to KRR Group Command Portal. How may I assist your engineering, tender, or project calculation needs today?',
  aiSystemInstruction: "You are the official Senior Technical Consultant for KRR Group. You assist clients with civil engineering, structural calculations, tender qualifications, and geotechnical insights in Cameroon and internationally.",

  termsComplianceTitle: 'KRR GROUP ENGINEERING & ETHICAL GOVERNANCE',
  termsBodySummary: 'All structural submissions, BOQs, and bids adhere strictly to FIDIC Red Book, ISO 45001 safety mandates, and anti-corruption audit integrity standards.',
  securityEquationFormula: '2x + 8x - 8 = 12',
  securityEquationSolution: '2'
};

export const INDUSTRY_PRESETS: IndustryTemplate[] = [
  {
    id: 'heavy_civil',
    name: 'Heavy Civil & Mega Infrastructure',
    badge: '🏗️ Mega Projects',
    description: 'Specialized for large-scale bridge builders, highway contractors, airport expansions, and deep piling works.',
    brandData: {
      companyName: 'VANGUARD CIVIL EPC',
      shortName: 'VANGUARD',
      slogan: 'Engineered Precision Across Continents',
      subtitle: 'Heavy Infrastructure & Earthworks • Civil Command',
      industryCategory: 'Heavy Civil Engineering & Transportation Infrastructure',
      primaryColor: '#F26A36',
      secondaryColor: '#0284C7',
      defaultCurrency: 'XAF',
      baseCostPerSqmXaf: 520000,
      aiAssistantName: 'Vanguard AI',
      aiAssistantTitle: 'Heavy Civil Advisory Assistant'
    }
  },
  {
    id: 'commercial_realestate',
    name: 'Luxury Towers & Commercial Real Estate',
    badge: '🏢 High-Rise & BIM',
    description: 'Engineered for luxury residential developers, corporate glass towers, mixed-use complexes, and smart architectural projects.',
    brandData: {
      companyName: 'HORIZON TOWER & RESIDENCES',
      shortName: 'HORIZON',
      slogan: 'Architectural Elegance & High-Altitude Structural Innovation',
      subtitle: 'Luxury Commercial & Residential Developers',
      industryCategory: 'High-Rise Construction & Real Estate Development',
      primaryColor: '#2563EB',
      secondaryColor: '#D97706',
      defaultCurrency: 'USD',
      baseCostPerSqmXaf: 750000,
      aiAssistantName: 'Horizon Bot',
      aiAssistantTitle: 'Architectural Concierge AI'
    }
  },
  {
    id: 'renewable_energy',
    name: 'Renewable Energy & Solar EPC Group',
    badge: '⚡ Clean Tech & Power',
    description: 'Tailored for solar farm developers, hydroelectric plants, micro-grid installations, and clean energy engineering.',
    brandData: {
      companyName: 'HELIOS POWER & INFRASTRUCTURE',
      shortName: 'HELIOS',
      slogan: 'Energizing Africa with Clean, Resilient Grid Solutions',
      subtitle: 'Photovoltaic & Hydro Infrastructure EPC',
      industryCategory: 'Renewable Energy & Substation Engineering',
      primaryColor: '#059669',
      secondaryColor: '#EAB308',
      defaultCurrency: 'EUR',
      baseCostPerSqmXaf: 380000,
      aiAssistantName: 'Helios AI',
      aiAssistantTitle: 'Clean Energy & Grid Advisor'
    }
  },
  {
    id: 'maritime_logistics',
    name: 'Marine, Port Logistics & Seaport EPC',
    badge: '⚓ Deep Seaports',
    description: 'Designed for maritime contractors, quay wall construction, coastal protection, dredging, and cold logistics hubs.',
    brandData: {
      companyName: 'ATLANTIC SEAPORT INFRASTRUCTURE',
      shortName: 'ATLANTIC',
      slogan: 'Connecting Global Trade through Resilient Maritime Engineering',
      subtitle: 'Deep Seaport & Coastal Infrastructure EPC',
      industryCategory: 'Maritime & Harbor Construction',
      primaryColor: '#0284C7',
      secondaryColor: '#0D9488',
      defaultCurrency: 'XAF',
      baseCostPerSqmXaf: 680000,
      aiAssistantName: 'Atlantic Navigator',
      aiAssistantTitle: 'Maritime Operations Assistant'
    }
  },
  {
    id: 'road_bridge',
    name: 'Trans-National Highways & Road Contractors',
    badge: '🛣️ Roads & Pavements',
    description: 'Engineered for asphalt pavement companies, interchange construction, toll gate facilities, and culvert drainage.',
    brandData: {
      companyName: 'TRANS-CONTINENTAL HIGHWAYS GROUP',
      shortName: 'TCH',
      slogan: 'Paving the Arteries of Modern African Commerce',
      subtitle: 'Roadways, Overpasses & Geotechnical Engineering',
      industryCategory: 'Highway & Bridge Infrastructure',
      primaryColor: '#D97706',
      secondaryColor: '#475569',
      defaultCurrency: 'XAF',
      baseCostPerSqmXaf: 320000,
      aiAssistantName: 'TCH Engineer AI',
      aiAssistantTitle: 'Roadway Logistics Assistant'
    }
  },
  {
    id: 'school_academy',
    name: 'Academic & School Management Institute',
    badge: '🎓 School & Campus',
    description: 'Complete white-label setup for Polytechnics, Engineering Academies, High Schools, and Training Institutes.',
    brandData: {
      companyName: 'KRR ENGINEERING ACADEMY',
      shortName: 'KRR ACADEMY',
      slogan: 'Educating Next-Generation Civil Engineers & Technical Leaders',
      subtitle: 'Polytechnic & Civil Engineering Institute • Yaoundé, Cameroon',
      industryCategory: 'Higher Education & Technical Academy',
      primaryColor: '#0284C7',
      secondaryColor: '#F26A36',
      defaultCurrency: 'XAF',
      aiAssistantName: 'Academic Advisor AI',
      aiAssistantTitle: 'Admissions & Student Support Assistant'
    }
  }
];

interface BrandContextType {
  brand: BrandSettings;
  updateBrand: (newSettings: Partial<BrandSettings>) => Promise<boolean>;
  saveBrandToFirestore: (overrideSettings?: Partial<BrandSettings>) => Promise<boolean>;
  applyIndustryPreset: (presetId: string) => Promise<boolean>;
  resetToDefaults: () => Promise<boolean>;
  exportBrandConfigJson: () => void;
  importBrandConfigJson: (jsonString: string) => Promise<{ success: boolean; error?: string }>;
  isLoading: boolean;
  isSaving: boolean;
}

const BrandContext = createContext<BrandContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'krr_brand_settings_v2';
const FIRESTORE_COLLECTION = 'site_settings';
const FIRESTORE_DOC_ID = 'company_branding';

export const BrandProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [brand, setBrand] = useState<BrandSettings>(() => {
    // 1. Initial hydration from localStorage
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        return { ...DEFAULT_BRAND_SETTINGS, ...JSON.parse(cached) };
      }
    } catch (e) {
      console.warn('Could not read brand settings from localStorage:', e);
    }
    return DEFAULT_BRAND_SETTINGS;
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // 2. Fetch latest brand configuration from Firestore on boot
  useEffect(() => {
    let isMounted = true;
    const fetchRemoteBrand = async () => {
      try {
        if (db) {
          const brandDocRef = doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
          const snap = await getDoc(brandDocRef);
          if (snap.exists() && isMounted) {
            const remoteData = snap.data() as Partial<BrandSettings>;
            const merged = { ...DEFAULT_BRAND_SETTINGS, ...remoteData };
            setBrand(merged);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
          }
        }
      } catch (err) {
        console.warn('Brand Firestore sync notice:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchRemoteBrand();
    return () => {
      isMounted = false;
    };
  }, []);

  // Update brand settings and persist
  const updateBrand = async (newSettings: Partial<BrandSettings>): Promise<boolean> => {
    const updated = { ...brand, ...newSettings };
    setBrand(updated);
    setIsSaving(true);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      if (db) {
        const brandDocRef = doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
        await setDoc(brandDocRef, updated, { merge: true });
      }
      return true;
    } catch (err) {
      console.error('Failed to save brand settings:', err);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const saveBrandToFirestore = async (overrideSettings?: Partial<BrandSettings>): Promise<boolean> => {
    return await updateBrand(overrideSettings || {});
  };

  // Apply one-click industry preset
  const applyIndustryPreset = async (presetId: string): Promise<boolean> => {
    const preset = INDUSTRY_PRESETS.find(p => p.id === presetId);
    if (!preset) return false;
    return await updateBrand(preset.brandData);
  };

  // Reset to default
  const resetToDefaults = async (): Promise<boolean> => {
    setBrand(DEFAULT_BRAND_SETTINGS);
    setIsSaving(true);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_BRAND_SETTINGS));
      if (db) {
        const brandDocRef = doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
        await setDoc(brandDocRef, DEFAULT_BRAND_SETTINGS);
      }
      return true;
    } catch (err) {
      console.error('Failed to reset brand settings:', err);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Export brand config as JSON file
  const exportBrandConfigJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(brand, null, 2));
    const downloadAnchor = document.createElement('a');
    const filename = `${brand.shortName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_brand_config_${new Date().toISOString().slice(0, 10)}.json`;
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import brand config from JSON
  const importBrandConfigJson = async (jsonString: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const parsed = JSON.parse(jsonString);
      if (typeof parsed !== 'object' || !parsed.companyName) {
        return { success: false, error: 'Invalid configuration file: Missing companyName attribute.' };
      }
      const merged = { ...DEFAULT_BRAND_SETTINGS, ...parsed };
      await updateBrand(merged);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'JSON Parsing Error' };
    }
  };

  return (
    <BrandContext.Provider
      value={{
        brand,
        updateBrand,
        saveBrandToFirestore,
        applyIndustryPreset,
        resetToDefaults,
        exportBrandConfigJson,
        importBrandConfigJson,
        isLoading,
        isSaving
      }}
    >
      {children}
    </BrandContext.Provider>
  );
};

export const useBrand = () => {
  const context = useContext(BrandContext);
  if (!context) {
    throw new Error('useBrand must be used within a BrandProvider');
  }
  return context;
};
