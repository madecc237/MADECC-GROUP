import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  Save, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  Video, 
  Image as ImageIcon, 
  Plus, 
  Trash2, 
  ShieldAlert,
  Edit3,
  Building2,
  FileText,
  Calculator,
  Calendar,
  HelpCircle,
  Briefcase,
  BookOpen,
  Mail,
  MapPin,
  Award,
  Layers,
  Phone,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Info
} from 'lucide-react';
import { db } from '../../services/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { uploadConstructionFile } from '../../services/api';
import { HeroSlide } from '../HeroSlider';
import { MediaUploadPreview } from './MediaUploadPreview';

type CustomizerTab = 
  | 'home'
  | 'about'
  | 'projects'
  | 'tenders'
  | 'virtual_budget'
  | 'request_quote'
  | 'consultation'
  | 'faq'
  | 'blog'
  | 'careers'
  | 'contact';

export const WebsiteCustomizerAdmin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('home');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingAsset, setUploadingAsset] = useState<string | null>(null);

  // 1. HOME CONTENT
  const [homeData, setHomeData] = useState({
    heroTitle: 'STRUCTURAL EXECUTION AT SCALE',
    heroParagraph: "Central Africa's leading engineering firm for complex infrastructure, industrial towers, and high-modernity residential complexes.",
    stat1_val: '450+',
    stat1_lbl: 'Sites Completed',
    stat2_val: '142',
    stat2_lbl: 'Active Engineers',
    stat3_val: '2.5B XAF',
    stat3_lbl: 'Capital Managed',
    stat4_val: '99.4%',
    stat4_lbl: 'Safety Index',
    ctaTitle: 'Ready to Execute Your Next Mega-Structure?',
    ctaSubtitle: 'Contact our Headquarters in Yaoundé Bastos or schedule an on-site field review with our Chief Structural Engineer.',
    ctaButtonText: 'Request a Project Quote',
    ctaButtonLink: '/request-quote'
  });

  const [slides, setSlides] = useState<HeroSlide[]>([
    {
      id: 'slide-1',
      type: 'video',
      mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-construction-site-at-sunset-41666-large.mp4',
      posterUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=2000',
      tagline: "CENTRAL AFRICA'S CIVIL ENGINEERING COMMAND",
      title: 'STRUCTURAL EXECUTION AT SCALE',
      highlightWord: 'EXECUTION',
      paragraph: "Central Africa's leading engineering firm for complex infrastructure, industrial towers, and high-modernity residential complexes.",
      primaryCtaText: 'Request a Quote',
      primaryCtaLink: '/request-quote',
      secondaryCtaText: 'Virtual Budget',
      secondaryCtaLink: '/virtual-budget',
      statBadge: '99.4% Safety Index • ISO 45001'
    },
    {
      id: 'slide-2',
      type: 'image',
      mediaUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=2000',
      tagline: "MEGA INFRASTRUCTURE & BRIDGES",
      title: 'PRECISION CIVIL ENGINEERING',
      highlightWord: 'PRECISION',
      paragraph: 'Designing deep pile foundations, highway interchanges, and maritime deep seaport hubs under FIDIC governance.',
      primaryCtaText: 'Open Tenders',
      primaryCtaLink: '/tenders',
      secondaryCtaText: 'Consultation',
      secondaryCtaLink: '/schedule-consultation',
      statBadge: '450+ Verified Works'
    }
  ]);

  // 2. ABOUT CONTENT
  const [aboutData, setAboutData] = useState({
    eyebrow: 'Corporate Identity & Legacy',
    heading: 'LEGACY OF STRUCTURAL INTEGRITY',
    highlightWord: 'INTEGRITY',
    narrative: "Founded in 2012, KRR GROUP has evolved from a local consulting firm into Central Africa's premier engineering and construction powerhouse.",
    vision: "To be the definitive catalyst for architectural modernization across the African continent, delivering infrastructure that stands as a testament to engineering excellence, safety, and aesthetic brilliance.",
    yearsExperience: '14+',
    experienceLabel: 'Years Enterprise Engineering',
    pillar1_title: 'Mathematical Precision',
    pillar1_desc: 'Exact finite element modeling (FEM) and seismic load calculations in every blueprint.',
    pillar2_title: 'Empowered Community',
    pillar2_desc: 'Building inclusive structures and training local Central African engineers to Eurocode standards.',
    pillar3_title: 'Zero-Harm HSE Safety',
    pillar3_desc: 'Rigorous ISO 45001 safety governance across 100% of our active structural sites.',
    pillar4_title: 'Eco-Green Materials',
    pillar4_desc: 'LEED & BREEAM certified pozzolanic low-carbon concrete mixes minimizing environmental footprint.'
  });

  // 3. PROJECTS / PORTFOLIO CONTENT
  const [projectsData, setProjectsData] = useState({
    headerTag: 'Engineering Portfolio',
    heading: 'LANDMARK CIVIL WORKS & HIGH-RISES',
    subtitle: 'Explore our track record of skyscraper superstructures, logistics terminals, and residential developments across Cameroon and CEMAC zone.',
    metricSites: '450+ Completed',
    metricPoured: '850,000 m³ Concrete Poured',
    metricSafety: '1.2M Safe Man-Hours'
  });

  // 4. TENDERS & RFPS CONTENT
  const [tendersData, setTendersData] = useState({
    headerTag: 'Procurement & Contractor Portal',
    heading: 'OPEN TENDERS & REQUESTS FOR PROPOSALS',
    subtitle: 'Transparent procurement packages for vetted subcontractors, heavy material suppliers, and specialized engineering partners.',
    policyNotice: 'All submissions require a valid Bank Guarantee (Caution de Soumission) and verifiable registration with the Cameroon Ministry of Public Works (MINTP).',
    activeCount: '4 Active Packages',
    submissionEmail: 'kreboya603@gmail.com'
  });

  // 5. VIRTUAL BUDGET MODELER CONTENT
  const [virtualBudgetData, setVirtualBudgetData] = useState({
    headerTag: 'Parametric Estimator',
    heading: 'VIRTUAL BUDGET MODELER',
    subtitle: 'Instant parametric cost estimation powered by Central African civil engineering rate indexes and CSI MasterFormat standards.',
    baseRateResidential: 280000,
    baseRateCommercial: 420000,
    baseRateIndustrial: 350000,
    baseRateInfrastructure: 650000,
    baseRateSkyscraper: 850000,
    disclaimer: 'Calculations represent conceptual preliminary cost indicators. Final binding bids require geotechnical borehole reports, topographical CAD plans, and formal BOQ verification.'
  });

  // 6. REQUEST A QUOTE CONTENT
  const [requestQuoteData, setRequestQuoteData] = useState({
    headerTag: 'Formal Procurement',
    heading: 'REQUEST A DETAILED PROJECT QUOTE',
    subtitle: 'Upload your architectural blueprints, site CAD files, or preliminary specifications for a verified Bill of Quantities (BOQ) audit within 48 hours.',
    turnaroundTime: '24 to 48 Hours Guaranteed Response',
    ndaCommitment: 'Strict Non-Disclosure Agreement (NDA) automatically applies to all uploaded files.'
  });

  // 7. CONSULTATION CONTENT
  const [consultationData, setConsultationData] = useState({
    headerTag: 'Technical Advisory Desk',
    heading: 'SCHEDULE TECHNICAL CONSULTATION',
    subtitle: 'Book a strategic advisory session with our registered Chief Civil Engineers, Geotechnical Auditors, or Senior Project Managers.',
    meetingDuration: '45-Minute Strategic Deep-Dive',
    officeLocations: 'Yaoundé Headquarters (Bastos), Douala Hub, Kribi Port, or Encrypted Video Call',
    advisoryFee: 'Complimentary for Qualified Enterprise & Institutional Projects'
  });

  // 8. TECHNICAL FAQ CONTENT
  const [faqData, setFaqData] = useState({
    headerTag: 'Engineering Knowledge Base',
    heading: 'TECHNICAL & REGULATORY FAQ',
    subtitle: 'Expert answers on soil mechanical boring, seismic FEM simulations, FIDIC contract models, and public-private partnership (PPP) frameworks.',
    promptQuestionText: 'Have a specific structural challenge? Submit a question directly to our engineering division for an official response within 24 hours.'
  });

  // 9. BLOG CONTENT
  const [blogData, setBlogData] = useState({
    headerTag: 'Civil Insights & Research',
    heading: 'BUILT INTELLIGENCE BLOG',
    subtitle: 'Thought leadership, structural case studies, and engineering briefs on the modernization of Central African infrastructure.',
    newsletterHeading: 'SUBSCRIBE TO THE WEEKLY CIVIL BRIEF',
    newsletterText: 'Receive exclusive architectural blueprints analyses, material inflation indices, and tender alerts directly in your inbox.'
  });

  // 10. CAREERS CONTENT
  const [careersData, setCareersData] = useState({
    headerTag: 'Human Capital Roster',
    heading: 'JOIN THE ENGINEERING COMMAND',
    subtitle: 'Build monumental infrastructure alongside Central Africa’s foremost civil architects, geotechnical specialists, and project commanders.',
    perk1: 'Competitive CEMAC & International Salary Benchmarks',
    perk2: 'Health, Family & Comprehensive Site Insurance Coverage',
    perk3: 'Eurocode & FIDIC Professional Certification Support',
    perk4: 'High-Impact Landmark Skyscraper Projects'
  });

  // 11. CONTACT CONTENT
  const [contactData, setContactData] = useState({
    headerTag: 'Direct Operations Liaison',
    heading: 'CONNECT WITH HEADQUARTERS',
    subtitle: 'Reach out to our executive command, project dispatchers, or regional logistics hubs across Cameroon.',
    address: 'Central District, Bastos Tower 2, Mbankolo, Yaoundé, Cameroon',
    emergencyPhone: '+237 671 063 511',
    officePhone: '+237 222 201 450',
    primaryEmail: 'kreboya603@gmail.com',
    secondaryEmail: 'notifications@krrgroup.online',
    workingHours: 'Monday - Friday: 07:30 - 18:00 | Saturday: 08:00 - 13:00 (Site Operations 24/7)',
    mapEmbedUrl: 'https://maps.google.com/maps?q=Yaounde,Cameroon&t=&z=13&ie=UTF8&iwloc=&output=embed'
  });

  // Load all configurations from Firestore
  useEffect(() => {
    const loadAllSiteContent = async () => {
      try {
        const pages = [
          'homepage',
          'hero_slides',
          'about',
          'portfolio',
          'tenders',
          'virtual_budget',
          'request_quote',
          'consultation',
          'faq',
          'blog',
          'careers',
          'contact'
        ];

        for (const p of pages) {
          const snap = await getDoc(doc(db, 'siteContent', p));
          if (snap.exists()) {
            const data = snap.data();
            const content = data.contentData || data;
            if (p === 'homepage' && content) setHomeData(prev => ({ ...prev, ...content }));
            if (p === 'hero_slides' && data.slides) setSlides(data.slides);
            if (p === 'about' && content) setAboutData(prev => ({ ...prev, ...content }));
            if (p === 'portfolio' && content) setProjectsData(prev => ({ ...prev, ...content }));
            if (p === 'tenders' && content) setTendersData(prev => ({ ...prev, ...content }));
            if (p === 'virtual_budget' && content) setVirtualBudgetData(prev => ({ ...prev, ...content }));
            if (p === 'request_quote' && content) setRequestQuoteData(prev => ({ ...prev, ...content }));
            if (p === 'consultation' && content) setConsultationData(prev => ({ ...prev, ...content }));
            if (p === 'faq' && content) setFaqData(prev => ({ ...prev, ...content }));
            if (p === 'blog' && content) setBlogData(prev => ({ ...prev, ...content }));
            if (p === 'careers' && content) setCareersData(prev => ({ ...prev, ...content }));
            if (p === 'contact' && content) setContactData(prev => ({ ...prev, ...content }));
          }
        }
      } catch (err) {
        console.warn('Site content initial load fallback:', err);
      }
    };

    loadAllSiteContent();
  }, []);

  const handleSaveAll = async () => {
    setIsSaving(true);
    try {
      // Save every section
      await setDoc(doc(db, 'siteContent', 'homepage'), { contentData: homeData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'hero_slides'), { slides, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'about'), { contentData: aboutData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'portfolio'), { contentData: projectsData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'tenders'), { contentData: tendersData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'virtual_budget'), { contentData: virtualBudgetData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'request_quote'), { contentData: requestQuoteData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'consultation'), { contentData: consultationData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'faq'), { contentData: faqData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'blog'), { contentData: blogData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'careers'), { contentData: careersData, updatedAt: new Date().toISOString() }, { merge: true });
      await setDoc(doc(db, 'siteContent', 'contact'), { contentData: contactData, updatedAt: new Date().toISOString() }, { merge: true });

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error saving site content:', err);
      alert(`Failed to save changes: ${err.message || err}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, setter: (url: string) => void, idKey: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAsset(idKey);
    try {
      const res = await uploadConstructionFile(file, 'site_customizer');
      setter(res.downloadUrl);
    } catch (err) {
      console.error(err);
      alert('Upload failed. Please check network connection.');
    } finally {
      setUploadingAsset(null);
    }
  };

  const tabs: { id: CustomizerTab; label: string; icon: any; path: string }[] = [
    { id: 'home', label: 'Home Page', icon: Globe, path: '/' },
    { id: 'about', label: 'About Us', icon: Building2, path: '/about' },
    { id: 'projects', label: 'Portfolio & Projects', icon: Briefcase, path: '/projects' },
    { id: 'tenders', label: 'Tenders & RFPs', icon: Layers, path: '/tenders' },
    { id: 'virtual_budget', label: 'Virtual Budget', icon: Calculator, path: '/virtual-budget' },
    { id: 'request_quote', label: 'Request Quote', icon: FileText, path: '/request-quote' },
    { id: 'consultation', label: 'Schedule Consultation', icon: Calendar, path: '/schedule-consultation' },
    { id: 'faq', label: 'Technical FAQ', icon: HelpCircle, path: '/faq' },
    { id: 'blog', label: 'Blog & Insights', icon: BookOpen, path: '/blog' },
    { id: 'careers', label: 'Careers', icon: Award, path: '/careers' },
    { id: 'contact', label: 'Contact & Map', icon: MapPin, path: '/contact' },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner with Quick Publish */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37] shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F26A36]/10 text-[#F26A36] flex items-center justify-center">
            <Globe size={28} />
          </div>
          <div>
            <h2 className="text-xl font-black uppercase text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              Website Universal Customizer & Publisher
              <span className="text-[10px] bg-[#F26A36]/10 text-[#F26A36] px-2.5 py-1 rounded-full font-black">
                Production Ready
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live instant editing for all 11 public pages, hero carousels, rate indices, SMTP dispatch targets, and corporate identity.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleSaveAll}
            disabled={isSaving}
            className="w-full sm:w-auto px-6 py-3.5 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#F26A36]/20 disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                Publishing to Firestore...
              </>
            ) : saveSuccess ? (
              <>
                <CheckCircle2 size={16} />
                Published to Live App!
              </>
            ) : (
              <>
                <Save size={16} />
                Publish All Pages
              </>
            )}
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {tabs.map(t => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 whitespace-nowrap transition-all border ${
                isActive 
                  ? 'bg-[#F26A36] text-white border-[#F26A36] shadow-lg shadow-[#F26A36]/20' 
                  : 'bg-white dark:bg-[#161920] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-[#262B37] hover:border-[#F26A36]'
              }`}
            >
              <Icon size={16} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main Tab Content Panel */}
      <div className="bg-white dark:bg-[#161920] p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-[#262B37] space-y-8 shadow-xl">
        
        {/* 1. HOME CUSTOMIZATION */}
        {activeTab === 'home' && (
          <div className="space-y-8">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="text-[#F26A36]" size={18} />
                Home Page Configuration & Multi-Slide Hero
              </h3>
              <p className="text-xs text-slate-500">Edit homepage slides, statistics counter metrics, and call-to-action sections.</p>
            </div>

            {/* Slides Editor */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-widest text-[#F26A36]">
                  Active Hero Carousel Slides ({slides.length})
                </h4>
                <button
                  onClick={() => {
                    const newSlide: HeroSlide = {
                      id: `slide-${Date.now()}`,
                      type: 'image',
                      mediaUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=2000',
                      tagline: 'HIGH-PRECISION ENGINEERING',
                      title: 'STRUCTURAL SUPREMACY',
                      highlightWord: 'SUPREMACY',
                      paragraph: 'Engineered with Eurocode and FIDIC adherence across Central Africa.',
                      primaryCtaText: 'Request a Quote',
                      primaryCtaLink: '/request-quote',
                      secondaryCtaText: 'Virtual Budget',
                      secondaryCtaLink: '/virtual-budget',
                      statBadge: 'ISO 9001 • ISO 45001'
                    };
                    setSlides([...slides, newSlide]);
                  }}
                  className="px-3 py-1.5 bg-slate-100 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] text-xs font-bold uppercase rounded-lg hover:border-[#F26A36] flex items-center gap-1"
                >
                  <Plus size={14} /> Add Slide
                </button>
              </div>

              <div className="space-y-4">
                {slides.map((s, idx) => (
                  <div key={s.id} className="p-4 bg-slate-50 dark:bg-[#0D0F12] rounded-xl border border-slate-200 dark:border-[#262B37] space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black uppercase text-[#F26A36]">Slide #{idx + 1} ({s.type})</span>
                      {slides.length > 1 && (
                        <button
                          onClick={() => setSlides(slides.filter(item => item.id !== s.id))}
                          className="text-slate-400 hover:text-rose-500 text-xs flex items-center gap-1"
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Tagline</label>
                        <input
                          type="text"
                          value={s.tagline}
                          onChange={(e) => setSlides(slides.map(item => item.id === s.id ? { ...item, tagline: e.target.value } : item))}
                          className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                        <input
                          type="text"
                          value={s.title}
                          onChange={(e) => setSlides(slides.map(item => item.id === s.id ? { ...item, title: e.target.value } : item))}
                          className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Highlight Word</label>
                        <input
                          type="text"
                          value={s.highlightWord}
                          onChange={(e) => setSlides(slides.map(item => item.id === s.id ? { ...item, highlightWord: e.target.value } : item))}
                          className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold text-[#F26A36]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Narrative Paragraph</label>
                      <textarea
                        rows={2}
                        value={s.paragraph}
                        onChange={(e) => setSlides(slides.map(item => item.id === s.id ? { ...item, paragraph: e.target.value } : item))}
                        className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                      />
                    </div>

                    <div>
                      <MediaUploadPreview
                        label="Slide Media Asset (HD Drone Video / High-Res Site Photo)"
                        sublabel="Direct 4K Video (MP4) player or High-Res Image with instant interactive preview"
                        value={s.mediaUrl}
                        aspectRatio="video"
                        folder="hero_slides"
                        onChange={(url) => {
                          const isVideo = url.endsWith('.mp4') || url.endsWith('.webm') || url.includes('/videos/');
                          setSlides(slides.map(item => item.id === s.id ? { ...item, mediaUrl: url, type: isVideo ? 'video' : 'image' } : item));
                        }}
                        onRemove={() => {
                          setSlides(slides.map(item => item.id === s.id ? { ...item, mediaUrl: '' } : item));
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Enterprise Metric Indicators */}
            <div className="p-6 bg-slate-50 dark:bg-[#0D0F12] rounded-xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="text-[#F26A36]" size={16} />
                Live Enterprise Statistics Bar
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Metric 1 (Value)</label>
                  <input
                    type="text"
                    value={homeData.stat1_val}
                    onChange={(e) => setHomeData({ ...homeData, stat1_val: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={homeData.stat1_lbl}
                    onChange={(e) => setHomeData({ ...homeData, stat1_lbl: e.target.value })}
                    className="w-full px-3 py-1 bg-transparent border-0 text-[11px] text-slate-400 mt-1"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Metric 2 (Value)</label>
                  <input
                    type="text"
                    value={homeData.stat2_val}
                    onChange={(e) => setHomeData({ ...homeData, stat2_val: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={homeData.stat2_lbl}
                    onChange={(e) => setHomeData({ ...homeData, stat2_lbl: e.target.value })}
                    className="w-full px-3 py-1 bg-transparent border-0 text-[11px] text-slate-400 mt-1"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Metric 3 (Value)</label>
                  <input
                    type="text"
                    value={homeData.stat3_val}
                    onChange={(e) => setHomeData({ ...homeData, stat3_val: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={homeData.stat3_lbl}
                    onChange={(e) => setHomeData({ ...homeData, stat3_lbl: e.target.value })}
                    className="w-full px-3 py-1 bg-transparent border-0 text-[11px] text-slate-400 mt-1"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Metric 4 (Value)</label>
                  <input
                    type="text"
                    value={homeData.stat4_val}
                    onChange={(e) => setHomeData({ ...homeData, stat4_val: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                  <input
                    type="text"
                    value={homeData.stat4_lbl}
                    onChange={(e) => setHomeData({ ...homeData, stat4_lbl: e.target.value })}
                    className="w-full px-3 py-1 bg-transparent border-0 text-[11px] text-slate-400 mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Bottom CTA Banner */}
            <div className="p-6 bg-slate-50 dark:bg-[#0D0F12] rounded-xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-900 dark:text-white">
                Homepage Bottom Call-to-Action Section
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">CTA Headline</label>
                  <input
                    type="text"
                    value={homeData.ctaTitle}
                    onChange={(e) => setHomeData({ ...homeData, ctaTitle: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">CTA Button Text</label>
                  <input
                    type="text"
                    value={homeData.ctaButtonText}
                    onChange={(e) => setHomeData({ ...homeData, ctaButtonText: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. ABOUT US CUSTOMIZATION */}
        {activeTab === 'about' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="text-[#F26A36]" size={18} />
                About Page - Corporate Identity & Legacy Pillars
              </h3>
              <p className="text-xs text-slate-500">Edit company background, vision statement, experience metrics, and strategic pillars.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Eyebrow Tag</label>
                <input
                  type="text"
                  value={aboutData.eyebrow}
                  onChange={(e) => setAboutData({ ...aboutData, eyebrow: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={aboutData.heading}
                  onChange={(e) => setAboutData({ ...aboutData, heading: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Legacy Narrative Statement</label>
              <textarea
                rows={3}
                value={aboutData.narrative}
                onChange={(e) => setAboutData({ ...aboutData, narrative: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Corporate Vision</label>
              <textarea
                rows={3}
                value={aboutData.vision}
                onChange={(e) => setAboutData({ ...aboutData, vision: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Years of Experience Counter</label>
                <input
                  type="text"
                  value={aboutData.yearsExperience}
                  onChange={(e) => setAboutData({ ...aboutData, yearsExperience: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-black text-[#F26A36]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Experience Label</label>
                <input
                  type="text"
                  value={aboutData.experienceLabel}
                  onChange={(e) => setAboutData({ ...aboutData, experienceLabel: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
            </div>

            {/* Pillars */}
            <div className="p-6 bg-slate-50 dark:bg-[#0D0F12] rounded-xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#F26A36]">Core Strategic Pillars (4)</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <input
                    type="text"
                    value={aboutData.pillar1_title}
                    onChange={(e) => setAboutData({ ...aboutData, pillar1_title: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                  <textarea
                    rows={2}
                    value={aboutData.pillar1_desc}
                    onChange={(e) => setAboutData({ ...aboutData, pillar1_desc: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={aboutData.pillar2_title}
                    onChange={(e) => setAboutData({ ...aboutData, pillar2_title: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                  <textarea
                    rows={2}
                    value={aboutData.pillar2_desc}
                    onChange={(e) => setAboutData({ ...aboutData, pillar2_desc: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={aboutData.pillar3_title}
                    onChange={(e) => setAboutData({ ...aboutData, pillar3_title: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                  <textarea
                    rows={2}
                    value={aboutData.pillar3_desc}
                    onChange={(e) => setAboutData({ ...aboutData, pillar3_desc: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                  />
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={aboutData.pillar4_title}
                    onChange={(e) => setAboutData({ ...aboutData, pillar4_title: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                  <textarea
                    rows={2}
                    value={aboutData.pillar4_desc}
                    onChange={(e) => setAboutData({ ...aboutData, pillar4_desc: e.target.value })}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. PORTFOLIO / PROJECTS CUSTOMIZATION */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="text-[#F26A36]" size={18} />
                Portfolio & Projects Page Customization
              </h3>
              <p className="text-xs text-slate-500">Configure page headers, portfolio category tags, and highlight statistics.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Header Tagline</label>
                <input
                  type="text"
                  value={projectsData.headerTag}
                  onChange={(e) => setProjectsData({ ...projectsData, headerTag: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={projectsData.heading}
                  onChange={(e) => setProjectsData({ ...projectsData, heading: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Page Subtitle</label>
              <textarea
                rows={2}
                value={projectsData.subtitle}
                onChange={(e) => setProjectsData({ ...projectsData, subtitle: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Sites Metric</label>
                <input
                  type="text"
                  value={projectsData.metricSites}
                  onChange={(e) => setProjectsData({ ...projectsData, metricSites: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Concrete Poured Metric</label>
                <input
                  type="text"
                  value={projectsData.metricPoured}
                  onChange={(e) => setProjectsData({ ...projectsData, metricPoured: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Safety Hours Metric</label>
                <input
                  type="text"
                  value={projectsData.metricSafety}
                  onChange={(e) => setProjectsData({ ...projectsData, metricSafety: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>
          </div>
        )}

        {/* 4. TENDERS & RFPS CUSTOMIZATION */}
        {activeTab === 'tenders' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="text-[#F26A36]" size={18} />
                Tenders & RFPs Portal Customization
              </h3>
              <p className="text-xs text-slate-500">Configure procurement terms, bank guarantee guidelines, and active RFP banners.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Header Tag</label>
                <input
                  type="text"
                  value={tendersData.headerTag}
                  onChange={(e) => setTendersData({ ...tendersData, headerTag: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={tendersData.heading}
                  onChange={(e) => setTendersData({ ...tendersData, heading: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Portal Subtitle</label>
              <textarea
                rows={2}
                value={tendersData.subtitle}
                onChange={(e) => setTendersData({ ...tendersData, subtitle: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Mandatory Procurement Policy Notice</label>
              <textarea
                rows={3}
                value={tendersData.policyNotice}
                onChange={(e) => setTendersData({ ...tendersData, policyNotice: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono"
              />
            </div>
          </div>
        )}

        {/* 5. VIRTUAL BUDGET MODELER CUSTOMIZATION */}
        {activeTab === 'virtual_budget' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="text-[#F26A36]" size={18} />
                Virtual Budget Modeler - Base Rates & Multipliers
              </h3>
              <p className="text-xs text-slate-500">Fine-tune base construction costs per square meter (XAF/m²) for each civil typology.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Header Tag</label>
                <input
                  type="text"
                  value={virtualBudgetData.headerTag}
                  onChange={(e) => setVirtualBudgetData({ ...virtualBudgetData, headerTag: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={virtualBudgetData.heading}
                  onChange={(e) => setVirtualBudgetData({ ...virtualBudgetData, heading: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            {/* Base Rates Matrix */}
            <div className="p-6 bg-slate-50 dark:bg-[#0D0F12] rounded-xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#F26A36]">
                Base Civil Execution Rates (XAF / m²)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Residential Villa</label>
                  <input
                    type="number"
                    value={virtualBudgetData.baseRateResidential}
                    onChange={(e) => setVirtualBudgetData({ ...virtualBudgetData, baseRateResidential: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Commercial Office / Mall</label>
                  <input
                    type="number"
                    value={virtualBudgetData.baseRateCommercial}
                    onChange={(e) => setVirtualBudgetData({ ...virtualBudgetData, baseRateCommercial: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Industrial Logistics / Warehouse</label>
                  <input
                    type="number"
                    value={virtualBudgetData.baseRateIndustrial}
                    onChange={(e) => setVirtualBudgetData({ ...virtualBudgetData, baseRateIndustrial: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Heavy Infrastructure / Road</label>
                  <input
                    type="number"
                    value={virtualBudgetData.baseRateInfrastructure}
                    onChange={(e) => setVirtualBudgetData({ ...virtualBudgetData, baseRateInfrastructure: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Skyscraper Superstructure</label>
                  <input
                    type="number"
                    value={virtualBudgetData.baseRateSkyscraper}
                    onChange={(e) => setVirtualBudgetData({ ...virtualBudgetData, baseRateSkyscraper: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono font-bold"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Legal Estimation Disclaimer</label>
              <textarea
                rows={2}
                value={virtualBudgetData.disclaimer}
                onChange={(e) => setVirtualBudgetData({ ...virtualBudgetData, disclaimer: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
              />
            </div>
          </div>
        )}

        {/* 6. REQUEST A QUOTE CUSTOMIZATION */}
        {activeTab === 'request_quote' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="text-[#F26A36]" size={18} />
                Request a Quote & BOQ Portal Customization
              </h3>
              <p className="text-xs text-slate-500">Configure turnaround SLA guarantees, NDA commitments, and client document upload rules.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Header Tag</label>
                <input
                  type="text"
                  value={requestQuoteData.headerTag}
                  onChange={(e) => setRequestQuoteData({ ...requestQuoteData, headerTag: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={requestQuoteData.heading}
                  onChange={(e) => setRequestQuoteData({ ...requestQuoteData, heading: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Turnaround SLA Commitment</label>
                <input
                  type="text"
                  value={requestQuoteData.turnaroundTime}
                  onChange={(e) => setRequestQuoteData({ ...requestQuoteData, turnaroundTime: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold text-[#F26A36]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Confidentiality NDA Commitment</label>
                <input
                  type="text"
                  value={requestQuoteData.ndaCommitment}
                  onChange={(e) => setRequestQuoteData({ ...requestQuoteData, ndaCommitment: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* 7. SCHEDULE CONSULTATION CUSTOMIZATION */}
        {activeTab === 'consultation' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="text-[#F26A36]" size={18} />
                Schedule Consultation & Engineer Advisory
              </h3>
              <p className="text-xs text-slate-500">Configure meeting locations, duration timeslots, and engineering advisory scope.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Header Tag</label>
                <input
                  type="text"
                  value={consultationData.headerTag}
                  onChange={(e) => setConsultationData({ ...consultationData, headerTag: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={consultationData.heading}
                  onChange={(e) => setConsultationData({ ...consultationData, heading: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Meeting Duration</label>
                <input
                  type="text"
                  value={consultationData.meetingDuration}
                  onChange={(e) => setConsultationData({ ...consultationData, meetingDuration: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Available Meeting Locations</label>
                <input
                  type="text"
                  value={consultationData.officeLocations}
                  onChange={(e) => setConsultationData({ ...consultationData, officeLocations: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* 8. TECHNICAL FAQ CUSTOMIZATION */}
        {activeTab === 'faq' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="text-[#F26A36]" size={18} />
                Technical FAQ Knowledge Base Customization
              </h3>
              <p className="text-xs text-slate-500">Configure FAQ page titles, categories, and direct engineer submission invitations.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Header Tag</label>
                <input
                  type="text"
                  value={faqData.headerTag}
                  onChange={(e) => setFaqData({ ...faqData, headerTag: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={faqData.heading}
                  onChange={(e) => setFaqData({ ...faqData, heading: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Ask an Engineer Prompt Text</label>
              <textarea
                rows={2}
                value={faqData.promptQuestionText}
                onChange={(e) => setFaqData({ ...faqData, promptQuestionText: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
              />
            </div>
          </div>
        )}

        {/* 9. BLOG & CIVIL INSIGHTS CUSTOMIZATION */}
        {activeTab === 'blog' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="text-[#F26A36]" size={18} />
                Blog & Civil Engineering Insights Customization
              </h3>
              <p className="text-xs text-slate-500">Configure editorial header, newsletter invitation, and weekly briefing callout.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Header Tag</label>
                <input
                  type="text"
                  value={blogData.headerTag}
                  onChange={(e) => setBlogData({ ...blogData, headerTag: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={blogData.heading}
                  onChange={(e) => setBlogData({ ...blogData, heading: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            <div className="p-6 bg-slate-50 dark:bg-[#0D0F12] rounded-xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#F26A36]">Newsletter Briefing Callout</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Newsletter Heading</label>
                  <input
                    type="text"
                    value={blogData.newsletterHeading}
                    onChange={(e) => setBlogData({ ...blogData, newsletterHeading: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Newsletter Subtitle</label>
                  <input
                    type="text"
                    value={blogData.newsletterText}
                    onChange={(e) => setBlogData({ ...blogData, newsletterText: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 10. CAREERS CUSTOMIZATION */}
        {activeTab === 'careers' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <Award className="text-[#F26A36]" size={18} />
                Careers & Human Capital Portal Customization
              </h3>
              <p className="text-xs text-slate-500">Configure recruitment banner, compensation perks, and candidate application requirements.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Header Tag</label>
                <input
                  type="text"
                  value={careersData.headerTag}
                  onChange={(e) => setCareersData({ ...careersData, headerTag: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={careersData.heading}
                  onChange={(e) => setCareersData({ ...careersData, heading: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            {/* Perks */}
            <div className="p-6 bg-slate-50 dark:bg-[#0D0F12] rounded-xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#F26A36]">Employee Benefits & Culture Perks (4)</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={careersData.perk1}
                  onChange={(e) => setCareersData({ ...careersData, perk1: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
                <input
                  type="text"
                  value={careersData.perk2}
                  onChange={(e) => setCareersData({ ...careersData, perk2: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
                <input
                  type="text"
                  value={careersData.perk3}
                  onChange={(e) => setCareersData({ ...careersData, perk3: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
                <input
                  type="text"
                  value={careersData.perk4}
                  onChange={(e) => setCareersData({ ...careersData, perk4: e.target.value })}
                  className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* 11. CONTACT & HEADQUARTERS CUSTOMIZATION */}
        {activeTab === 'contact' && (
          <div className="space-y-6">
            <div className="border-b border-slate-100 dark:border-[#262B37] pb-4">
              <h3 className="text-base font-black uppercase tracking-wide text-slate-900 dark:text-white flex items-center gap-2">
                <MapPin className="text-[#F26A36]" size={18} />
                Contact Information, Maps & SMTP Dispatch
              </h3>
              <p className="text-xs text-slate-500">Configure official headquarters coordinates, phone hotlines, and target email addresses.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Headquarters Physical Address</label>
                <input
                  type="text"
                  value={contactData.address}
                  onChange={(e) => setContactData({ ...contactData, address: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Working Hours & Operation Schedule</label>
                <input
                  type="text"
                  value={contactData.workingHours}
                  onChange={(e) => setContactData({ ...contactData, workingHours: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">24/7 Rapid Emergency Hotline</label>
                <input
                  type="text"
                  value={contactData.emergencyPhone}
                  onChange={(e) => setContactData({ ...contactData, emergencyPhone: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono font-bold text-[#F26A36]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">General Office Line</label>
                <input
                  type="text"
                  value={contactData.officePhone}
                  onChange={(e) => setContactData({ ...contactData, officePhone: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono"
                />
              </div>
            </div>

            {/* SMTP Notification Targets */}
            <div className="p-6 bg-slate-50 dark:bg-[#0D0F12] rounded-xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-[#F26A36] flex items-center gap-2">
                <Mail size={16} />
                Mandatory Form SMTP Dispatch Targets
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Primary Dispatch Email</label>
                  <input
                    type="email"
                    value={contactData.primaryEmail}
                    onChange={(e) => setContactData({ ...contactData, primaryEmail: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono font-bold text-[#F26A36]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Secondary Dispatch Email</label>
                  <input
                    type="email"
                    value={contactData.secondaryEmail}
                    onChange={(e) => setContactData({ ...contactData, secondaryEmail: e.target.value })}
                    className="w-full px-3 py-2 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono font-bold text-[#F26A36]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Google Maps Embed URL</label>
              <input
                type="text"
                value={contactData.mapEmbedUrl}
                onChange={(e) => setContactData({ ...contactData, mapEmbedUrl: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono"
              />
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

function fileTypeFromUrl(url: string): boolean {
  return url.endsWith('.mp4') || url.endsWith('.webm') || url.includes('video');
}
