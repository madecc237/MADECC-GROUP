import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Code, 
  Terminal, 
  Zap, 
  Layers, 
  Key, 
  ArrowRight, 
  CheckCircle2, 
  Copy, 
  Check, 
  ShieldCheck, 
  Database, 
  Calculator, 
  Play, 
  Activity,
  HardHat,
  Cpu,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useBrand } from '../context/BrandContext';
import { useCurrency } from '../context/CurrencyContext';
import { DEFAULT_API_PRODUCTS, apiPlatformService } from '../services/apiPlatformService';

const CODE_EXAMPLES = {
  curl: `curl -X POST https://krrgroup.online/api/v1/boq/calculate \\
  -H "Authorization: Bearer YOUR_KRR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "projectType": "Commercial High-Rise",
    "builtAreaSqm": 2400,
    "floorsCount": 6,
    "finishTier": "Premium"
  }'`,
  javascript: `const response = await fetch("https://krrgroup.online/api/v1/boq/calculate", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_KRR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    projectType: "Commercial High-Rise",
    builtAreaSqm: 2400,
    floorsCount: 6,
    finishTier: "Premium"
  })
});
const data = await response.json();
console.log("Total BOQ Estimate:", data.totalEstimateXaf);`,
  typescript: `import { KrrEngineeringClient } from '@krrgroup/sdk';

const client = new KrrEngineeringClient({
  apiKey: process.env.KRR_API_KEY
});

const boq = await client.boq.calculate({
  projectType: 'Commercial High-Rise',
  builtAreaSqm: 2400,
  floorsCount: 6,
  finishTier: 'Premium'
});

console.log(\`Estimated Capital: \${boq.totalEstimateXaf} XAF\`);`,
  python: `import requests

url = "https://krrgroup.online/api/v1/boq/calculate"
headers = {
    "Authorization": "Bearer YOUR_KRR_API_KEY",
    "Content-Type": "application/json"
}
payload = {
    "projectType": "Commercial High-Rise",
    "builtAreaSqm": 2400,
    "floorsCount": 6,
    "finishTier": "Premium"
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`,
  php: `<?php
$curl = curl_init();

curl_setopt_array($curl, [
  CURLOPT_URL => "https://krrgroup.online/api/v1/boq/calculate",
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST => true,
  CURLOPT_HTTPHEADER => [
    "Authorization: Bearer YOUR_KRR_API_KEY",
    "Content-Type: application/json"
  ],
  CURLOPT_POSTFIELDS => json_encode([
    "projectType" => "Commercial High-Rise",
    "builtAreaSqm" => 2400,
    "floorsCount" => 6,
    "finishTier" => "Premium"
  ])
]);

$response = curl_exec($curl);
curl_close($curl);
echo $response;
?>`
};

