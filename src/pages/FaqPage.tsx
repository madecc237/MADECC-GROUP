import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  ThumbsUp, 
  ThumbsDown, 
  Send, 
  Download, 
  Building2, 
  HardHat, 
  ShieldCheck, 
  FileText, 
  Calculator, 
  Clock, 
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import { db } from '../services/firebase';
import { collection, getDocs, doc, updateDoc, increment, addDoc, serverTimestamp } from 'firebase/firestore';
import { submitFormWithNotification } from '../services/api';
import { AntiRobotEquationTerms } from '../components/AntiRobotEquationTerms';
import { useBrand } from '../context/BrandContext';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Structural' | 'Tenders' | 'Budget' | 'Safety' | 'Sustainability' | 'Legal';
  helpfulCount: number;
  unhelpfulCount: number;
}

const INITIAL_FAQS: FAQItem[] = [
  {
    id: 'faq-1',
    category: 'Structural',
    question: 'How does KRR GROUP conduct geotechnical soil testing before high-rise foundation pours?',
    answer: 'Our geotechnical team conducts Standard Penetration Tests (SPT), borehole sampling down to 45 meters, and triaxial shear testing. For expansive clay soils common in Central Africa, we design specialized deep pile systems, bored cast-in-situ concrete piles, or raft foundations to guarantee zero differential settlement.',
    helpfulCount: 42,
    unhelpfulCount: 1
  },
  {
    id: 'faq-2',
    category: 'Tenders',
    question: 'What is the required documentation for participating in KRR GROUP open tenders and RFPs?',
    answer: 'Subcontractors and suppliers must provide: 1) Valid Company Registration & Tax Compliance Certificate (Attestation de Non-Redevance), 2) Past 3 years audited financial balance sheets, 3) Proof of similar civil or structural execution (minimum 3 references), 4) HSE compliance certification, and 5) Comprehensive technical and financial proposals submitted through our Tender Portal.',
    helpfulCount: 38,
    unhelpfulCount: 2
  },
  {
    id: 'faq-3',
    category: 'Budget',
    question: 'How accurate is the Virtual Construction Budget modeler compared to a final Bill of Quantities (BOQ)?',
    answer: 'The Virtual Construction Budget modeler applies current parametric market rates for concrete, rebar steel, labor, and MEP systems in Central Africa, providing an estimate accuracy within ±7-10%. For bank financing or formal contracts, our registered Quantity Surveyors generate an exhaustive, itemized CSI-compliant BOQ.',
    helpfulCount: 56,
    unhelpfulCount: 0
  },
  {
    id: 'faq-4',
    category: 'Safety',
    question: 'What safety standards and HSE protocols are enforced on KRR GROUP construction sites?',
    answer: 'We enforce zero-tolerance HSE policies compliant with ISO 45001 and OSHA standards. Every operative is equipped with certified Class-A PPE, daily toolbox safety briefings are logged, and independent safety audits occur bi-weekly. We currently maintain an industry-leading 99.4% Safety Index across all active sites.',
    helpfulCount: 29,
    unhelpfulCount: 0
  },
  {
    id: 'faq-5',
    category: 'Sustainability',
    question: 'Does KRR GROUP offer green building and energy-efficient construction certifications (LEED/BREEAM)?',
    answer: 'Yes. We engineer bioclimatic facades, utilize low-carbon pozzolanic blended cements, integrate solar photovoltaic microgrids, and install greywater recycling systems. Our engineering office has certified LEED AP and BREEAM advisors to lead projects toward eco-certification.',
    helpfulCount: 34,
    unhelpfulCount: 1
  },
  {
    id: 'faq-6',
    category: 'Legal',
    question: 'What payment structures, milestone escrow, and performance guarantees do you offer clients?',
    answer: 'We operate under FIDIC (International Federation of Consulting Engineers) contract standards. Payments are tied to verified site milestones validated by an independent supervising engineer. We also issue Bank Performance Guarantees (Caution Bancaire) and maintain Decennial Insurance (Garantie Décennale) on all structural frameworks.',
    helpfulCount: 47,
    unhelpfulCount: 2
  },
  {
    id: 'faq-7',
    category: 'Structural',
    question: 'Can KRR GROUP handle seismic reinforcement and high wind-load engineering for tall structures?',
    answer: 'Absolutely. Utilizing advanced Eurocode 8 and IBC computational finite element analysis (ETABS & SAP2000), our structural engineers design shear core walls, tuned mass dampers, and wind-tunnel tested aerodynamic facades capable of withstanding extreme aerodynamic forces.',
    helpfulCount: 25,
    unhelpfulCount: 0
  },
  {
    id: 'faq-8',
    category: 'Budget',
    question: 'Which currencies does KRR GROUP accept for international procurement and contracts?',
    answer: 'We execute contracts in XAF (Central African Franc), USD ($), EUR (€), NGN (₦), and XOF (West African Franc). International clients can utilize letter of credit (LC) mechanisms or multi-currency escrow accounts with major pan-African and European correspondent banks.',
    helpfulCount: 31,
    unhelpfulCount: 1
  }
];

