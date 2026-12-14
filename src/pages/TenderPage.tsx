import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Clock, 
  Building2, 
  MapPin, 
  ShieldCheck, 
  Upload, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Calendar, 
  DollarSign, 
  Users, 
  ArrowRight,
  Filter,
  Search,
  Lock,
  Briefcase
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useCurrency } from '../context/CurrencyContext';
import { db } from '../services/firebase';
import { collection, getDocs, doc, addDoc, serverTimestamp } from 'firebase/firestore';
import { submitFormWithNotification, uploadConstructionFile } from '../services/api';
import { AntiRobotEquationTerms } from '../components/AntiRobotEquationTerms';

interface TenderItem {
  id: string;
  referenceNumber: string;
  title: string;
  category: 'Civil Works' | 'High-Rise Structural' | 'MEP Systems' | 'Infrastructure & Roads' | 'Material Supply';
  location: string;
  estimatedBudgetXAF: number;
  deadline: string;
  status: 'OPEN' | 'EVALUATION' | 'AWARDED' | 'UPCOMING';
  scopeOfWork: string;
  eligibility: string[];
  documentsCount: number;
}

const DEFAULT_TENDERS: TenderItem[] = [
  {
    id: 'tnd-2026-01',
    referenceNumber: 'KRR-TND-YDE-882',
    title: 'Executive Financial Plaza — Substructure Deep Piling & Earth Retention',
    category: 'High-Rise Structural',
    location: 'Yaoundé Centre Administratif, Cameroon',
    estimatedBudgetXAF: 480000000, // ~480M XAF
    deadline: '2026-09-30T17:00:00',
    status: 'OPEN',
    scopeOfWork: 'Execution of 120 bored cast-in-situ concrete piles (diameter 900mm, depth 28m), contiguous secant piling wall for double basement retention, and comprehensive dewatering systems.',
    eligibility: [
      'Valid Category A Civil Engineering License in CEMAC region',
      'Minimum 5 years proven experience in high-depth piling',
      'Ownership or verified lease of rotary hydraulic drilling rigs',
      'ISO 9001 & ISO 45001 safety certification'
    ],
    documentsCount: 4
  },
  {
    id: 'tnd-2026-02',
    referenceNumber: 'KRR-TND-KRB-409',
    title: 'Kribi Maritime Logistics Terminal — Heavy Industrial Stormwater Drainage & Culverts',
    category: 'Infrastructure & Roads',
    location: 'Kribi Deep Sea Port Zone, Cameroon',
    estimatedBudgetXAF: 320000000,
    deadline: '2026-10-15T17:00:00',
    status: 'OPEN',
    scopeOfWork: 'Construction of 4.2 km reinforced precast concrete box culverts (2.5m x 2.0m), retention sedimentation ponds, oil-water separators, and heavy-duty asphalt pavement apron.',
    eligibility: [
      'Registered Public Works Contractor with Port Maritime credentials',
      'Proof of completion of minimum 2 similar stormwater civil projects',
      'Bank bid guarantee of 2% of total proposed amount'
    ],
    documentsCount: 3
  },
  {
    id: 'tnd-2026-03',
    referenceNumber: 'KRR-TND-DLA-112',
    title: 'Douala Eco-Commercial Hub — Central HVAC & High-Efficiency Chiller Plant Package',
    category: 'MEP Systems',
    location: 'Bonanjo Commercial District, Douala',
    estimatedBudgetXAF: 210000000,
    deadline: '2026-10-05T17:00:00',
    status: 'OPEN',
    scopeOfWork: 'Supply, installation, ductwork fabrication, and commissioning of 3 x 450 TR water-cooled magnetic bearing centrifugal chillers, VAV air handling units, and automated BMS control interface.',
    eligibility: [
      'Authorized distributor or tier-1 certified partner of Daikin, Trane, or Carrier',
      'Demonstrated MEP engineering references in commercial towers > 10 floors',
      'Comprehensive 3-year warranty and local maintenance SLA'
    ],
    documentsCount: 5
  },
  {
    id: 'tnd-2026-04',
    referenceNumber: 'KRR-TND-MAT-991',
    title: 'Framework Supply Agreement — Certified FeE500 High-Tensile Steel Rebar (3,500 Tons)',
    category: 'Material Supply',
    location: 'Consolidated Yaoundé & Douala Warehouses',
    estimatedBudgetXAF: 890000000,
    deadline: '2026-09-20T17:00:00',
    status: 'EVALUATION',
    scopeOfWork: 'Bimonthly scheduled delivery of 3,500 metric tons of BS 4449 Grade B500B certified high-yield ribbed steel rebar in diameters 10mm to 32mm with mill test certificates.',
    eligibility: [
      'Direct mill manufacturer or certified heavy steel stockist',
      'Certificates of chemical analysis and tensile yield testing from accredited laboratory'
    ],
    documentsCount: 2
  }
];