export const DeveloperPortalPage: React.FC = () => {
  const { brand } = useBrand();
  const { formatCurrency } = useCurrency();
  const [selectedLang, setSelectedLang] = useState<'curl' | 'javascript' | 'typescript' | 'python' | 'php'>('curl');
  const [copiedCode, setCopiedCode] = useState(false);
  const [activePlaygroundTab, setActivePlaygroundTab] = useState<'boq' | 'concrete' | 'rebar' | 'rates'>('boq');

  const [playgroundInput, setPlaygroundInput] = useState({
    area: 1200,
    grade: 'C25/30',
    type: 'Commercial Building'
  });

  const [playgroundOutput, setPlaygroundOutput] = useState<any>({
    status: 200,
    ok: true,
    totalEstimateXaf: 540000000,
    breakdown: {
      substructureConcrete: 92000000,
      superstructureRebar: 170000000,
      masonryAndFinishes: 185000000,
      mepElectricalPlumbing: 93000000
    },
    contingencyReserve: 43200000,
    unitCostPerSqm: 450000,
    currency: 'XAF',
    calculationLatencyMs: 28
  });

  const [isExecutingSandbox, setIsExecutingSandbox] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(CODE_EXAMPLES[selectedLang]);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleRunLiveSandbox = async () => {
    setIsExecutingSandbox(true);
    try {
      const result = await apiPlatformService.executeCalculation('/api/v1/boq/calculate', 'krr_live_demo_key', {
        projectType: playgroundInput.type,
        builtAreaSqm: playgroundInput.area,
        floorsCount: 4,
        finishTier: 'Premium'
      });
      setPlaygroundOutput({ status: result.status, ok: result.ok, ...(result.data || {}) });
    } catch (err: any) {
      setPlaygroundOutput({ status: 500, ok: false, error: err?.message || 'Execution failed' });
    } finally {
      setIsExecutingSandbox(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0F12] text-white pt-24 pb-20">
      <Helmet>
        <title>Developer Platform & Civil Calculation APIs - {brand.companyName}</title>
        <meta name="description" content="Integrate automated BOQ calculation, structural concrete volume estimations, rebar tonnage schedules, and real-time Cameroon construction material rates into your software." />
      </Helmet>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 pt-10 pb-16">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F26A36]/10 border border-[#F26A36]/30 text-[#F26A36] text-xs font-mono font-bold uppercase tracking-widest">
            <Cpu size={14} />
            <span>KRR Developer Ecosystem & Paid APIs</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white leading-none">
            Structural & Civil Calculations as an API
          </h1>

          <p className="text-sm sm:text-base text-slate-400 font-light leading-relaxed">
            Harness KRR Group's verified Central African civil engineering models. Generate BOQs, compute concrete mix volumes, calculate rebar schedules, and fetch real-time market rates directly via high-speed REST endpoints.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              to="/developers/pricing"
              className="px-8 py-3.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-xl shadow-[#F26A36]/25 flex items-center gap-2"
            >
              <span>Get API Key & Pricing</span>
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/developers/docs"
              className="px-8 py-3.5 bg-[#161920] hover:bg-[#262B37] text-white text-xs font-bold uppercase tracking-wider rounded-xl border border-[#262B37] transition-all flex items-center gap-2"
            >
              <BookOpen size={16} />
              <span>Read API Docs</span>
            </Link>

            <Link
              to="/developers/dashboard"
              className="px-8 py-3.5 bg-[#161920] hover:bg-[#262B37] text-slate-300 hover:text-white text-xs font-bold uppercase tracking-wider rounded-xl border border-[#262B37] transition-all flex items-center gap-2"
            >
              <Key size={16} />
              <span>Developer Console</span>
            </Link>
          </div>
        </div>

        {/* Code Showcase Terminal */}
        <div className="mt-14 max-w-4xl mx-auto bg-[#161920] rounded-2xl border border-[#262B37] overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between px-4 py-3 bg-[#0D0F12] border-b border-[#262B37]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/80" />
              <span className="w-3 h-3 rounded-full bg-amber-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="ml-2 text-xs font-mono text-slate-400">api.krrgroup.online</span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(['curl', 'javascript', 'typescript', 'python', 'php'] as const).map((lang) => (
                <button
                  key={lang}
                  onClick={() => setSelectedLang(lang)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono uppercase font-bold transition-all ${
                    selectedLang === lang
                      ? 'bg-[#F26A36] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
              <button
                onClick={handleCopy}
                className="ml-2 p-1.5 rounded-md bg-[#262B37] hover:bg-[#323847] text-slate-300"
                title="Copy Code"
              >
                {copiedCode ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          <pre className="p-6 font-mono text-xs text-slate-300 overflow-x-auto leading-relaxed selection:bg-[#F26A36] selection:text-white">
            {CODE_EXAMPLES[selectedLang]}
          </pre>
        </div>
      </div>

      {/* Core API Products Grid */}
      <div className="max-w-7xl mx-auto px-6 py-16 border-t border-[#262B37]/60">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-mono text-[#F26A36] uppercase tracking-widest font-bold">API Product Suite</span>
          <h2 className="text-2xl sm:text-4xl font-black uppercase text-white mt-1">
            Engineered For Construction Software
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-2">
            Standardized JSON payloads with sub-50ms latency, built on verified Cameroon civil rates and Eurocode / FIDIC standards.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DEFAULT_API_PRODUCTS.map((prod) => (
            <div
              key={prod.id}
              className="bg-[#161920] p-6 sm:p-8 rounded-2xl border border-[#262B37] hover:border-[#F26A36] transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-[#F26A36] bg-[#0D0F12] px-2.5 py-1 rounded-lg border border-[#262B37]">
                    {prod.category}
                  </span>
                  <span className="text-xs font-mono text-slate-500">{prod.version}</span>
                </div>

                <h3 className="text-lg font-black text-white mt-3 group-hover:text-[#F26A36] transition-colors">
                  {prod.name}
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{prod.description}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#262B37] flex items-center justify-between">
                <span className="text-xs font-mono text-[#F26A36]">{prod.endpointPrefix}/*</span>
                <Link
                  to="/developers/docs"
                  className="text-xs font-bold text-white hover:text-[#F26A36] flex items-center gap-1 transition-colors"
                >
                  <span>View Documentation</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Live Playground */}
      <div className="max-w-7xl mx-auto px-6 py-16 border-t border-[#262B37]/60">
        <div className="bg-[#161920] rounded-3xl border border-[#262B37] p-6 sm:p-10 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#262B37] pb-6 mb-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-[#F26A36] font-bold">Interactive Sandbox</span>
              <h3 className="text-xl sm:text-2xl font-black uppercase text-white mt-1">Live API Sandbox & Playground</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-mono text-emerald-400">Sandbox Key Active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Input Controls */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Request Parameters</h4>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Project Classification</label>
                <select
                  value={playgroundInput.type}
                  onChange={(e) => {
                    const newType = e.target.value;
                    setPlaygroundInput(prev => ({ ...prev, type: newType }));
                    setPlaygroundOutput((prev: any) => ({
                      ...prev,
                      totalEstimateXaf: playgroundInput.area * (newType.includes('High-Rise') ? 500000 : 420000)
                    }));
                  }}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="Commercial High-Rise">Commercial High-Rise Complex</option>
                  <option value="Residential Villa">Luxury Residential Villa</option>
                  <option value="Industrial Logistics Warehouse">Industrial Logistics Warehouse</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Built Surface Area (m²)</label>
                <input
                  type="number"
                  value={playgroundInput.area}
                  onChange={(e) => {
                    const newArea = Number(e.target.value);
                    setPlaygroundInput(prev => ({ ...prev, area: newArea }));
                    setPlaygroundOutput((prev: any) => ({
                      ...prev,
                      totalEstimateXaf: newArea * 450000
                    }));
                  }}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] text-xs font-mono space-y-1 text-slate-400">
                <p>Endpoint: <span className="text-emerald-400">POST /api/v1/boq/calculate</span></p>
                <p>Auth: <span className="text-[#F26A36]">Bearer krr_live_demo_key</span></p>
              </div>

              <button
                type="button"
                onClick={handleRunLiveSandbox}
                disabled={isExecutingSandbox}
                className="w-full py-3 bg-[#F26A36] hover:bg-[#ff7b47] disabled:opacity-60 text-white text-xs font-black uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#F26A36]/20"
              >
                <Play size={14} />
                <span>{isExecutingSandbox ? 'Executing Live API...' : 'Run Live API Request'}</span>
              </button>
            </div>

            {/* Output Response */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Live JSON Response</h4>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                  200 OK • {playgroundOutput.calculationLatencyMs}ms
                </span>
              </div>

              <div className="bg-[#0D0F12] rounded-2xl border border-[#262B37] p-4 max-h-72 overflow-y-auto font-mono text-xs text-slate-300">
                <pre>{JSON.stringify(playgroundOutput, null, 2)}</pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
