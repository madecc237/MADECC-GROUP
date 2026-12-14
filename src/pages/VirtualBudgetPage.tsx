import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calculator, 
  Building2, 
  Layers, 
  CheckCircle2, 
  Download, 
  Send, 
  Sparkles, 
  HardHat, 
  DollarSign, 
  ShieldCheck, 
  FileSpreadsheet, 
  ArrowRight,
  RefreshCw,
  Info
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { jsPDF } from 'jspdf';
import { useCurrency } from '../context/CurrencyContext';
import { submitFormWithNotification } from '../services/api';
import { AntiRobotEquationTerms } from '../components/AntiRobotEquationTerms';
import { useBrand } from '../context/BrandContext';

type ProjectType = 'residential' | 'commercial' | 'industrial' | 'infrastructure' | 'skyscraper';
type FinishLevel = 'standard' | 'premium' | 'executive';
type SoilCondition = 'stable' | 'expansive_clay' | 'marshy' | 'rocky';

interface ProjectTypeConfig {
  id: ProjectType;
  title: string;
  desc: string;
  baseCostPerSqmXAF: number; // Base cost per m² in XAF
  icon: any;
}

const PROJECT_TYPES: ProjectTypeConfig[] = [
  {
    id: 'residential',
    title: 'High-End Residential Villa / Complex',
    desc: 'Multi-family residential blocks, luxury gated estates, duplexes with high-grade finishes.',
    baseCostPerSqmXAF: 240000, // 240,000 XAF/m²
    icon: Building2
  },
  {
    id: 'commercial',
    title: 'Commercial Office Tower & Retail Hub',
    desc: 'Multi-storey commercial spaces, financial headquarters with open floor plates & underground parking.',
    baseCostPerSqmXAF: 380000, // 380,000 XAF/m²
    icon: Layers
  },
  {
    id: 'industrial',
    title: 'Industrial Warehouse & Logistics Depot',
    desc: 'Heavy clear-span steel frame structures, reinforced industrial concrete slabs, dock levelers.',
    baseCostPerSqmXAF: 195000, // 195,000 XAF/m²
    icon: HardHat
  },
  {
    id: 'skyscraper',
    title: 'High-Rise Skyscraper (15+ Floors)',
    desc: 'Complex structural core, deep piling, wind aerodynamic curtain walling & seismic design.',
    baseCostPerSqmXAF: 520000, // 520,000 XAF/m²
    icon: Building2
  },
  {
    id: 'infrastructure',
    title: 'Civil Infrastructure & Access Roadway',
    desc: 'Heavy asphalt paving, stormwater drainage networks, box culverts, retaining walls.',
    baseCostPerSqmXAF: 160000,
    icon: HardHat
  }
];