export const FaqPage: React.FC = () => {
  const { brand } = useBrand();
  const [faqs, setFaqs] = useState<FAQItem[]>(INITIAL_FAQS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedId, setExpandedId] = useState<string | null>('faq-1');
  const [votedIds, setVotedIds] = useState<Record<string, 'up' | 'down'>>({});
  
  // Custom Question Form Modal
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  const [questionSuccess, setQuestionSuccess] = useState(false);
  const [isQuestionVerified, setIsQuestionVerified] = useState(false);
  const [questionForm, setQuestionForm] = useState({
    name: '',
    email: '',
    phone: '',
    topic: 'Structural Feasibility',
    question: ''
  });

  const categories = ['All', 'Structural', 'Tenders', 'Budget', 'Safety', 'Sustainability', 'Legal'];

  useEffect(() => {
    // Load persisted FAQs from Firestore if available
    const loadFaqs = async () => {
      try {
        const snap = await getDocs(collection(db, 'faqs'));
        if (!snap.empty) {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as FAQItem));
          setFaqs(list);
        }
      } catch (e) {
        console.warn('Using default FAQs:', e);
      }
    };
    loadFaqs();
  }, []);

  const filteredFaqs = faqs.filter(faq => {
    const matchesCat = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesSearch = 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleVote = async (faqId: string, type: 'up' | 'down') => {
    if (votedIds[faqId]) return;

    setVotedIds(prev => ({ ...prev, [faqId]: type }));
    setFaqs(prev => prev.map(f => {
      if (f.id === faqId) {
        return {
          ...f,
          helpfulCount: type === 'up' ? f.helpfulCount + 1 : f.helpfulCount,
          unhelpfulCount: type === 'down' ? f.unhelpfulCount + 1 : f.unhelpfulCount
        };
      }
      return f;
    }));

    try {
      const faqRef = doc(db, 'faqs', faqId);
      await updateDoc(faqRef, {
        [type === 'up' ? 'helpfulCount' : 'unhelpfulCount']: increment(1)
      });
    } catch (e) {
      console.warn('Firestore vote sync notice:', e);
    }
  };

  const handleDownloadPDF = () => {
    const docPdf = new jsPDF();
    
    // Header
    docPdf.setFillColor(242, 106, 54);
    docPdf.rect(0, 0, 210, 25, 'F');
    docPdf.setTextColor(255, 255, 255);
    docPdf.setFontSize(16);
    docPdf.setFont('helvetica', 'bold');
    docPdf.text(`${brand.companyName.toUpperCase()} | TECHNICAL FAQ & STANDARDS`, 15, 16);

    docPdf.setTextColor(50, 50, 50);
    docPdf.setFontSize(9);
    docPdf.setFont('helvetica', 'normal');
    docPdf.text(`Generated on: ${new Date().toLocaleDateString()} | ${brand.city}, ${brand.country} HQ`, 15, 33);
    docPdf.text(`Inquiries: ${brand.primaryEmail} | Tel: ${brand.phone1}`, 15, 38);
    
    docPdf.setDrawColor(200, 200, 200);
    docPdf.line(15, 42, 195, 42);

    let y = 50;
    faqs.forEach((faq, index) => {
      if (y > 260) {
        docPdf.addPage();
        y = 20;
      }
      
      docPdf.setFont('helvetica', 'bold');
      docPdf.setFontSize(11);
      docPdf.setTextColor(242, 106, 54);
      docPdf.text(`Q${index + 1}: [${faq.category}] ${faq.question}`, 15, y, { maxWidth: 180 });
      y += 12;

      docPdf.setFont('helvetica', 'normal');
      docPdf.setFontSize(9.5);
      docPdf.setTextColor(60, 60, 60);
      const splitAnswer = docPdf.splitTextToSize(faq.answer, 180);
      docPdf.text(splitAnswer, 15, y);
      y += splitAnswer.length * 5 + 8;
    });

    docPdf.save(`${brand.shortName}_Engineering_FAQ_Guide.pdf`);
  };

  const handleSubmitQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isQuestionVerified) {
      alert(`Security Verification Required: Please solve the equation and agree to ${brand.companyName} TERMS.`);
      return;
    }
    setIsSubmittingQuestion(true);
    try {
      await submitFormWithNotification('/api/faqs/ask', 'faq_questions', {
        ...questionForm,
        antiRobotPassed: true,
        termsAgreed: true,
        submittedAt: new Date().toISOString(),
        source: 'Public FAQ Page'
      });
      setQuestionSuccess(true);
      setTimeout(() => {
        setIsQuestionModalOpen(false);
        setQuestionSuccess(false);
        setQuestionForm({ name: '', email: '', phone: '', topic: 'Structural Feasibility', question: '' });
      }, 2500);
    } catch (err) {
      console.error(err);
      alert('Failed to submit question. Please try again.');
    } finally {
      setIsSubmittingQuestion(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen bg-slate-50 dark:bg-[#0D0F12] text-slate-900 dark:text-white">
      <Helmet>
        <title>{`Professional FAQ | ${brand.companyName} ${brand.industryCategory} ${brand.city}`}</title>
        <meta name="description" content={`Frequently asked questions on structural engineering, civil tenders, BOQ estimation, foundation audits, and payments at ${brand.companyName}.`} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": faqs.map(f => ({
              "@type": "Question",
              "name": f.question,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": f.answer
              }
            }))
          })}
        </script>
      </Helmet>

      <div className="container mx-auto px-6 max-w-6xl">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F26A36]/10 text-[#F26A36] rounded-full border border-[#F26A36]/20 text-xs font-black uppercase tracking-widest mb-4">
            <HelpCircle size={14} />
            Knowledge Base & Technical Standards
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white uppercase mb-4">
            Professional <span className="text-[#F26A36]">Engineering FAQ</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed">
            Direct answers on civil engineering standards, tender compliance, soil testing protocols, virtual cost estimation, and FIDIC contract milestones.
          </p>

          {/* Quick Action Bar */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={handleDownloadPDF}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] text-slate-700 dark:text-slate-200 rounded-xl text-xs font-black uppercase tracking-wider hover:border-[#F26A36] hover:text-[#F26A36] transition-all shadow-sm"
            >
              <Download size={15} />
              Download FAQ PDF Guide
            </button>
            <button
              onClick={() => setIsQuestionModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F26A36] text-white rounded-xl text-xs font-black uppercase tracking-wider hover:bg-[#ff7b4b] transition-all shadow-lg shadow-[#F26A36]/20"
            >
              <Send size={15} />
              Ask an Engineer
            </button>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="mb-10 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37] shadow-sm">
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keyword (e.g. soil testing, BOQ, tenders, concrete, payment)..."
              className="w-full pl-12 pr-4 py-3.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#F26A36]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-wider transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#F26A36] text-white shadow-md shadow-[#F26A36]/20'
                    : 'bg-slate-100 dark:bg-[#0D0F12] text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-[#202531]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {filteredFaqs.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
              <AlertCircle className="mx-auto text-slate-400 mb-3" size={36} />
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">No matching technical questions found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
                Try a different search term or submit your project query directly to our engineering desk.
              </p>
              <button
                onClick={() => setIsQuestionModalOpen(true)}
                className="px-6 py-2.5 bg-[#F26A36] text-white rounded-xl text-xs font-black uppercase tracking-widest"
              >
                Submit Custom Question
              </button>
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const isOpen = expandedId === faq.id;
              const hasVoted = votedIds[faq.id];

              return (
                <div
                  key={faq.id}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'bg-white dark:bg-[#161920] border-[#F26A36]/40 shadow-lg'
                      : 'bg-white/80 dark:bg-[#161920]/80 border-slate-200 dark:border-[#262B37] hover:border-slate-300 dark:hover:border-[#353C4D]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : faq.id)}
                    className="w-full text-left p-6 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <span className="px-2.5 py-1 rounded bg-slate-100 dark:bg-[#0D0F12] text-[10px] font-black uppercase tracking-wider text-[#F26A36] border border-slate-200 dark:border-[#262B37] whitespace-nowrap mt-0.5">
                        {faq.category}
                      </span>
                      <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                        {faq.question}
                      </h3>
                    </div>
                    <div className="p-1 rounded-full bg-slate-100 dark:bg-[#0D0F12] text-slate-600 dark:text-slate-400">
                      {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </div>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="px-6 pb-6 pt-2 border-t border-slate-100 dark:border-[#262B37]"
                      >
                        <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed pl-4 border-l-2 border-[#F26A36] mb-6">
                          {faq.answer}
                        </p>

                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-[#262B37]/50">
                          <div className="flex items-center gap-2">
                            <span>Was this engineering explanation helpful?</span>
                            <button
                              disabled={!!hasVoted}
                              onClick={() => handleVote(faq.id, 'up')}
                              className={`flex items-center gap-1 px-2.5 py-1 rounded border transition-colors ${
                                hasVoted === 'up'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border-emerald-300'
                                  : 'hover:bg-slate-100 dark:hover:bg-[#202531] border-slate-200 dark:border-[#262B37]'
                              }`}
                            >
                              <ThumbsUp size={13} />
                              <span>{faq.helpfulCount}</span>
                            </button>
                            <button
                              disabled={!!hasVoted}
                              onClick={() => handleVote(faq.id, 'down')}
                              className={`flex items-center gap-1 px-2.5 py-1 rounded border transition-colors ${
                                hasVoted === 'down'
                                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border-rose-300'
                                  : 'hover:bg-slate-100 dark:hover:bg-[#202531] border-slate-200 dark:border-[#262B37]'
                              }`}
                            >
                              <ThumbsDown size={13} />
                              <span>{faq.unhelpfulCount}</span>
                            </button>
                          </div>

                          <Link
                            to="/schedule-consultation"
                            className="text-[#F26A36] font-bold hover:underline inline-flex items-center gap-1"
                          >
                            Speak with Lead Engineer &rarr;
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

        {/* CTA Bottom Banner */}
        <div className="mt-16 bg-gradient-to-r from-slate-900 to-[#161920] text-white p-8 md:p-12 rounded-3xl border border-[#262B37] shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-[#F26A36]">Direct Engineering Assistance</span>
            <h2 className="text-2xl md:text-3xl font-black uppercase mt-1 mb-2">Have a specific structural or BOQ challenge?</h2>
            <p className="text-slate-400 text-sm max-w-xl">
              Our registered structural engineers and quantity surveyors review geotechnical surveys, BIM plans, and tender specifications within 24 business hours.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link
              to="/request-quote"
              className="px-6 py-3.5 bg-[#F26A36] text-white font-black uppercase tracking-widest text-xs rounded-xl hover:bg-[#ff7b4b] text-center transition-all shadow-lg shadow-[#F26A36]/30"
            >
              Request a Quote
            </Link>
            <Link
              to="/virtual-budget"
              className="px-6 py-3.5 bg-white/10 text-white font-black uppercase tracking-widest text-xs rounded-xl hover:bg-white/20 text-center transition-all border border-white/10"
            >
              Virtual Budget Modeler
            </Link>
          </div>
        </div>
      </div>

      {/* Ask an Engineer Modal */}
      {isQuestionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] max-w-lg w-full p-8 shadow-2xl relative">
            <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white mb-1">
              Submit a Technical Question
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Our Chief Engineer will review and respond directly to your email, and archive approved answers in our public technical repository.
            </p>

            {questionSuccess ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl text-center">
                <CheckCircle2 className="mx-auto text-emerald-500 mb-2" size={36} />
                <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-300 uppercase">Question Dispatched Successfully</h4>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                  Engineers notified at kreboya603@gmail.com and notifications@krrgroup.online.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitQuestion} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={questionForm.name}
                    onChange={(e) => setQuestionForm({ ...questionForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="e.g. Eng. Paul Biya"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={questionForm.email}
                      onChange={(e) => setQuestionForm({ ...questionForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="you@company.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Phone (Optional)</label>
                    <input
                      type="tel"
                      value={questionForm.phone}
                      onChange={(e) => setQuestionForm({ ...questionForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="+237 ..."
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Technical Subject</label>
                  <select
                    value={questionForm.topic}
                    onChange={(e) => setQuestionForm({ ...questionForm, topic: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                  >
                    <option value="Structural Feasibility">Structural Feasibility & Calculations</option>
                    <option value="Soil & Foundations">Geotechnical Soil Testing & Foundation Piling</option>
                    <option value="BOQ & Pricing">Bill of Quantities (BOQ) & Unit Pricing</option>
                    <option value="Tender Submission">Tender & RFP Subcontracting</option>
                    <option value="Site Safety & Compliance">HSE & ISO 45001 Site Safety</option>
                    <option value="Materials & Concrete">Pozzolanic Concrete & Rebar Quality</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Your Detailed Question</label>
                  <textarea
                    required
                    rows={4}
                    value={questionForm.question}
                    onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="Describe your site parameters, soil conditions, or architectural requirements..."
                  />
                </div>

                {/* Anti-Robot Equation (2x+8x-8=12) & KRR Group Terms */}
                <AntiRobotEquationTerms
                  onValidityChange={(valid) => setIsQuestionVerified(valid)}
                  idPrefix="faq-ask"
                />

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-[#262B37]">
                  <button
                    type="button"
                    onClick={() => setIsQuestionModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500 uppercase hover:text-slate-700 dark:hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingQuestion || !isQuestionVerified}
                    className="px-6 py-2.5 bg-[#F26A36] text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-[#ff7b4b] disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-[#F26A36]/20"
                  >
                    {isSubmittingQuestion ? 'Transmitting...' : 'Send to Engineering Desk'}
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
