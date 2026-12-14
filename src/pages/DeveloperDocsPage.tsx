import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  Code, 
  Key, 
  Layers, 
  Copy, 
  Check, 
  ArrowRight, 
  ShieldCheck, 
  Server, 
  ExternalLink,
  ChevronRight,
  Database,
  Calculator,
  Cpu
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useBrand } from '../context/BrandContext';
import { DEFAULT_API_PRODUCTS } from '../services/apiPlatformService';

export const DeveloperDocsPage: React.FC = () => {
  const { brand } = useBrand();
  const [selectedEndpoint, setSelectedEndpoint] = useState<'boq' | 'concrete' | 'rebar' | 'rates'>('boq');
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2500);
  };

  return (
    <div className="min-h-screen bg-[#0D0F12] text-white pt-24 pb-20">
      <Helmet>
        <title>API Documentation & REST References - {brand.companyName}</title>
        <meta name="description" content="Technical REST API references, request payloads, authentication headers, and JSON responses for KRR Group Civil Engineering APIs." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-6 pt-6 pb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#262B37] pb-6 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F26A36] font-bold">
              <BookOpen size={14} />
              <span>Developer Reference v1.0.0</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black uppercase text-white mt-1">REST API Documentation</h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/developers/pricing"
              className="px-5 py-2.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#F26A36]/20"
            >
              Get API Key
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Navigation Sidebar */}
          <div className="space-y-4">
            <div className="bg-[#161920] p-4 rounded-2xl border border-[#262B37] space-y-1">
              <span className="text-[10px] font-mono uppercase text-slate-400 font-bold px-3 block mb-2">
                Available Endpoints
              </span>

              <button
                onClick={() => setSelectedEndpoint('boq')}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                  selectedEndpoint === 'boq'
                    ? 'bg-[#F26A36] text-white'
                    : 'text-slate-400 hover:text-white hover:bg-[#0D0F12]'
                }`}
              >
                <span>1. Parametric BOQ Calculation</span>
                <ChevronRight size={14} />
              </button>

              <button
                onClick={() => setSelectedEndpoint('concrete')}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                  selectedEndpoint === 'concrete'
                    ? 'bg-[#F26A36] text-white'
                    : 'text-slate-400 hover:text-white hover:bg-[#0D0F12]'
                }`}
              >
                <span>2. Concrete Mix & Volumes</span>
                <ChevronRight size={14} />
              </button>

              <button
                onClick={() => setSelectedEndpoint('rebar')}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                  selectedEndpoint === 'rebar'
                    ? 'bg-[#F26A36] text-white'
                    : 'text-slate-400 hover:text-white hover:bg-[#0D0F12]'
                }`}
              >
                <span>3. Rebar Tonnage & Cutting List</span>
                <ChevronRight size={14} />
              </button>

              <button
                onClick={() => setSelectedEndpoint('rates')}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                  selectedEndpoint === 'rates'
                    ? 'bg-[#F26A36] text-white'
                    : 'text-slate-400 hover:text-white hover:bg-[#0D0F12]'
                }`}
              >
                <span>4. Central Africa Market Rates</span>
                <ChevronRight size={14} />
              </button>
            </div>

            {/* Authentication Spec */}
            <div className="bg-[#161920] p-4 rounded-2xl border border-[#262B37] text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-white uppercase text-[11px]">
                <Key size={14} className="text-[#F26A36]" />
                <span>Authentication Header</span>
              </div>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                All requests must pass your cryptographic API Key in the Authorization header:
              </p>
              <div className="p-2 bg-[#0D0F12] rounded-lg font-mono text-[10px] text-emerald-400 break-all">
                Authorization: Bearer krr_live_...
              </div>
            </div>
          </div>

          {/* Main Documentation Body */}
          <div className="lg:col-span-3 space-y-8">
            {/* ENDPOINT 1: BOQ */}
            {selectedEndpoint === 'boq' && (
              <div className="space-y-6">
                <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 font-mono font-black text-xs">
                      POST
                    </span>
                    <span className="font-mono text-sm text-white font-bold">
                      https://krrgroup.online/api/v1/boq/calculate
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Computes a comprehensive structural Bill of Quantities (BOQ), civil engineering takeoff schedule, substructure foundation pricing, superstructure rebar, masonry, MEP, and contingency reserve.
                  </p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2">Request Body Schema (JSON)</h4>
                  <pre className="p-4 bg-[#0D0F12] rounded-xl font-mono text-xs text-slate-300 border border-[#262B37]">
{`{
  "projectType": "Commercial High-Rise" | "Residential Villa" | "Industrial Warehouse" | "Road Infrastructure",
  "builtAreaSqm": 2400,
  "floorsCount": 6,
  "finishTier": "Standard" | "Premium" | "Luxury Enterprise",
  "foundationType": "Shallow Pad Footing" | "Raft Foundation" | "Bored Piles"
}`}
                  </pre>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2">Sample Response (200 OK)</h4>
                  <pre className="p-4 bg-[#0D0F12] rounded-xl font-mono text-xs text-emerald-400 border border-[#262B37] overflow-x-auto">
{`{
  "ok": true,
  "status": 200,
  "totalEstimateXaf": 540000000,
  "unitCostPerSqm": 450000,
  "currency": "XAF",
  "breakdown": {
    "earthworksAndFoundation": 92000000,
    "superstructureRebarAndConcrete": 170000000,
    "masonryAndFinishes": 185000000,
    "mepElectricalPlumbing": 93000000
  },
  "contingencyReserve": 43200000,
  "calculationLatencyMs": 28
}`}
                  </pre>
                </div>
              </div>
            )}

            {/* ENDPOINT 2: CONCRETE MIX */}
            {selectedEndpoint === 'concrete' && (
              <div className="space-y-6">
                <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 font-mono font-black text-xs">
                      POST
                    </span>
                    <span className="font-mono text-sm text-white font-bold">
                      https://krrgroup.online/api/v1/structural/concrete-volume
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Calculates precise batch mix ratios (Cement 50kg bags, washed sand m³, crushed basalt m³, water liters) according to Eurocode 2 (EN 1992-1-1) and NF P 18-305.
                  </p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2">Request Body Schema (JSON)</h4>
                  <pre className="p-4 bg-[#0D0F12] rounded-xl font-mono text-xs text-slate-300 border border-[#262B37]">
{`{
  "concreteGrade": "C25/30" | "C30/37" | "C35/45",
  "totalVolumeM3": 120,
  "exposureClass": "XC1" | "XC4" | "XS1",
  "aggregateMaxMm": 20
}`}
                  </pre>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2">Sample Response (200 OK)</h4>
                  <pre className="p-4 bg-[#0D0F12] rounded-xl font-mono text-xs text-emerald-400 border border-[#262B37] overflow-x-auto">
{`{
  "ok": true,
  "status": 200,
  "volumeM3": 120,
  "mixDesign": {
    "cementBags50kg": 840,
    "sandM3": 48.0,
    "crushedAggregateM3": 96.0,
    "waterLiters": 21600
  },
  "estimatedCostXaf": 11400000,
  "slumpTargetMm": "160 - 200 (S4 High Flow)"
}`}
                  </pre>
                </div>
              </div>
            )}

            {/* ENDPOINT 3: REBAR SCHEDULE */}
            {selectedEndpoint === 'rebar' && (
              <div className="space-y-6">
                <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 font-mono font-black text-xs">
                      POST
                    </span>
                    <span className="font-mono text-sm text-white font-bold">
                      https://krrgroup.online/api/v1/structural/rebar-schedule
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Calculates high-tensile rebar (FeE500) metric tonnage, bar bending schedules, lap lengths, stirrup distributions, and wastage allowances.
                  </p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2">Request Body Schema (JSON)</h4>
                  <pre className="p-4 bg-[#0D0F12] rounded-xl font-mono text-xs text-slate-300 border border-[#262B37]">
{`{
  "structuralElements": [
    { "type": "Columns", "count": 24, "diameterMm": 16, "lengthM": 3.8 },
    { "type": "Beams", "count": 18, "diameterMm": 20, "lengthM": 6.5 }
  ],
  "steelGrade": "FeE500",
  "lapFactorPercentage": 10
}`}
                  </pre>
                </div>
              </div>
            )}

            {/* ENDPOINT 4: RATES */}
            {selectedEndpoint === 'rates' && (
              <div className="space-y-6">
                <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded bg-blue-500/20 text-blue-400 font-mono font-black text-xs">
                      GET
                    </span>
                    <span className="font-mono text-sm text-white font-bold">
                      https://krrgroup.online/api/v1/rates/central-africa
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    Returns live market procurement rates for civil materials across Cameroon (Yaoundé, Douala, Bafoussam, Kribi, Garoua).
                  </p>

                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 pt-2">Sample Response (200 OK)</h4>
                  <pre className="p-4 bg-[#0D0F12] rounded-xl font-mono text-xs text-emerald-400 border border-[#262B37] overflow-x-auto">
{`{
  "ok": true,
  "currency": "XAF",
  "zone": "Central Africa (CEMAC)",
  "rates": {
    "cementCimencamCPJ35Bag50kg": 4900,
    "cementCimafCPJ42Bag50kg": 5400,
    "sanagaRiverSandPerM3": 9500,
    "crushedBasaltGravelPerM3": 16000,
    "rebarFeE500PerMetricTon": 585000,
    "readyMixConcreteC25M3": 88000
  },
  "lastUpdated": "2026-09-01T12:00:00Z"
}`}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
