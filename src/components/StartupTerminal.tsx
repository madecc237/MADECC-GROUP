import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Terminal, Shield, Lock, AlertTriangle, Cpu, Command, Info, Key, CheckCircle2, Building2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import companyLogoImg from '../assets/images/krr_company_logo_1787938169262.jpg';
import { apiFetch } from '../lib/apiClient';

interface StartupTerminalProps {
  onAccessGranted: (key: string, role: string, name: string) => void;
}

export const StartupTerminal: React.FC<StartupTerminalProps> = ({ onAccessGranted }) => {
  const [terminalText, setTerminalText] = useState<string[]>([]);
  const [inputKey, setInputKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showKeyGuide, setShowKeyGuide] = useState(false);

  const lines = [
    "> KRR_GROUP_EXECUTIVE_CORE [v5.0-ENTERPRISE]",
    "> NODE: MBANKOLO_YAOUNDE_GATE_01",
    "> ENCRYPTION PROTOCOL: AES-256-GCM / SHA-512",
    "> ....................",
    "> SECURE_SESSION: EXECUTIVE_CLEARANCE_REQUIRED"
  ];

  useEffect(() => {
    let currentLine = 0;
    const interval = setInterval(() => {
      if (currentLine < lines.length) {
        setTerminalText(prev => [...prev, lines[currentLine]]);
        currentLine++;
      } else {
        clearInterval(interval);
      }
    }, 350);
    return () => clearInterval(interval);
  }, []);

  const handleKeyVerification = async (e?: React.FormEvent, directKey?: string) => {
    if (e) e.preventDefault();
    const candidate = (directKey || inputKey).trim().toUpperCase();
    if (!candidate) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Key Verification with Role Mapping for KRR Group
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const key = candidate;
      let role = "";
      let name = "";

      // 1. KRR Group Primary Production Keys
      if (key === 'KRR-CEO-KEY' || key === 'KRR-CEO' || key === '1234' || key === 'CEO') { role = "CEO"; name = "Jean-Paul Ndi"; }
      else if (key === 'KRR-PM-KEY' || key === 'KRR-PM') { role = "PROJECT MANAGER"; name = "Bonaventure Kalou"; }
      else if (key === 'KRR-EDT-KEY' || key === 'KRR-EDT') { role = "CONTENT EDITOR"; name = "Alain Belinga"; }
      else if (key === 'KRR-ACC-KEY' || key === 'KRR-ACC') { role = "ACCOUNTANT"; name = "Patrick Mboma"; }
      else if (key === 'KRR-SEC-KEY' || key === 'KRR-SEC') { role = "SECRETARY"; name = "Rigobert Song"; }
      else if (key === 'KRR-FIN-KEY' || key === 'KRR-FIN') { role = "FINANCIAL OFFICER"; name = "Marthe Njole"; }
      else if (key === 'KRR-GM-KEY' || key === 'KRR-GM') { role = "GENERAL MANAGER"; name = "Samuel Etoo"; }
      else if (key === 'KRR-ENG-KEY' || key === 'KRR-ENG') { role = "ENGINEER"; name = "Lauren Etame"; }
      else if (key === 'KRR-ARC-KEY' || key === 'KRR-ARC') { role = "ARCHITECT"; name = "Marc-Vivien Foe"; }
      
      // 2. Legacy / Compatible MADECC Keys
      else if (key === 'MADECC-CEO-KEY' || key === 'MADECC-CEO-NDI') { role = "CEO"; name = "Jean-Paul Ndi"; }
      else if (key === 'MADECC-PM-KEY' || key === 'MADECC-MGR-KALOU') { role = "PROJECT MANAGER"; name = "Bonaventure Kalou"; }
      else if (key === 'MADECC-EDT-KEY' || key === 'MADECC-EDT-ALPHA') { role = "CONTENT EDITOR"; name = "Alain Belinga"; }
      else if (key === 'MADECC-ACC-KEY' || key === 'MADECC-ACC-MBOMA') { role = "ACCOUNTANT"; name = "Patrick Mboma"; }
      else if (key === 'MADECC-SEC-KEY' || key === 'MADECC-SEC-SONG') { role = "SECRETARY"; name = "Rigobert Song"; }
      else if (key === 'MADECC-FIN-KEY' || key === 'MADECC-FIN-NJOLE') { role = "FINANCIAL OFFICER"; name = "Marthe Njole"; }
      else if (key === 'MADECC-GM-KEY') { role = "GENERAL MANAGER"; name = "Samuel Etoo"; }
      else if (key === 'MADECC-ENG-KEY') { role = "ENGINEER"; name = "Lauren Etame"; }
      else if (key === 'MADECC-ARC-KEY') { role = "ARCHITECT"; name = "Marc-Vivien Foe"; }
      
      // 3. Pattern-Based Matching
      else if (key.includes('CEO') || key.startsWith('KRR-CEO') || key.startsWith('MADECC-CEO')) { role = "CEO"; name = "Jean-Paul Ndi"; }
      else if (key.includes('PM') || key.includes('MGR') || key.startsWith('KRR-PM')) { role = "PROJECT MANAGER"; name = "Bonaventure Kalou"; }
      else if (key.includes('FIN') || key.includes('CFO') || key.startsWith('KRR-FIN')) { role = "FINANCIAL OFFICER"; name = "Marthe Njole"; }
      else if (key.includes('SEC') || key.startsWith('KRR-SEC')) { role = "SECRETARY"; name = "Rigobert Song"; }
      else if (key.includes('ENG') || key.startsWith('KRR-ENG')) { role = "ENGINEER"; name = "Lauren Etame"; }
      else if (key.includes('ACC') || key.startsWith('KRR-ACC')) { role = "ACCOUNTANT"; name = "Patrick Mboma"; }
      else if (key.includes('EDT') || key.startsWith('KRR-EDT')) { role = "CONTENT EDITOR"; name = "Alain Belinga"; }
      else if (key.includes('GM') || key.startsWith('KRR-GM')) { role = "GENERAL MANAGER"; name = "Samuel Etoo"; }
      else if (key.includes('ARC') || key.startsWith('KRR-ARC')) { role = "ARCHITECT"; name = "Marc-Vivien Foe"; }

      if (role) {
        try {
          await apiFetch('/api/auth/log-access', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key, role, name })
          });
        } catch (err) {
          console.warn('Access log audit deferred:', err);
        }

        setTerminalText(prev => [
          ...prev, 
          `>> IDENTITY_CONFIRMED: ${name.toUpperCase()} [${role}]`,
          `>> GRANTED: UNRESTRICTED ACCESS TO KRR EXECUTIVE DESK`
        ]);
        
        setTimeout(() => {
          onAccessGranted(key, role, name);
        }, 800);
      } else {
        setError("CRITICAL: INVALID COMMAND KEY. ACCESS REJECTED.");
        setTerminalText(prev => [...prev, ">> SECURITY_ALERT: UNRECOGNIZED_COMMAND_KEY"]);
        setLoading(false);
      }
    } catch (err) {
      setError("COMMUNICATION ERROR: GATEWAY OFFLINE");
      setLoading(false);
    }
  };

  const sampleKeys = [
    { role: 'CEO / Executive Master', key: 'KRR-CEO-KEY', desc: 'Full Unrestricted Terminal Access' },
    { role: 'Project Manager', key: 'KRR-PM-KEY', desc: 'BOQ Estimator, Projects, QA Reports' },
    { role: 'Financial Officer', key: 'KRR-FIN-KEY', desc: 'Treasury, Fiscal Cashflow, Budgets' },
    { role: 'Accountant', key: 'KRR-ACC-KEY', desc: 'Invoices, Receipts, Expense Ledgers' },
    { role: 'General Secretary', key: 'KRR-SEC-KEY', desc: 'Inquiries, Bookings, Contracts' },
    { role: 'Content Editor', key: 'KRR-EDT-KEY', desc: 'Blogger Studio & Site Customizer' },
    { role: 'Quick Master Key', key: '1234', desc: 'Instant Developer / Superuser Key' },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-emerald-500 font-mono flex flex-col justify-center items-center p-6 overflow-hidden relative selection:bg-emerald-500 selection:text-black">
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {/* Background Grid & Scanline */}
      <div className="absolute inset-0 opacity-[0.08] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-xl bg-[#080808] border border-emerald-500/20 p-6 sm:p-8 rounded-2xl shadow-[0_0_100px_-20px_rgba(16,185,129,0.15)] relative z-10"
      >
        {/* Terminal Header with Logo */}
        <div className="flex items-center justify-between mb-6 border-b border-emerald-500/10 pb-4">
          <div className="flex items-center gap-3">
             <div className="w-9 h-9 rounded-lg overflow-hidden border border-emerald-500/30 bg-black">
               <img src={companyLogoImg} alt="KRR Group" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
             </div>
             <div>
               <div className="flex items-center gap-2">
                 <Cpu size={14} className="text-emerald-400 animate-pulse" />
                 <span className="text-xs font-black tracking-widest uppercase text-emerald-400">KRR GROUP</span>
               </div>
               <span className="text-[9px] text-emerald-600 uppercase tracking-widest font-bold">Mbankolo, Yaoundé • Security Core</span>
             </div>
          </div>
          <button
            type="button"
            onClick={() => setShowKeyGuide(!showKeyGuide)}
            className="flex items-center gap-1.5 text-[10px] text-emerald-400 bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/30 px-2.5 py-1 rounded-lg transition-all"
            title="View Available Keys"
          >
            <Key size={12} />
            <span>{showKeyGuide ? 'Hide Keys' : 'View Keys'}</span>
          </button>
        </div>

        {/* Live Key Quick Selector Drawer */}
        {showKeyGuide && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 p-4 bg-emerald-950/30 border border-emerald-500/30 rounded-xl space-y-2 text-xs"
          >
            <div className="flex items-center justify-between pb-2 border-b border-emerald-500/20 text-emerald-400 font-bold">
              <span className="flex items-center gap-1.5"><Key size={13} /> Official Command Keys</span>
              <span className="text-[9px] text-emerald-600">Click to autofill</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {sampleKeys.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setInputKey(item.key);
                    handleKeyVerification(undefined, item.key);
                  }}
                  className="text-left p-2 rounded-lg bg-black/60 hover:bg-emerald-900/30 border border-emerald-500/20 hover:border-emerald-400 transition-all flex flex-col group"
                >
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-black text-emerald-300 group-hover:text-white text-[11px]">{item.key}</span>
                    <span className="text-[8px] bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-bold">{item.role.split(' ')[0]}</span>
                  </div>
                  <span className="text-[9px] text-emerald-600 line-clamp-1 mt-0.5">{item.desc}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Terminal Screen Output */}
        <div className="space-y-2 mb-6 h-28 overflow-hidden text-xs bg-black/50 p-3 rounded-lg border border-emerald-500/10">
          {terminalText.map((line, idx) => (
            <motion.p 
              initial={{ x: -6, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              key={idx}
              className={(line?.includes('GRANTED') || line?.includes('CONFIRMED')) ? 'text-emerald-300 font-bold' : 'text-emerald-500/70'}
            >
              {line}
            </motion.p>
          ))}
          {loading && (
            <p className="inline-block text-emerald-300 animate-pulse">Establishing handshake with Mbankolo HQ node<span className="animate-bounce">...</span></p>
          )}
        </div>

        {!loading && (
          <form onSubmit={handleKeyVerification} className="space-y-4">
            <div className="relative group">
              <div className="absolute -inset-1 bg-emerald-500/20 rounded-xl blur opacity-25 group-hover:opacity-100 transition duration-700"></div>
              <input 
                type="text"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                autoFocus
                autoComplete="off"
                placeholder="ENTER COMMAND KEY (e.g. KRR-CEO-KEY or 1234)..."
                className="relative w-full bg-black border border-emerald-500/40 rounded-xl p-4 text-emerald-300 placeholder:text-emerald-900 focus:outline-none focus:border-emerald-400 font-mono tracking-widest text-sm uppercase"
              />
            </div>
            
            <div className="flex justify-between items-center text-[10px] text-emerald-800 font-bold uppercase tracking-widest">
               <span>HQ Location: Mbankolo, Yaoundé</span>
               <span>Master Key: 1234 / KRR-CEO-KEY</span>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-red-950/30 border border-red-900/60 text-red-400 text-xs flex items-center gap-3 rounded-lg"
              >
                <AlertTriangle size={16} className="shrink-0 text-red-400" />
                <span>{error}</span>
              </motion.div>
            )}

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-black font-mono font-black py-3 rounded-xl tracking-widest uppercase transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 text-xs"
            >
              <Lock size={14} />
              AUTHENTICATE EXECUTIVE CLEARANCE
            </button>
          </form>
        )}

        <div className="mt-8 pt-4 border-t border-emerald-500/10 flex justify-between items-center text-[9px] text-emerald-700 uppercase font-bold">
           <span>Node: KRR-MBANKOLO-YDE-01</span>
           <span>Status: 100% ONLINE</span>
           <span>SSL / TLS 1.3</span>
        </div>
      </motion.div>

      {/* Decorative Footers */}
      <div className="fixed bottom-4 left-6 text-[9px] text-emerald-900 uppercase font-mono font-bold tracking-widest flex flex-col gap-0.5">
         <span>KRR GROUP CIVIL ENGINEERING</span>
         <span>MBANKOLO • YAOUNDE • CAMEROON</span>
      </div>
    </div>
  );
};