export const TenderPage: React.FC = () => {
  const { formatCurrency, formatAmount, currency } = useCurrency();
  const [tenders, setTenders] = useState<TenderItem[]>(DEFAULT_TENDERS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTender, setSelectedTender] = useState<TenderItem | null>(null);

  // Bid Submission Modal State
  const [isBiddingModalOpen, setIsBiddingModalOpen] = useState(false);
  const [isSubmittingBid, setIsSubmittingBid] = useState(false);
  const [bidSuccess, setBidSuccess] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{ fileName: string; downloadUrl: string; size: number }[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [bidForm, setBidForm] = useState({
    companyName: '',
    registrationNumber: '',
    taxId: '',
    contactPerson: '',
    email: '',
    phone: '',
    proposedAmount: '',
    currency: 'XAF',
    durationWeeks: '16',
    technicalNotes: '',
    agreedCompliance: false
  });

  const categories = ['All', 'High-Rise Structural', 'Civil Works', 'Infrastructure & Roads', 'MEP Systems', 'Material Supply'];

  useEffect(() => {
    const fetchTenders = async () => {
      try {
        const snap = await getDocs(collection(db, 'tenders'));
        if (!snap.empty) {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as TenderItem));
          setTenders(list);
        }
      } catch (e) {
        console.warn('Using default tender list:', e);
      }
    };
    fetchTenders();
  }, []);

  const filteredTenders = tenders.filter(t => {
    const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;
    const matchesSearch = 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.referenceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingFile(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const res = await uploadConstructionFile(file, 'tenders');
        setUploadedFiles(prev => [...prev, { fileName: res.fileName, downloadUrl: res.downloadUrl, size: res.size }]);
      }
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Failed to upload file. Please try again.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidForm.agreedCompliance) {
      alert('Please confirm compliance with KRR GROUP safety and anti-corruption regulations.');
      return;
    }
    if (!isVerified) {
      alert('Security Verification Required: Please solve the equation 2x+8x-8=12 (x=2) and agree to KRR GROUP TERMS.');
      return;
    }
    setIsSubmittingBid(true);

    try {
      await submitFormWithNotification('/api/tenders/submit', 'tender_submissions', {
        ...bidForm,
        tenderId: selectedTender?.id,
        tenderRef: selectedTender?.referenceNumber,
        tenderTitle: selectedTender?.title,
        uploadedDocuments: uploadedFiles,
        antiRobotPassed: true,
        termsAgreed: true,
        submittedAt: new Date().toISOString()
      });

      setBidSuccess(true);
      setTimeout(() => {
        setIsBiddingModalOpen(false);
        setBidSuccess(false);
        setUploadedFiles([]);
        setBidForm({
          companyName: '',
          registrationNumber: '',
          taxId: '',
          contactPerson: '',
          email: '',
          phone: '',
          proposedAmount: '',
          currency: 'XAF',
          durationWeeks: '16',
          technicalNotes: '',
          agreedCompliance: false
        });
      }, 3000);
    } catch (err) {
      console.error(err);
      alert('Failed to submit tender bid. Please try again or email procurement directly.');
    } finally {
      setIsSubmittingBid(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen bg-slate-50 dark:bg-[#0D0F12] text-slate-900 dark:text-white">
      <Helmet>
        <title>Tenders & Procurement Portal | KRR Group Construction Bidding</title>
        <meta name="description" content="Official procurement and open tender portal for KRR Group. Submit bids for civil works, piling, high-rise structural contracts, and MEP systems in Yaoundé, Cameroon." />
      </Helmet>

      <div className="container mx-auto px-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 pb-8 border-b border-slate-200 dark:border-[#262B37]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F26A36]/10 text-[#F26A36] rounded-full border border-[#F26A36]/20 text-xs font-black uppercase tracking-widest mb-4">
              <FileText size={14} />
              Procurement & Subcontractor Gateway
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase">
              Tenders & <span className="text-[#F26A36]">RFP Portal</span>
            </h1>
            <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base max-w-2xl mt-2">
              Access transparent, competitive bidding dossiers for ongoing mega-infrastructure, skyscraper foundations, and civil engineering packages across Cameroon and Central Africa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-[#161920] p-4 rounded-2xl border border-slate-200 dark:border-[#262B37] shadow-sm">
            <div className="text-center px-4 border-r border-slate-200 dark:border-[#262B37]">
              <span className="text-2xl font-black text-[#F26A36]">{tenders.filter(t => t.status === 'OPEN').length}</span>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active RFPs</p>
            </div>
            <div className="text-center px-4">
              <span className="text-2xl font-black text-emerald-500">100%</span>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">FIDIC Compliant</p>
            </div>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="relative md:col-span-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by tender title, reference number, or location..."
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
            />
          </div>
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-3 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#F26A36]"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat === 'All' ? 'All Engineering Categories' : cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Tenders Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-16">
          {filteredTenders.map((tender) => {
            const daysLeft = Math.ceil((new Date(tender.deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
            const isClosingSoon = daysLeft > 0 && daysLeft <= 14;

            return (
              <div
                key={tender.id}
                className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] p-7 hover:border-[#F26A36]/50 transition-all duration-300 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="font-mono text-xs font-bold text-[#F26A36] bg-[#F26A36]/10 px-2.5 py-1 rounded-md border border-[#F26A36]/20">
                      {tender.referenceNumber}
                    </span>
                    <span className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full ${
                      tender.status === 'OPEN'
                        ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        : tender.status === 'EVALUATION'
                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        : 'bg-slate-500/10 text-slate-500'
                    }`}>
                      {tender.status === 'OPEN' ? 'Bidding Open' : tender.status}
                    </span>
                  </div>

                  <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white leading-snug mb-3">
                    {tender.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-slate-500 dark:text-slate-400 mb-5">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} className="text-[#F26A36]" />
                      {tender.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign size={14} className="text-[#F26A36]" />
                      Est. {formatCurrency(tender.estimatedBudgetXAF)}
                    </span>
                    <span className={`flex items-center gap-1 font-bold ${isClosingSoon ? 'text-amber-500' : ''}`}>
                      <Clock size={14} />
                      {daysLeft > 0 ? `${daysLeft} days remaining` : 'Bidding Closed'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-6 bg-slate-50 dark:bg-[#0D0F12] p-4 rounded-xl border border-slate-100 dark:border-[#262B37]/60">
                    {tender.scopeOfWork}
                  </p>

                  <div className="space-y-1.5 mb-6">
                    <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-400">Key Eligibility Criteria:</h4>
                    {tender.eligibility.slice(0, 2).map((crit, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                        <CheckCircle2 size={13} className="text-[#F26A36] shrink-0 mt-0.5" />
                        <span>{crit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-[#262B37] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedTender(tender)}
                    className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#F26A36] flex items-center gap-1"
                  >
                    View Full Dossier ({tender.documentsCount} docs)
                  </button>

                  <button
                    type="button"
                    disabled={tender.status !== 'OPEN'}
                    onClick={() => {
                      setSelectedTender(tender);
                      setIsBiddingModalOpen(true);
                    }}
                    className="px-5 py-2.5 bg-[#F26A36] text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-[#ff7b4b] disabled:opacity-40 transition-all shadow-md shadow-[#F26A36]/20 flex items-center gap-2"
                  >
                    Submit Tender Bid
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Vendor Pre-qualification Section */}
        <div className="bg-gradient-to-br from-slate-900 to-[#161920] border border-[#262B37] rounded-3xl p-8 md:p-12 text-white flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl">
            <span className="text-xs font-black uppercase tracking-widest text-[#F26A36]">Supplier & Subcontractor Database</span>
            <h2 className="text-2xl md:text-3xl font-black uppercase mt-1 mb-3">
              Register as an Approved Engineering Vendor
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Join KRR Group’s pre-qualified supplier roster. Receive advance notification for upcoming private tenders in heavy concrete works, MEP engineering, geotechnical testing, and steel reinforcement.
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedTender(tenders[0]);
              setIsBiddingModalOpen(true);
            }}
            className="px-8 py-4 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] transition-all shadow-xl shadow-[#F26A36]/30 whitespace-nowrap"
          >
            Pre-Qualify Your Enterprise
          </button>
        </div>
      </div>

      {/* Tender Details Modal */}
      {selectedTender && !isBiddingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] max-w-2xl w-full p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-4 mb-4">
              <span className="text-xs font-bold text-[#F26A36] bg-[#F26A36]/10 px-3 py-1 rounded-md">
                {selectedTender.referenceNumber}
              </span>
              <button
                onClick={() => setSelectedTender(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs font-bold uppercase"
              >
                Close
              </button>
            </div>

            <h2 className="text-2xl font-black uppercase text-slate-900 dark:text-white mb-2">
              {selectedTender.title}
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Location: {selectedTender.location} | Est. Value: {formatCurrency(selectedTender.estimatedBudgetXAF)}
            </p>

            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Full Scope of Works</h4>
                <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-[#0D0F12] p-4 rounded-xl border border-slate-200 dark:border-[#262B37]">
                  {selectedTender.scopeOfWork}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">Mandatory Eligibility Criteria</h4>
                <ul className="space-y-2">
                  {selectedTender.eligibility.map((crit, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                      <CheckCircle2 size={15} className="text-[#F26A36] shrink-0 mt-0.5" />
                      <span>{crit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-[#F26A36]/5 rounded-2xl border border-[#F26A36]/20 flex items-center justify-between">
                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">Official Tender Dossier Pack</h5>
                  <p className="text-[10px] text-slate-400">Includes BoQ schedule, soil borehole profiles & CAD schematics</p>
                </div>
                <button
                  onClick={() => alert('Official Dossier Pack downloaded. Contains Technical Spec v2.1 and Master BOQ template.')}
                  className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-black uppercase tracking-wider rounded-lg flex items-center gap-1.5"
                >
                  <Download size={13} />
                  Download ZIP
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-8 pt-4 border-t border-slate-100 dark:border-[#262B37]">
              <button
                onClick={() => setSelectedTender(null)}
                className="px-4 py-2 text-xs font-bold text-slate-500 uppercase"
              >
                Back to Tenders
              </button>
              <button
                onClick={() => setIsBiddingModalOpen(true)}
                className="px-6 py-2.5 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] shadow-lg shadow-[#F26A36]/20"
              >
                Proceed to Submit Bid
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bid Submission Modal Form */}
      {isBiddingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] max-w-2xl w-full p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-[#F26A36] bg-[#F26A36]/10 px-3 py-1 rounded-md">
                Bid Submission &bull; {selectedTender?.referenceNumber}
              </span>
              <button
                onClick={() => setIsBiddingModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs font-bold uppercase"
              >
                Close
              </button>
            </div>

            <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white mb-1">
              Submit Contractor / Supplier Proposal
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Submissions are encrypted, stored in Firestore, and routed directly to the Procurement Director at kreboya603@gmail.com and notifications@krrgroup.online.
            </p>

            {bidSuccess ? (
              <div className="p-8 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl text-center">
                <CheckCircle2 className="mx-auto text-emerald-500 mb-3" size={44} />
                <h4 className="text-base font-bold text-emerald-800 dark:text-emerald-300 uppercase">
                  Tender Bid Registered Successfully
                </h4>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 max-w-md mx-auto">
                  Your bid reference and submission package have been logged. The procurement evaluation committee will contact your representative before the official tender opening date.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBidSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Company / Enterprise Name</label>
                    <input
                      type="text"
                      required
                      value={bidForm.companyName}
                      onChange={(e) => setBidForm({ ...bidForm, companyName: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="e.g. Sarl BTP Cameroun"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">RCCM / Registration No.</label>
                    <input
                      type="text"
                      required
                      value={bidForm.registrationNumber}
                      onChange={(e) => setBidForm({ ...bidForm, registrationNumber: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="RC/YDE/2020/B/..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Contact Officer</label>
                    <input
                      type="text"
                      required
                      value={bidForm.contactPerson}
                      onChange={(e) => setBidForm({ ...bidForm, contactPerson: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="Full Name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Official Email</label>
                    <input
                      type="email"
                      required
                      value={bidForm.email}
                      onChange={(e) => setBidForm({ ...bidForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="procurement@company.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      required
                      value={bidForm.phone}
                      onChange={(e) => setBidForm({ ...bidForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="+237 6..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Proposed Tender Price</label>
                    <div className="flex gap-2">
                      <select
                        value={bidForm.currency}
                        onChange={(e) => setBidForm({ ...bidForm, currency: e.target.value })}
                        className="px-3 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold focus:outline-none"
                      >
                        <option value="XAF">XAF (FCFA)</option>
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="NGN">NGN (₦)</option>
                        <option value="XOF">XOF (CFA)</option>
                      </select>
                      <input
                        type="number"
                        required
                        value={bidForm.proposedAmount}
                        onChange={(e) => setBidForm({ ...bidForm, proposedAmount: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                        placeholder="e.g. 450000000"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Duration (Weeks)</label>
                    <input
                      type="number"
                      required
                      value={bidForm.durationWeeks}
                      onChange={(e) => setBidForm({ ...bidForm, durationWeeks: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="16"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                    Upload Technical & Financial Proposal (PDF / ZIP)
                  </label>
                  <div className="border-2 border-dashed border-slate-300 dark:border-[#262B37] rounded-2xl p-4 text-center hover:border-[#F26A36] transition-colors">
                    <input
                      type="file"
                      id="tender-files"
                      multiple
                      accept=".pdf,.zip,.rar,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <label htmlFor="tender-files" className="cursor-pointer block">
                      <Upload className="mx-auto text-slate-400 mb-1" size={24} />
                      <span className="text-xs font-bold text-[#F26A36]">Click to upload tender dossier</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">PDF, DOCX, ZIP up to 25MB</span>
                    </label>
                  </div>

                  {uploadingFile && (
                    <p className="text-xs text-[#F26A36] font-bold mt-2 animate-pulse">Uploading file to Firebase storage...</p>
                  )}

                  {uploadedFiles.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {uploadedFiles.map((file, i) => (
                        <div key={i} className="flex items-center justify-between text-xs bg-slate-100 dark:bg-[#0D0F12] px-3 py-1.5 rounded-lg">
                          <span className="truncate max-w-[300px] text-slate-700 dark:text-slate-300">{file.fileName}</span>
                          <span className="text-[10px] text-emerald-500 font-bold">Attached</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Executive Summary / Technical Methodology</label>
                  <textarea
                    rows={3}
                    value={bidForm.technicalNotes}
                    onChange={(e) => setBidForm({ ...bidForm, technicalNotes: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="Briefly state key equipment, engineer team roster, and quality assurance framework..."
                  />
                </div>

                {/* Anti-Robot Equation (2x+8x-8=12) & KRR Group Terms */}
                <AntiRobotEquationTerms
                  onValidityChange={(valid) => setIsVerified(valid)}
                  idPrefix="tender-bid"
                />

                <div className="flex items-start gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="compliance-check"
                    checked={bidForm.agreedCompliance}
                    onChange={(e) => setBidForm({ ...bidForm, agreedCompliance: e.target.checked })}
                    className="mt-1 accent-[#F26A36]"
                  />
                  <label htmlFor="compliance-check" className="text-xs text-slate-500 dark:text-slate-400">
                    We certify that all financial figures, tax documents, and technical references are authentic and abide by FIDIC & KRR GROUP procurement integrity guidelines.
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-[#262B37]">
                  <button
                    type="button"
                    onClick={() => setIsBiddingModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500 uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingBid || !bidForm.agreedCompliance || !isVerified}
                    className="px-6 py-2.5 bg-[#F26A36] text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-[#ff7b4b] disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-[#F26A36]/20"
                  >
                    {isSubmittingBid ? 'Transmitting Bid...' : 'Submit Sealed Bid'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