export const VirtualBudgetPage: React.FC = () => {
  const { formatCurrency, formatAmount, currency, convertFromXAF } = useCurrency();
  const { brand } = useBrand();

  // Wizard Configuration
  const [step, setStep] = useState<number>(1);
  const [projectType, setProjectType] = useState<ProjectType>('commercial');
  const [floorArea, setFloorArea] = useState<number>(1200); // m²
  const [floorsCount, setFloorsCount] = useState<number>(4);
  const [basementsCount, setBasementsCount] = useState<number>(1);
  const [soilCondition, setSoilCondition] = useState<SoilCondition>('stable');
  const [finishLevel, setFinishLevel] = useState<FinishLevel>('premium');

  // Specialized Add-ons
  const [hasSolarGrid, setHasSolarGrid] = useState<boolean>(true);
  const [hasCentralHVAC, setHasCentralHVAC] = useState<boolean>(true);
  const [hasFireSuppression, setHasFireSuppression] = useState<boolean>(true);
  const [hasElevators, setHasElevators] = useState<boolean>(true);
  const [hasSmartBMS, setHasSmartBMS] = useState<boolean>(false);

  // Submission Form State
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [contactForm, setContactForm] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    projectLocation: 'Yaoundé, Cameroon',
    notes: ''
  });

  // Calculate Parametric Budget
  const budgetCalculations = useMemo(() => {
    const selectedConfig = PROJECT_TYPES.find(p => p.id === projectType) || PROJECT_TYPES[0];
    let baseRate = selectedConfig.baseCostPerSqmXAF;

    // Finish multiplier
    if (finishLevel === 'standard') baseRate *= 0.85;
    if (finishLevel === 'executive') baseRate *= 1.35;

    // Soil condition multiplier
    let soilMultiplier = 1.0;
    if (soilCondition === 'expansive_clay') soilMultiplier = 1.12; // Piling / stabilization
    if (soilCondition === 'marshy') soilMultiplier = 1.25; // Deep foundation retention
    if (soilCondition === 'rocky') soilMultiplier = 1.08; // Excavation blasting

    // Basements additional cost (approx 45M XAF per basement level for 1000m²)
    const basementCost = basementsCount * (floorArea / Math.max(floorsCount, 1)) * 320000;

    // Superstructure base
    const rawTotal = (floorArea * baseRate * soilMultiplier) + basementCost;

    // Specialized Systems
    const solarCost = hasSolarGrid ? 28000000 : 0;
    const hvacCost = hasCentralHVAC ? Math.max(18000000, floorArea * 25000) : 0;
    const fireCost = hasFireSuppression ? Math.max(12000000, floorArea * 15000) : 0;
    const elevatorCost = hasElevators ? (floorsCount * 14000000) : 0;
    const bmsCost = hasSmartBMS ? 16000000 : 0;

    const systemsTotal = solarCost + hvacCost + fireCost + elevatorCost + bmsCost;
    const subtotal = rawTotal + systemsTotal;

    // Detailed Division Breakdown
    const substructure = subtotal * 0.22; // 22%
    const superstructure = subtotal * 0.35; // 35%
    const mep = subtotal * 0.18; // 18%
    const architecturalFinishes = subtotal * 0.17; // 17%
    const siteManagementHSE = subtotal * 0.08; // 8%

    const totalEstimateXAF = substructure + superstructure + mep + architecturalFinishes + siteManagementHSE;

    return {
      subtotal,
      substructure,
      superstructure,
      mep,
      architecturalFinishes,
      siteManagementHSE,
      totalEstimateXAF,
      solarCost,
      hvacCost,
      fireCost,
      elevatorCost,
      bmsCost
    };
  }, [
    projectType,
    floorArea,
    floorsCount,
    basementsCount,
    soilCondition,
    finishLevel,
    hasSolarGrid,
    hasCentralHVAC,
    hasFireSuppression,
    hasElevators,
    hasSmartBMS
  ]);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const selected = PROJECT_TYPES.find(p => p.id === projectType);

    // Header Branding
    doc.setFillColor(242, 106, 54);
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(`${brand.companyName.toUpperCase()} | VIRTUAL CONSTRUCTION BUDGET ESTIMATE`, 15, 18);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Parametric Cost Engineering Model • ${brand.city}, ${brand.country} HQ`, 15, 25);

    // Metadata
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('PROJECT PARAMETERS & SPECIFICATIONS', 15, 42);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Project Type: ${selected?.title}`, 15, 48);
    doc.text(`Total Gross Floor Area: ${floorArea.toLocaleString()} m²`, 15, 54);
    doc.text(`Floors Above Ground: ${floorsCount} levels | Basements: ${basementsCount} levels`, 15, 60);
    doc.text(`Foundation Soil Profile: ${soilCondition.toUpperCase()}`, 15, 66);
    doc.text(`Finish Standard: ${finishLevel.toUpperCase()} Grade`, 15, 72);
    doc.text(`Selected Display Currency: ${currency}`, 15, 78);

    // Divider
    doc.setDrawColor(200, 200, 200);
    doc.line(15, 84, 195, 84);

    // BOQ Master Division Breakdown
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(242, 106, 54);
    doc.text('PARAMETRIC CSI MASTER DIVISION BREAKDOWN', 15, 94);

    const divisions = [
      { name: 'Division 02 & 31: Substructure, Earthworks & Piling (22%)', val: budgetCalculations.substructure },
      { name: 'Division 03 & 05: Superstructure, Reinforced Concrete & Steel (35%)', val: budgetCalculations.superstructure },
      { name: 'Division 21, 22, 23 & 26: Mechanical, Electrical, HVAC & Fire MEP (18%)', val: budgetCalculations.mep },
      { name: 'Division 08 & 09: Architectural Glazing, Facade & Interior Finishes (17%)', val: budgetCalculations.architecturalFinishes },
      { name: 'Division 01: General Requirements, Site Preliminaries & HSE (8%)', val: budgetCalculations.siteManagementHSE }
    ];

    let currentY = 104;
    doc.setFontSize(9);
    doc.setTextColor(60, 60, 60);
    divisions.forEach(div => {
      doc.setFont('helvetica', 'normal');
      doc.text(div.name, 15, currentY);
      doc.setFont('helvetica', 'bold');
      doc.text(formatCurrency(div.val), 195, currentY, { align: 'right' });
      currentY += 8;
    });

    // Total Banner
    doc.setFillColor(245, 245, 245);
    doc.rect(15, currentY + 5, 180, 22, 'F');
    doc.setDrawColor(242, 106, 54);
    doc.rect(15, currentY + 5, 180, 22, 'S');

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(242, 106, 54);
    doc.text('TOTAL ESTIMATED PROJECT COST:', 20, currentY + 18);
    doc.setTextColor(20, 20, 20);
    doc.text(formatCurrency(budgetCalculations.totalEstimateXAF), 190, currentY + 18, { align: 'right' });

    // Official Stamp Notes
    currentY += 40;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(120, 120, 120);
    doc.text(`Note: This is a preliminary parametric model calibrated for ${brand.country} material indexes.`, 15, currentY);
    doc.text(`For bank loan approvals or FIDIC contract formalization, request an official itemized BOQ from ${brand.companyName}.`, 15, currentY + 5);
    doc.text(`Contact Engineering Desk: ${brand.primaryEmail} | ${brand.phone1}`, 15, currentY + 10);

    doc.save(`${brand.shortName}_Virtual_Construction_Budget_Model.pdf`);
  };

  const handleLockInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified) {
      alert(`Security Verification Required: Please solve the equation and agree to ${brand.companyName} TERMS.`);
      return;
    }
    setIsSubmitting(true);
    try {
      await submitFormWithNotification('/api/budgets/save', 'budgets', {
        ...contactForm,
        projectType,
        floorArea,
        floorsCount,
        basementsCount,
        soilCondition,
        finishLevel,
        currency,
        calculatedTotalXAF: budgetCalculations.totalEstimateXAF,
        formattedTotal: formatCurrency(budgetCalculations.totalEstimateXAF),
        breakdown: {
          substructure: budgetCalculations.substructure,
          superstructure: budgetCalculations.superstructure,
          mep: budgetCalculations.mep,
          architecturalFinishes: budgetCalculations.architecturalFinishes,
          siteManagementHSE: budgetCalculations.siteManagementHSE
        },
        antiRobotPassed: true,
        termsAgreed: true,
        submittedAt: new Date().toISOString()
      });
      setSubmitSuccess(true);
      setTimeout(() => {
        setIsSubmitModalOpen(false);
        setSubmitSuccess(false);
      }, 3000);
    } catch (err) {
      console.error(err);
      alert('Failed to register budget model. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen bg-slate-50 dark:bg-[#0D0F12] text-slate-900 dark:text-white">
      <Helmet>
        <title>{`Virtual Construction Budget Modeler | ${brand.companyName} ${brand.city}`}</title>
        <meta name="description" content={`Calculate real-time preliminary civil engineering & building budgets in multiple currencies. Parametric BOQ estimator with high-accuracy soil and structural variables by ${brand.companyName}.`} />
      </Helmet>

      <div className="container mx-auto px-6 max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F26A36]/10 text-[#F26A36] rounded-full border border-[#F26A36]/20 text-xs font-black uppercase tracking-widest mb-4">
            <Calculator size={14} />
            Parametric Civil Cost Modeler
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase mb-4">
            Virtual <span className="text-[#F26A36]">Construction Budget</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed">
            Model structural costs, foundation piling, MEP infrastructure, and luxury architectural finishes in real-time across multiple currencies.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[
            { s: 1, label: '1. Project Archetype' },
            { s: 2, label: '2. Scale & Soil' },
            { s: 3, label: '3. MEP & Systems' },
            { s: 4, label: '4. Cost Breakdown' }
          ].map(item => (
            <button
              key={item.s}
              onClick={() => setStep(item.s)}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                step === item.s
                  ? 'bg-[#F26A36] text-white shadow-lg shadow-[#F26A36]/20'
                  : step > item.s
                  ? 'bg-slate-200 dark:bg-[#161920] text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-[#262B37]'
                  : 'bg-slate-100 dark:bg-[#161920]/40 text-slate-400'
              }`}
            >
              {step > item.s && <CheckCircle2 size={13} className="text-emerald-500" />}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form Configurator (8 Cols) */}
          <div className="lg:col-span-8 bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] p-8 shadow-sm">
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black uppercase text-slate-900 dark:text-white mb-1">
                    Select Project Archetype
                  </h3>
                  <p className="text-xs text-slate-500">
                    Different structural requirements, slab spans, and live load factors govern unit construction rates.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PROJECT_TYPES.map(type => {
                    const isSelected = projectType === type.id;
                    const IconComponent = type.icon;
                    return (
                      <div
                        key={type.id}
                        onClick={() => setProjectType(type.id)}
                        className={`p-6 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex flex-col justify-between ${
                          isSelected
                            ? 'border-[#F26A36] bg-[#F26A36]/5 shadow-md shadow-[#F26A36]/10'
                            : 'border-slate-200 dark:border-[#262B37] hover:border-slate-300 dark:hover:border-[#353C4D]'
                        }`}
                      >
                        <div>
                          <div className={`p-3 rounded-xl w-fit mb-4 ${
                            isSelected ? 'bg-[#F26A36] text-white' : 'bg-slate-100 dark:bg-[#0D0F12] text-slate-600 dark:text-slate-400'
                          }`}>
                            <IconComponent size={24} />
                          </div>
                          <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                            {type.title}
                          </h4>
                          <p className="text-xs text-slate-500 leading-relaxed">
                            {type.desc}
                          </p>
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#262B37] flex items-center justify-between text-xs">
                          <span className="text-slate-400">Base Unit Rate:</span>
                          <span className="font-bold text-[#F26A36]">{formatCurrency(type.baseCostPerSqmXAF)} / m²</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    onClick={() => setStep(2)}
                    className="px-6 py-3 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] flex items-center gap-2"
                  >
                    Proceed to Scale & Soil &rarr;
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black uppercase text-slate-900 dark:text-white mb-1">
                    Building Scale & Geotechnical Soil Profile
                  </h3>
                  <p className="text-xs text-slate-500">
                    Foundation design changes dramatically between stable laterite rock and expansive marsh clay soils.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between text-xs font-bold uppercase mb-2">
                      <span className="text-slate-700 dark:text-slate-300">Total Gross Floor Area (GFA)</span>
                      <span className="text-[#F26A36] font-mono text-sm">{floorArea.toLocaleString()} m² ({Math.round(floorArea * 10.764).toLocaleString()} sq ft)</span>
                    </div>
                    <input
                      type="range"
                      min="200"
                      max="15000"
                      step="50"
                      value={floorArea}
                      onChange={(e) => setFloorArea(Number(e.target.value))}
                      className="w-full accent-[#F26A36] h-2 bg-slate-200 dark:bg-[#0D0F12] rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                      <span>200 m² (Villa)</span>
                      <span>5,000 m² (Mid-Rise)</span>
                      <span>15,000+ m² (Mega-Complex)</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                        Floors Above Ground (G + N)
                      </label>
                      <select
                        value={floorsCount}
                        onChange={(e) => setFloorsCount(Number(e.target.value))}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold"
                      >
                        {[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25].map(n => (
                          <option key={n} value={n}>{n === 1 ? '1 Floor (Ground Level)' : `${n} Floors`}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                        Underground Basements / Parking
                      </label>
                      <select
                        value={basementsCount}
                        onChange={(e) => setBasementsCount(Number(e.target.value))}
                        className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold"
                      >
                        <option value={0}>0 Levels (Surface only)</option>
                        <option value={1}>1 Level (-3.5m deep)</option>
                        <option value={2}>2 Levels (-7.0m deep + Secant Piling)</option>
                        <option value={3}>3 Levels (-10.5m deep + Dewatering)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-2">
                      Geotechnical Soil Condition
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { id: 'stable', label: 'Stable Laterite', sub: 'Standard Raft' },
                        { id: 'expansive_clay', label: 'Expansive Clay', sub: '+12% Piling' },
                        { id: 'marshy', label: 'Marsh / Water Table', sub: '+25% Deep Piles' },
                        { id: 'rocky', label: 'Solid Basalt Rock', sub: '+8% Blasting' }
                      ].map(soil => (
                        <button
                          key={soil.id}
                          type="button"
                          onClick={() => setSoilCondition(soil.id as SoilCondition)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            soilCondition === soil.id
                              ? 'border-[#F26A36] bg-[#F26A36]/10 text-[#F26A36] font-bold'
                              : 'border-slate-200 dark:border-[#262B37] text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <div className="text-xs font-bold">{soil.label}</div>
                          <div className="text-[10px] text-slate-400">{soil.sub}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-2">
                      Finishing Standard & Spec Level
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: 'standard', title: 'Standard Grade', desc: 'Durable local ceramics, anodized aluminum' },
                        { id: 'premium', title: 'Premium Commercial', desc: 'Porcelain tiles, curtain wall facade, LED fixtures' },
                        { id: 'executive', title: 'Executive Luxury', desc: 'Italian marble, acoustic double glazing, smart automation' }
                      ].map(f => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFinishLevel(f.id as FinishLevel)}
                          className={`p-4 rounded-xl border text-left transition-all ${
                            finishLevel === f.id
                              ? 'border-[#F26A36] bg-[#F26A36]/10 font-bold'
                              : 'border-slate-200 dark:border-[#262B37] text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <div className="text-xs font-bold text-slate-900 dark:text-white">{f.title}</div>
                          <div className="text-[10px] text-slate-500 mt-1">{f.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    onClick={() => setStep(1)}
                    className="px-5 py-2.5 text-xs font-bold uppercase text-slate-500 hover:text-slate-700 dark:hover:text-white"
                  >
                    &larr; Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="px-6 py-3 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] flex items-center gap-2"
                  >
                    Configure Specialized Systems &rarr;
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black uppercase text-slate-900 dark:text-white mb-1">
                    Specialized MEP & Engineering Systems
                  </h3>
                  <p className="text-xs text-slate-500">
                    Include essential electromechanical equipment and autonomous microgrid infrastructure.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      state: hasCentralHVAC,
                      setter: setHasCentralHVAC,
                      title: 'Central Chilled Water HVAC & Air Handling Plants',
                      desc: 'Energy efficient VAV air conditioning with HEPA ventilation filtration.'
                    },
                    {
                      state: hasSolarGrid,
                      setter: setHasSolarGrid,
                      title: 'Solar Photovoltaic Microgrid & Industrial Lithium Storage',
                      desc: 'Continuous uninterrupted power supply for critical systems.'
                    },
                    {
                      state: hasFireSuppression,
                      setter: setHasFireSuppression,
                      title: 'Automated NFPA Fire Suppression & Wet Riser Sprinklers',
                      desc: 'Comprehensive smoke evacuation, fire pumps, and certified hydrant network.'
                    },
                    {
                      state: hasElevators,
                      setter: setHasElevators,
                      title: 'High-Speed Variable-Frequency Traction Elevators',
                      desc: 'Regenerative braking passenger and service elevators with smart destination dispatch.'
                    },
                    {
                      state: hasSmartBMS,
                      setter: setHasSmartBMS,
                      title: 'Intelligent Building Management System (BMS IoT)',
                      desc: 'Automated energy tracking, lighting sensors, and remote maintenance diagnostics.'
                    }
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => item.setter(!item.state)}
                      className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                        item.state
                          ? 'border-[#F26A36] bg-[#F26A36]/5'
                          : 'border-slate-200 dark:border-[#262B37]'
                      }`}
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">{item.desc}</p>
                      </div>
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
                        item.state ? 'bg-[#F26A36] border-[#F26A36] text-white' : 'border-slate-300 dark:border-[#262B37]'
                      }`}>
                        {item.state && <CheckCircle2 size={16} />}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between pt-4">
                  <button
                    onClick={() => setStep(2)}
                    className="px-5 py-2.5 text-xs font-bold uppercase text-slate-500 hover:text-slate-700 dark:hover:text-white"
                  >
                    &larr; Back
                  </button>
                  <button
                    onClick={() => setStep(4)}
                    className="px-6 py-3 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] flex items-center gap-2 shadow-lg shadow-[#F26A36]/20"
                  >
                    View Master Budget &rarr;
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-black uppercase text-slate-900 dark:text-white mb-1">
                    Parametric Cost Engineering Model Summary
                  </h3>
                  <p className="text-xs text-slate-500">
                    Master division distribution compliant with CSI / FIDIC commercial contracting guidelines.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    { label: 'Substructure & Foundation Piling (22%)', amount: budgetCalculations.substructure, pct: '22%' },
                    { label: 'Superstructure Concrete & Steel Core (35%)', amount: budgetCalculations.superstructure, pct: '35%' },
                    { label: 'Mechanical, Electrical, HVAC & Fire MEP (18%)', amount: budgetCalculations.mep, pct: '18%' },
                    { label: 'Architectural Glazing, Facade & Interior Finishes (17%)', amount: budgetCalculations.architecturalFinishes, pct: '17%' },
                    { label: 'Site Preliminaries, HSE & Engineering Oversight (8%)', amount: budgetCalculations.siteManagementHSE, pct: '8%' }
                  ].map((div, i) => (
                    <div key={i} className="p-4 bg-slate-50 dark:bg-[#0D0F12] rounded-xl border border-slate-200 dark:border-[#262B37]">
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-slate-700 dark:text-slate-300">{div.label}</span>
                        <span className="text-[#F26A36] font-mono">{formatCurrency(div.amount)}</span>
                      </div>
                      <div className="w-full bg-slate-200 dark:bg-[#262B37] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#F26A36] h-full rounded-full" style={{ width: div.pct }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 justify-between pt-4 border-t border-slate-100 dark:border-[#262B37]">
                  <button
                    onClick={() => setStep(3)}
                    className="px-5 py-2.5 text-xs font-bold uppercase text-slate-500 hover:text-slate-700 dark:hover:text-white"
                  >
                    &larr; Adjust Parameters
                  </button>

                  <div className="flex gap-2">
                    <button
                      onClick={handleExportPDF}
                      className="px-4 py-2.5 bg-slate-100 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] text-slate-700 dark:text-slate-200 text-xs font-black uppercase tracking-wider rounded-xl hover:border-[#F26A36] flex items-center gap-1.5"
                    >
                      <Download size={14} />
                      Export PDF
                    </button>
                    <button
                      onClick={() => setIsSubmitModalOpen(true)}
                      className="px-6 py-2.5 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] shadow-lg shadow-[#F26A36]/20 flex items-center gap-2"
                    >
                      <Send size={14} />
                      Lock in & Consult Engineers
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Quick Summary Sidebar (4 Cols) */}
          <div className="lg:col-span-4 bg-gradient-to-b from-slate-900 to-[#161920] rounded-3xl border border-[#262B37] p-6 text-white shadow-xl sticky top-32">
            <div className="flex items-center justify-between pb-4 border-b border-[#262B37]">
              <span className="text-xs font-black uppercase tracking-widest text-[#F26A36]">Live Cost Metric</span>
              <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-slate-300 font-mono">Currency: {currency}</span>
            </div>

            <div className="my-6">
              <span className="text-[11px] text-slate-400 uppercase tracking-wider block mb-1">
                Estimated Project Total ({currency})
              </span>
              <div className="text-3xl font-black text-white tracking-tight font-mono">
                {formatCurrency(budgetCalculations.totalEstimateXAF)}
              </div>
              <span className="text-[10px] text-slate-400 block mt-1">
                ≈ {formatAmount(convertFromXAF(budgetCalculations.totalEstimateXAF) / floorArea)} / m²
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300 py-4 border-t border-[#262B37]">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Floor Space:</span>
                <span className="font-bold text-white">{floorArea.toLocaleString()} m²</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Height:</span>
                <span className="font-bold text-white">{floorsCount} Floors ({basementsCount} Basements)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Soil Type:</span>
                <span className="font-bold text-white uppercase">{soilCondition}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Finish Level:</span>
                <span className="font-bold text-[#F26A36] uppercase">{finishLevel}</span>
              </div>
            </div>

            <button
              onClick={() => setIsSubmitModalOpen(true)}
              className="w-full mt-6 py-3.5 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] transition-all shadow-lg shadow-[#F26A36]/30 flex items-center justify-center gap-2"
            >
              Consult Senior Quantity Surveyor
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Lock In Modal */}
      {isSubmitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] max-w-lg w-full p-8 shadow-2xl">
            <h3 className="text-xl font-black uppercase text-slate-900 dark:text-white mb-1">
              Lock in Estimate for Engineering Audit
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Our registered Quantity Surveyors will review your {floorArea}m² parameters and dispatch an official verified BOQ proposal to your email.
            </p>

            {submitSuccess ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl text-center">
                <CheckCircle2 className="mx-auto text-emerald-500 mb-2" size={36} />
                <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-300 uppercase">Budget Model Logged</h4>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
                  Engineers alerted at kreboya603@gmail.com & notifications@krrgroup.online.
                </p>
              </div>
            ) : (
              <form onSubmit={handleLockInSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Client / Developer Name</label>
                  <input
                    type="text"
                    required
                    value={contactForm.clientName}
                    onChange={(e) => setContactForm({ ...contactForm, clientName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="e.g. Paul Biya Properties"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Email</label>
                    <input
                      type="email"
                      required
                      value={contactForm.clientEmail}
                      onChange={(e) => setContactForm({ ...contactForm, clientEmail: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="client@company.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Phone</label>
                    <input
                      type="tel"
                      required
                      value={contactForm.clientPhone}
                      onChange={(e) => setContactForm({ ...contactForm, clientPhone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="+237 6..."
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Site Location</label>
                  <input
                    type="text"
                    required
                    value={contactForm.projectLocation}
                    onChange={(e) => setContactForm({ ...contactForm, projectLocation: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="Yaoundé Bastos, Douala Bonanjo, Kribi..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">Additional Project Specifications</label>
                  <textarea
                    rows={3}
                    value={contactForm.notes}
                    onChange={(e) => setContactForm({ ...contactForm, notes: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="Provide land title dimensions, expected start quarter, or specific material preferences..."
                  />
                </div>

                {/* Anti-Robot Equation (2x+8x-8=12) & KRR Group Terms */}
                <AntiRobotEquationTerms
                  onValidityChange={(valid) => setIsVerified(valid)}
                  idPrefix="budget-lock"
                />

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-[#262B37]">
                  <button
                    type="button"
                    onClick={() => setIsSubmitModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500 uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !isVerified}
                    className="px-6 py-2.5 bg-[#F26A36] text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-[#ff7b4b] disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-[#F26A36]/20"
                  >
                    {isSubmitting ? 'Transmitting...' : 'Dispatch Model to Desk'}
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
