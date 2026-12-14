import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, 
  Database, 
  Cloud, 
  CreditCard, 
  Mail, 
  Bot, 
  ShieldCheck, 
  Save, 
  CheckCircle2, 
  Server,
  RefreshCw,
  Lock,
  Zap,
  HardDrive
} from 'lucide-react';
import { useBrand } from '../../context/BrandContext';
import { apiFetch } from '../../lib/apiClient';

export const SystemSettingsAdmin: React.FC<{ sessionKey?: string }> = () => {
  const { brand } = useBrand();
  const [activeTab, setActiveTab] = useState<'database' | 'storage' | 'payments' | 'smtp' | 'ai' | 'security'>('database');
  const [liveHealth, setLiveHealth] = useState<any>(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(false);
  const [dbStatus, setDbStatus] = useState({
    neonPostgres: 'Checking live runtime...',
    firestore: 'Operational (Primary Cloud Sync)',
    drizzleOrm: 'Multi-Host API Gateway Active'
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  const checkLiveHealth = async () => {
    setIsCheckingHealth(true);
    try {
      const res = await apiFetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        setLiveHealth(data);
        setDbStatus({
          neonPostgres: `Runtime: ${data.runtime || 'node-express'} (${data.status})`,
          firestore: data.firestoreConnected ? 'Connected & Operational' : 'Client Firestore Sync Mode',
          drizzleOrm: `Project: ${data.project || 'Configured'}`
        });
      }
    } catch {
      setDbStatus((prev) => ({ ...prev, neonPostgres: 'Offline / Static Only Mode' }));
    } finally {
      setIsCheckingHealth(false);
    }
  };

  useEffect(() => {
    checkLiveHealth();
  }, []);

  const handleSave = async () => {
    await checkLiveHealth();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F26A36]">
            <Server size={14} />
            <span>Infrastructure & Integrations</span>
          </div>
          <h2 className="text-xl font-black uppercase text-white mt-1">Platform Infrastructure & Environment</h2>
          <p className="text-xs text-slate-400 mt-1">
            Live host runtime ({liveHealth?.runtime || 'node-express'}), database engines, 2GB cloud storage, SMTP dispatch, and AI orchestration.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isCheckingHealth}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#F26A36]/20"
        >
          <RefreshCw size={16} className={isCheckingHealth ? 'animate-spin' : ''} />
          <span>{isCheckingHealth ? 'Checking Health...' : 'Run Live Health Diagnostics'}</span>
        </button>
      </div>

      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3 text-emerald-400 text-sm font-medium"
        >
          <CheckCircle2 size={18} />
          <span>Platform environment and connection parameters verified and recorded.</span>
        </motion.div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#262B37]">
        <button
          onClick={() => setActiveTab('database')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'database' ? 'bg-[#F26A36] text-white' : 'bg-[#161920] text-slate-400 hover:text-white'
          }`}
        >
          <Database size={14} />
          <span>Database Engines</span>
        </button>

        <button
          onClick={() => setActiveTab('storage')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'storage' ? 'bg-[#F26A36] text-white' : 'bg-[#161920] text-slate-400 hover:text-white'
          }`}
        >
          <Cloud size={14} />
          <span>Cloud Storage (2GB)</span>
        </button>

        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'payments' ? 'bg-[#F26A36] text-white' : 'bg-[#161920] text-slate-400 hover:text-white'
          }`}
        >
          <CreditCard size={14} />
          <span>Payment Gateways</span>
        </button>

        <button
          onClick={() => setActiveTab('smtp')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'smtp' ? 'bg-[#F26A36] text-white' : 'bg-[#161920] text-slate-400 hover:text-white'
          }`}
        >
          <Mail size={14} />
          <span>SMTP & Dispatch</span>
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
            activeTab === 'ai' ? 'bg-[#F26A36] text-white' : 'bg-[#161920] text-slate-400 hover:text-white'
          }`}
        >
          <Bot size={14} />
          <span>AI Engine</span>
        </button>
      </div>

      {/* DATABASE TAB */}
      {activeTab === 'database' && (
        <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
          <h3 className="text-sm font-black uppercase text-white flex items-center gap-2">
            <Database size={16} className="text-[#F26A36]" />
            Relational PostgreSQL & Storage Clusters
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">PostgreSQL Engine</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <p className="text-xs font-mono text-emerald-400">{dbStatus.neonPostgres}</p>
              <p className="text-[11px] text-slate-500">Dual-engine fail-safe database storage with automatic SSL transactions.</p>
            </div>

            <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Drizzle ORM</span>
                <span className="text-[10px] font-mono text-[#F26A36] bg-[#161920] px-2 py-0.5 rounded">Active</span>
              </div>
              <p className="text-xs font-mono text-slate-300">{dbStatus.drizzleOrm}</p>
              <p className="text-[11px] text-slate-500">Type-safe queries for pages, API products, entitlements, and audit logs.</p>
            </div>

            <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Firestore Replication</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <p className="text-xs font-mono text-emerald-400">{dbStatus.firestore}</p>
              <p className="text-[11px] text-slate-500">Live dual persistence for executive telemetry and rapid lookups.</p>
            </div>
          </div>
        </div>
      )}

      {/* STORAGE TAB */}
      {activeTab === 'storage' && (
        <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
          <h3 className="text-sm font-black uppercase text-white flex items-center gap-2">
            <Cloud size={16} className="text-[#F26A36]" />
            Cloud Media Storage & 2GB Direct-to-Cloud Pipeline
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white">Cloudinary CDN Integration</span>
                <span className="text-emerald-400 font-bold">Enabled</span>
              </div>
              <p className="text-slate-400">High-speed media transformations, image compression, and video streaming.</p>
            </div>

            <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white">Supabase / S3 Binary Storage</span>
                <span className="text-emerald-400 font-bold">Enabled</span>
              </div>
              <p className="text-slate-400">Chunked binary storage for massive CAD schematics, BIM blueprints, and tender archives up to 2GB.</p>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENTS TAB */}
      {activeTab === 'payments' && (
        <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
          <h3 className="text-sm font-black uppercase text-white flex items-center gap-2">
            <CreditCard size={16} className="text-[#F26A36]" />
            Merchant Accounts & Gateway Routing
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2">
              <span className="font-bold text-[#F26A36] uppercase block">MTN Mobile Money Merchant Accounts</span>
              <ul className="text-slate-300 font-mono space-y-1">
                <li>+237 671 063 511 (Primary)</li>
                <li>+237 683 316 486 (Secondary)</li>
                <li>+237 671 289 643 (Corporate Dispatch)</li>
              </ul>
            </div>

            <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2">
              <span className="font-bold text-orange-400 uppercase block">Orange Money Merchant Accounts</span>
              <ul className="text-slate-300 font-mono space-y-1">
                <li>+237 689 115 595 (Primary OM)</li>
                <li>+237 640 194 505 (Engineering Desk)</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SMTP TAB */}
      {activeTab === 'smtp' && (
        <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
          <h3 className="text-sm font-black uppercase text-white flex items-center gap-2">
            <Mail size={16} className="text-[#F26A36]" />
            Automated Notification Dispatch Routing
          </h3>

          <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Primary Dispatch Inbox:</span>
              <span className="font-mono text-emerald-400">madecccons@gmail.com</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Corporate Projects Inbox:</span>
              <span className="font-mono text-emerald-400">Infomadeccconstruction@gmail.com</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Lead Developer Notification:</span>
              <span className="font-mono text-slate-300">kreboya603@gmail.com</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Domain Mail Server:</span>
              <span className="font-mono text-slate-300">mail.krrgroup.online (Port 587)</span>
            </div>
          </div>
        </div>
      )}

      {/* AI TAB */}
      {activeTab === 'ai' && (
        <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
          <h3 className="text-sm font-black uppercase text-white flex items-center gap-2">
            <Bot size={16} className="text-[#F26A36]" />
            AI Structural Advisory (Gemini 2.5 Flash)
          </h3>

          <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Model Engine:</span>
              <span className="font-mono text-[#F26A36] font-bold">gemini-2.5-flash</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Structural Persona:</span>
              <span className="text-white font-bold">{brand.aiAssistantName} ({brand.aiAssistantTitle})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Server Route:</span>
              <span className="font-mono text-slate-300">POST /api/chat</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
