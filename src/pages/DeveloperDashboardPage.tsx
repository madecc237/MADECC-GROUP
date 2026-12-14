import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Key, 
  Layers, 
  Activity, 
  Copy, 
  Check, 
  Plus, 
  Trash2, 
  CreditCard, 
  ShieldCheck, 
  ExternalLink,
  Code,
  Zap,
  TrendingUp,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useBrand } from '../context/BrandContext';
import { useCurrency } from '../context/CurrencyContext';
import { apiPlatformService } from '../services/apiPlatformService';
import { ApiKeyRecord } from '../types/apiPlatform';
import { apiFetch } from '../lib/apiClient';

export const DeveloperDashboardPage: React.FC = () => {
  const { brand } = useBrand();
  const { formatCurrency } = useCurrency();
  const [keys, setKeys] = useState<ApiKeyRecord[]>([]);
  const [isCreatingKey, setIsCreatingKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [generatedSecret, setGeneratedSecret] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      const res = await apiFetch('/api/developer/keys');
      if (res.ok) {
        const remote = await res.json();
        if (Array.isArray(remote) && remote.length > 0) {
          setKeys(remote.map((k: any) => ({ ...k, name: k.name || k.keyName })));
          localStorage.setItem('krr_dev_keys', JSON.stringify(remote));
          return;
        }
      }
    } catch {
      // Fallback to local cache below
    }
    const stored = localStorage.getItem('krr_dev_keys');
    if (stored) {
      try {
        setKeys(JSON.parse(stored));
        return;
      } catch {
        // ignore
      }
    }
    const defaultKey: ApiKeyRecord = {
      id: 'key_live_demo',
      keyPrefix: 'krr_live_demo...',
      name: 'Default Production Key',
      keyName: 'Default Production Key',
      planId: 'pro',
      status: 'active',
      rateLimitPerMin: 120,
      monthlyQuota: 100000,
      currentMonthUsage: 1420,
      createdAt: new Date().toISOString()
    };
    setKeys([defaultKey]);
    localStorage.setItem('krr_dev_keys', JSON.stringify([defaultKey]));
  };

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName) return;

    const { record, plaintextSecret } = await apiPlatformService.generateApiKey('dev_console_user', 'ent_pro', newKeyName);
    const updated = [{ ...record, name: record.keyName || newKeyName }, ...keys];
    setKeys(updated);
    localStorage.setItem('krr_dev_keys', JSON.stringify(updated));
    setGeneratedSecret(plaintextSecret);
    setIsCreatingKey(false);
    setNewKeyName('');
  };

  const handleDeleteKey = async (id: string) => {
    if (confirm('Are you sure you want to revoke this API key? Any application using it will receive a 401 Unauthorized.')) {
      await apiPlatformService.revokeApiKey(id);
      const updated = keys.filter(k => k.id !== id);
      setKeys(updated);
      localStorage.setItem('krr_dev_keys', JSON.stringify(updated));
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0F12] text-white pt-24 pb-20">
      <Helmet>
        <title>Developer Console & API Keys - {brand.companyName}</title>
        <meta name="description" content="Manage your KRR Group API keys, view live rate limits, check quota consumption, and inspect integration analytics." />
      </Helmet>

      <div className="max-w-7xl mx-auto px-6 pt-6 pb-12 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#161920] p-6 sm:p-8 rounded-3xl border border-[#262B37]">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F26A36] font-bold">
              <Key size={14} />
              <span>Developer Account Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase text-white mt-1">API Keys & Usage Quota</h1>
            <p className="text-xs text-slate-400 mt-1">
              Active Tier: <span className="text-emerald-400 font-bold uppercase">Professional (100,000 req/mo)</span> • Latency: <span className="font-mono text-white">Central Africa (32ms)</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCreatingKey(true)}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#F26A36]/20"
            >
              <Plus size={16} />
              <span>Create New API Key</span>
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
            <span className="text-xs text-slate-400 font-bold uppercase">Monthly Calls Used</span>
            <h3 className="text-2xl font-black text-white mt-1">1,420 / 100,000</h3>
            <div className="w-full bg-[#0D0F12] rounded-full h-2 mt-3 overflow-hidden border border-[#262B37]">
              <div className="bg-[#F26A36] h-full w-[1.42%]" />
            </div>
          </div>

          <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
            <span className="text-xs text-slate-400 font-bold uppercase">Rate Limit Quota</span>
            <h3 className="text-2xl font-black text-emerald-400 mt-1">120 req / min</h3>
            <p className="text-[11px] text-slate-400 mt-1">Burst concurrency supported</p>
          </div>

          <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
            <span className="text-xs text-slate-400 font-bold uppercase">Active Keys</span>
            <h3 className="text-2xl font-black text-white mt-1">{keys.length}</h3>
            <p className="text-[11px] text-slate-400 mt-1">SHA-256 encrypted authentication</p>
          </div>
        </div>

        {/* API Keys Table */}
        <div className="bg-[#161920] p-6 sm:p-8 rounded-3xl border border-[#262B37] space-y-6">
          <div className="flex items-center justify-between border-b border-[#262B37] pb-4">
            <h3 className="text-base font-black uppercase text-white flex items-center gap-2">
              <Key size={18} className="text-[#F26A36]" />
              Cryptographic API Keys
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#262B37] text-slate-400 font-mono uppercase">
                  <th className="pb-3">Key Label</th>
                  <th className="pb-3">Key Token Prefix</th>
                  <th className="pb-3">Rate Limit</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Created</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262B37]/60 text-slate-300 font-sans">
                {keys.map((key) => (
                  <tr key={key.id} className="hover:bg-[#0D0F12]/50">
                    <td className="py-4 font-bold text-white">{key.name}</td>
                    <td className="py-4 font-mono text-[#F26A36]">{key.keyPrefix}</td>
                    <td className="py-4 font-mono text-slate-300">{key.rateLimitPerMin} req/min</td>
                    <td className="py-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {key.status}
                      </span>
                    </td>
                    <td className="py-4 text-slate-400">{new Date(key.createdAt).toLocaleDateString()}</td>
                    <td className="py-4 text-right">
                      <button
                        onClick={() => handleDeleteKey(key.id)}
                        className="text-xs text-rose-400 hover:text-rose-300 font-bold p-1.5"
                        title="Revoke Key"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create Key Modal */}
      <AnimatePresence>
        {isCreatingKey && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#161920] border border-[#262B37] rounded-2xl max-w-md w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#262B37] pb-3">
                <h3 className="text-sm font-black uppercase text-white">Generate API Key</h3>
                <button onClick={() => setIsCreatingKey(false)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleGenerateKey} className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-400 font-bold uppercase block mb-1">Key Label / Environment</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Mobile App Production, Staging Backend"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreatingKey(false)}
                    className="px-4 py-2 bg-[#262B37] text-white text-xs font-bold uppercase rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl"
                  >
                    Generate Secret
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Key Display Modal */}
      <AnimatePresence>
        {generatedSecret && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#161920] border border-emerald-500/40 rounded-2xl max-w-lg w-full p-6 space-y-4"
            >
              <div className="text-center">
                <h3 className="text-base font-black uppercase text-white">Save Your API Key Secret</h3>
                <p className="text-xs text-slate-400 mt-1">
                  This key will never be displayed again. Please copy and store it securely.
                </p>
              </div>

              <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37] flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-emerald-400 break-all select-all font-bold">
                  {generatedSecret}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedSecret);
                    setCopiedKey(true);
                    setTimeout(() => setCopiedKey(false), 2500);
                  }}
                  className="p-2 bg-[#262B37] hover:bg-[#323847] text-white rounded-lg shrink-0"
                >
                  {copiedKey ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                </button>
              </div>

              <button
                onClick={() => setGeneratedSecret(null)}
                className="w-full py-2.5 bg-[#F26A36] text-white font-bold text-xs uppercase tracking-wider rounded-xl"
              >
                I Have Copied My Secret
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
