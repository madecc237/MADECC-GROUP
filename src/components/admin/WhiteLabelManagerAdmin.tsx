import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Palette, 
  Mail, 
  MapPin, 
  Phone, 
  Globe, 
  DollarSign, 
  Bot, 
  Download, 
  Upload, 
  RotateCcw, 
  Save, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  Sliders, 
  ExternalLink,
  Eye,
  AlertCircle,
  Copy,
  Check,
  Share2
} from 'lucide-react';
import { useBrand, INDUSTRY_PRESETS, BrandSettings } from '../../context/BrandContext';
import { CompanyLogo } from '../CompanyLogo';

export const WhiteLabelManagerAdmin: React.FC = () => {
  const { 
    brand, 
    updateBrand, 
    applyIndustryPreset, 
    resetToDefaults, 
    exportBrandConfigJson, 
    importBrandConfigJson,
    isLoading 
  } = useBrand();

  const [formData, setFormData] = useState<BrandSettings>(brand);
  const [activeSubTab, setActiveSubTab] = useState<'presets' | 'identity' | 'visuals' | 'contacts' | 'social' | 'financial' | 'ai' | 'backup'>('presets');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [importStatus, setImportStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Sync formData if brand changes externally (e.g. on preset load)
  React.useEffect(() => {
    setFormData(brand);
  }, [brand]);

  const handleChange = (field: keyof BrandSettings, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    const success = await updateBrand(formData);
    setIsSaving(false);
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  const handleApplyPreset = async (presetId: string) => {
    setIsSaving(true);
    const success = await applyIndustryPreset(presetId);
    setIsSaving(false);
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const content = e.target?.result as string;
      const res = await importBrandConfigJson(content);
      if (res.success) {
        setImportStatus({ success: true, message: 'Configuration imported and applied successfully!' });
      } else {
        setImportStatus({ success: false, message: res.error || 'Failed to import JSON file.' });
      }
      setTimeout(() => setImportStatus(null), 5000);
    };
    reader.readAsText(file);
  };

  const copyToClipboard = (text: string, keyName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const colorPalettes = [
    { name: 'KRR Safety Orange', hex: '#F26A36' },
    { name: 'Blueprint Navy', hex: '#2563EB' },
    { name: 'Emerald Infrastructure', hex: '#059669' },
    { name: 'Maritime Ocean', hex: '#0284C7' },
    { name: 'Industrial Gold', hex: '#D97706' },
    { name: 'Titanium Slate', hex: '#475569' },
    { name: 'Imperial Purple', hex: '#7C3AED' },
    { name: 'Crimson Red', hex: '#DC2626' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-[#161920] to-slate-900 border border-slate-800 p-6 md:p-8 shadow-2xl">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-[#F26A36]/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F26A36]/10 border border-[#F26A36]/30 text-[#F26A36] text-xs font-black uppercase tracking-wider">
              <Sparkles size={14} /> White-Label Rebranding Engine
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Complete Client Customization Suite
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl">
              Rebrand and customize this entire enterprise engineering platform for any buyer or client. Configure legal names, custom logos, primary colors, notification dispatch emails, currencies, and AI chatbot persona with instant global synchronization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={exportBrandConfigJson}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 shadow-md"
            >
              <Download size={15} /> Export Rebrand JSON
            </button>
            <button
              onClick={() => handleSave()}
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#F26A36] hover:bg-[#ff7b4b] text-white text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-[#F26A36]/25 disabled:opacity-50"
            >
              {isSaving ? <Save size={15} className="animate-spin" /> : <Save size={15} />}
              {isSaving ? 'Saving Changes...' : 'Save & Publish Brand'}
            </button>
          </div>
        </div>

        {/* Live Brand Indicator Card */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <span className="text-slate-500 uppercase font-bold text-[10px] tracking-wider">Current Active Brand:</span>
            <span className="font-bold text-white bg-slate-800 px-3 py-1 rounded-lg border border-slate-700 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: brand.primaryColor }} />
              {brand.companyName} ({brand.shortName})
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="text-slate-500">Dispatch Recipient(s):</span>
            <span className="font-mono text-slate-300 font-bold bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700/60">
              {brand.dispatchEmails || brand.primaryEmail}
            </span>
          </div>
        </div>
      </div>

      {/* Save Success Notice */}
      <AnimatePresence>
        {saveSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-3">
              <CheckCircle2 size={20} className="shrink-0" />
              <span className="text-xs font-bold">
                Brand settings published successfully! The entire website, PDF documents, headers, and notification endpoints are now synchronized.
              </span>
            </div>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-emerald-300 hover:text-white underline flex items-center gap-1 shrink-0"
            >
              View Live Website <ExternalLink size={13} />
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-slate-800">
        {[
          { id: 'presets', label: '1-Click Industry Presets', icon: Sparkles },
          { id: 'identity', label: 'Corporate Identity & Registration', icon: Building2 },
          { id: 'visuals', label: 'Visuals & Colors', icon: Palette },
          { id: 'contacts', label: 'Contact & Dispatch Emails', icon: Mail },
          { id: 'social', label: 'Social & Share Links', icon: Share2 },
          { id: 'financial', label: 'Currency & Rates', icon: DollarSign },
          { id: 'ai', label: 'AI Chatbot Persona', icon: Bot },
          { id: 'backup', label: 'Import / Export & Reset', icon: Sliders },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-[#F26A36] text-white shadow-md shadow-[#F26A36]/20'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Industry Presets */}
      {activeSubTab === 'presets' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#161920] rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider mb-2 flex items-center gap-2">
              <Sparkles size={18} className="text-[#F26A36]" /> Instant One-Click Client Templates
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Selling this app to a new company? Select an industry template below to instantly reconfigure company names, color schemes, currencies, pricing models, and AI agent personas with a single click.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {INDUSTRY_PRESETS.map((preset) => {
                const isSelected = brand.companyName === preset.brandData.companyName;
                return (
                  <div
                    key={preset.id}
                    className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#F26A36]/5 border-[#F26A36] shadow-lg shadow-[#F26A36]/10'
                        : 'bg-slate-50 dark:bg-[#0D0F12] border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-black uppercase text-slate-700 dark:text-slate-300">
                          {preset.badge}
                        </span>
                        <span
                          className="w-4 h-4 rounded-full border border-white/20 shadow-sm"
                          style={{ backgroundColor: preset.brandData.primaryColor }}
                        />
                      </div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white mb-1">
                        {preset.name}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
                        {preset.description}
                      </p>
                      <div className="bg-white dark:bg-[#161920] p-3 rounded-xl border border-slate-200/60 dark:border-slate-800/60 text-[11px] space-y-1 mb-4">
                        <div className="text-slate-400">Sample Name: <strong className="text-slate-900 dark:text-white">{preset.brandData.companyName}</strong></div>
                        <div className="text-slate-400">Default Currency: <strong className="text-[#F26A36]">{preset.brandData.defaultCurrency}</strong></div>
                        <div className="text-slate-400">AI Assistant: <strong className="text-blue-400">{preset.brandData.aiAssistantName}</strong></div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleApplyPreset(preset.id)}
                      disabled={isSaving}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-900 dark:bg-slate-800 hover:bg-[#F26A36] dark:hover:bg-[#F26A36] text-white shadow-sm'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 size={15} /> Active Template
                        </>
                      ) : (
                        <>
                          <Sparkles size={15} /> Apply Template
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Identity */}
      {activeSubTab === 'identity' && (
        <form onSubmit={handleSave} className="bg-white dark:bg-[#161920] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider mb-1 flex items-center gap-2">
              <Building2 size={18} className="text-[#F26A36]" /> Company & Legal Identity
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Set the primary corporate identity. These values populate headers, footers, PDF invoices, BOQ quotes, and metadata.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Full Legal Company Name *
              </label>
              <input
                type="text"
                value={formData.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. KRR GROUP SARL"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Short Name / Monogram *
              </label>
              <input
                type="text"
                value={formData.shortName}
                onChange={(e) => handleChange('shortName', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. KRR"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Corporate Slogan / Tagline
              </label>
              <input
                type="text"
                value={formData.slogan}
                onChange={(e) => handleChange('slogan', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. Central Africa's Civil Engineering Command"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Subtitle / Descriptor (Under Logo)
              </label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => handleChange('subtitle', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. Engineering & Infrastructure • Yaoundé"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Industry Specialty
              </label>
              <input
                type="text"
                value={formData.industryCategory}
                onChange={(e) => handleChange('industryCategory', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. Civil Engineering & Infrastructure EPC"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Founding Year
              </label>
              <input
                type="text"
                value={formData.foundedYear}
                onChange={(e) => handleChange('foundedYear', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. 2012"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Trade Registry / RCCM No.
              </label>
              <input
                type="text"
                value={formData.registrationNumber}
                onChange={(e) => handleChange('registrationNumber', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. RC/YAO/2026/B/891"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Taxpayer ID / NIU / EIN
              </label>
              <input
                type="text"
                value={formData.taxId}
                onChange={(e) => handleChange('taxId', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. M051214002931K"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                National License / MINTP Category
              </label>
              <input
                type="text"
                value={formData.licenseNumber || ''}
                onChange={(e) => handleChange('licenseNumber', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. MINTP/CAT-A/2026/0442"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Production Website URL / Canonical Domain
              </label>
              <input
                type="text"
                value={formData.websiteUrl || ''}
                onChange={(e) => handleChange('websiteUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. https://krrgroup.online"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Accreditations, Standards & Certifications
              </label>
              <input
                type="text"
                value={formData.certifications || ''}
                onChange={(e) => handleChange('certifications', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. ISO 9001:2015 Quality • ISO 45001:2018 Safety • MINTP License A1"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#F26A36] hover:bg-[#ff7b4b] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2"
            >
              <Save size={15} /> Save Identity Settings
            </button>
          </div>
        </form>
      )}

      {/* Tab 3: Visuals & Colors */}
      {activeSubTab === 'visuals' && (
        <form onSubmit={handleSave} className="bg-white dark:bg-[#161920] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider mb-1 flex items-center gap-2">
              <Palette size={18} className="text-[#F26A36]" /> Visual Theme & Logo Staging
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize logos, brand colors, accents, and emblems that render throughout the platform.
            </p>
          </div>

          {/* Live Logo Preview Box */}
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Live Header Logo Preview</span>
              <div className="p-3 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm inline-block">
                <CompanyLogo size="lg" />
              </div>
            </div>

            <div className="space-y-1 text-right md:text-left">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Primary Color Theme</span>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl shadow-md border border-white/20"
                  style={{ backgroundColor: formData.primaryColor }}
                />
                <div>
                  <div className="text-sm font-black text-slate-900 dark:text-white uppercase">{formData.primaryColor}</div>
                  <div className="text-[10px] text-slate-500">Active Brand Accent</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Custom Logo URL (Light/Standard)
              </label>
              <input
                type="url"
                value={formData.logoUrl}
                onChange={(e) => handleChange('logoUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://example.com/logo.png (leave blank to use default emblem)"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Custom Favicon / Icon URL
              </label>
              <input
                type="url"
                value={formData.faviconUrl}
                onChange={(e) => handleChange('faviconUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://example.com/favicon.ico"
              />
            </div>

            {/* Color Palette Selector */}
            <div className="md:col-span-2 space-y-3">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Primary Brand Color Palette
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
                {colorPalettes.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => handleChange('primaryColor', c.hex)}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                      formData.primaryColor.toLowerCase() === c.hex.toLowerCase()
                        ? 'border-slate-900 dark:border-white ring-2 ring-[#F26A36]'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-lg shadow-sm"
                      style={{ backgroundColor: c.hex }}
                    />
                    <span className="text-[9px] font-bold text-slate-600 dark:text-slate-400 text-center leading-tight">
                      {c.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Custom Primary Hex Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.primaryColor}
                  onChange={(e) => handleChange('primaryColor', e.target.value)}
                  className="w-12 h-12 rounded-xl cursor-pointer bg-transparent border-0"
                />
                <input
                  type="text"
                  value={formData.primaryColor}
                  onChange={(e) => handleChange('primaryColor', e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Secondary Accent Hex Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.secondaryColor}
                  onChange={(e) => handleChange('secondaryColor', e.target.value)}
                  className="w-12 h-12 rounded-xl cursor-pointer bg-transparent border-0"
                />
                <input
                  type="text"
                  value={formData.secondaryColor}
                  onChange={(e) => handleChange('secondaryColor', e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none uppercase"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#F26A36] hover:bg-[#ff7b4b] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2"
            >
              <Save size={15} /> Save Visual Theme
            </button>
          </div>
        </form>
      )}

      {/* Tab 4: Contacts & Dispatch Emails */}
      {activeSubTab === 'contacts' && (
        <form onSubmit={handleSave} className="bg-white dark:bg-[#161920] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider mb-1 flex items-center gap-2">
              <Mail size={18} className="text-[#F26A36]" /> Contact Information & Form Notification Dispatches
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              When clients submit Quotes, Inquiries, Consultations, Tenders, or Applications, notifications will route directly to the dispatch email addresses specified here.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-3">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold">Client Re-sale Notification Routing:</strong> Enter your new client's email addresses below (comma-separated). All customer quotes, RFP tender dossiers, and contact inquiries will automatically route to their inbox.
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Target Notification Dispatch Email(s) *
              </label>
              <input
                type="text"
                value={formData.dispatchEmails}
                onChange={(e) => handleChange('dispatchEmails', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. client@company.com, management@company.com"
                required
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Separate multiple emails with commas.</span>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Public Primary Email
              </label>
              <input
                type="email"
                value={formData.primaryEmail}
                onChange={(e) => handleChange('primaryEmail', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. info@company.com"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Secondary / Billing Email
              </label>
              <input
                type="email"
                value={formData.secondaryEmail}
                onChange={(e) => handleChange('secondaryEmail', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. accounts@company.com"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Executive Phone Line 1
              </label>
              <input
                type="text"
                value={formData.phone1}
                onChange={(e) => handleChange('phone1', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. +237 677 89 21 04"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Executive Phone Line 2 / Support
              </label>
              <input
                type="text"
                value={formData.phone2}
                onChange={(e) => handleChange('phone2', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. +237 699 44 12 88"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                WhatsApp Dispatch Line Number (with country code)
              </label>
              <input
                type="text"
                value={formData.whatsappNumber}
                onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. +237677892104"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Headquarters Physical Address
              </label>
              <input
                type="text"
                value={formData.hqAddress}
                onChange={(e) => handleChange('hqAddress', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. Mbankolo Hilltop Road, Bastos Zone"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                City & Country
              </label>
              <input
                type="text"
                value={`${formData.city}, ${formData.country}`}
                onChange={(e) => {
                  const parts = e.target.value.split(',');
                  handleChange('city', parts[0]?.trim() || '');
                  handleChange('country', parts[1]?.trim() || '');
                }}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. Yaoundé, Cameroon"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Business Operating Hours
              </label>
              <input
                type="text"
                value={formData.workingHours}
                onChange={(e) => handleChange('workingHours', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. Mon - Fri: 07:30 - 18:30 | Sat: 08:00 - 14:00"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#F26A36] hover:bg-[#ff7b4b] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2"
            >
              <Save size={15} /> Save Contact & Dispatch Settings
            </button>
          </div>
        </form>
      )}

      {/* Tab: Social Channels & Visitor Share Links */}
      {activeSubTab === 'social' && (
        <form onSubmit={handleSave} className="bg-white dark:bg-[#161920] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider mb-1 flex items-center gap-2">
              <Share2 size={18} className="text-[#F26A36]" /> Social Media Channels & Visitor Sharing
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure corporate social media links and enable viral visitor sharing widgets for civil engineering tenders, projects, and quotation calculators.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F26A36]/5 border border-[#F26A36]/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                Enable Public Visitor Sharing Widget
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Displays floating and footer share buttons allowing clients to share your website on WhatsApp, LinkedIn, X, and Facebook.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={formData.enableSocialSharing !== false} 
                onChange={(e) => handleChange('enableSocialSharing', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#F26A36]"></div>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Viral Social Share Headline (For WhatsApp, LinkedIn, X & Facebook sharing)
              </label>
              <input
                type="text"
                value={formData.shareHeadline || ''}
                onChange={(e) => handleChange('shareHeadline', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. KRR Group - Building Cameroon's Future Through Engineering Excellence"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                LinkedIn Company Page URL
              </label>
              <input
                type="url"
                value={formData.linkedinUrl || ''}
                onChange={(e) => handleChange('linkedinUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://linkedin.com/company/krr-group"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Twitter / X Profile URL
              </label>
              <input
                type="url"
                value={formData.twitterUrl || ''}
                onChange={(e) => handleChange('twitterUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://twitter.com/krrgroup"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Facebook Page URL
              </label>
              <input
                type="url"
                value={formData.facebookUrl || ''}
                onChange={(e) => handleChange('facebookUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://facebook.com/krrgroup"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Instagram Profile URL
              </label>
              <input
                type="url"
                value={formData.instagramUrl || ''}
                onChange={(e) => handleChange('instagramUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://instagram.com/krrgroup"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                YouTube Channel URL
              </label>
              <input
                type="url"
                value={formData.youtubeUrl || ''}
                onChange={(e) => handleChange('youtubeUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://youtube.com/@krrgroup"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                WhatsApp Direct Link
              </label>
              <input
                type="url"
                value={formData.whatsappUrl || ''}
                onChange={(e) => handleChange('whatsappUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://wa.me/237671063511"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                TikTok Channel URL
              </label>
              <input
                type="url"
                value={formData.tiktokUrl || ''}
                onChange={(e) => handleChange('tiktokUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://tiktok.com/@krrgroup"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Pinterest Page URL
              </label>
              <input
                type="url"
                value={formData.pinterestUrl || ''}
                onChange={(e) => handleChange('pinterestUrl', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="https://pinterest.com/krrgroup"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#F26A36] hover:bg-[#ff7b4b] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2"
            >
              <Save size={15} /> Save Social & Share Settings
            </button>
          </div>
        </form>
      )}

      {/* Tab 5: Financial & Currency Defaults */}
      {activeSubTab === 'financial' && (
        <form onSubmit={handleSave} className="bg-white dark:bg-[#161920] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider mb-1 flex items-center gap-2">
              <DollarSign size={18} className="text-[#F26A36]" /> Financial Defaults & Parametric Pricing Engine
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure default currency and base construction cost parametric indexes for the virtual budget modeler and BOQ generation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Default Currency Code
              </label>
              <select
                value={formData.defaultCurrency}
                onChange={(e) => handleChange('defaultCurrency', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
              >
                <option value="XAF">XAF (Central African CFA Franc - FCFA)</option>
                <option value="USD">USD (United States Dollar - $)</option>
                <option value="EUR">EUR (Euro - €)</option>
                <option value="NGN">NGN (Nigerian Naira - ₦)</option>
                <option value="GBP">GBP (British Pound - £)</option>
                <option value="CAD">CAD (Canadian Dollar - CA$)</option>
                <option value="XOF">XOF (West African CFA Franc)</option>
                <option value="ZAR">ZAR (South African Rand - R)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Measurement Unit Standard
              </label>
              <select
                value={formData.measurementUnit}
                onChange={(e) => handleChange('measurementUnit', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
              >
                <option value="m2">Metric (Square Meters - m²)</option>
                <option value="sqft">Imperial (Square Feet - sq ft)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Base Construction Rate (per m² in XAF base)
              </label>
              <input
                type="number"
                value={formData.baseCostPerSqmXaf}
                onChange={(e) => handleChange('baseCostPerSqmXaf', Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="450000"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">Used by Virtual Budget Modeler as structural base index.</span>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Default Contingency Buffer (%)
              </label>
              <input
                type="number"
                value={formData.defaultContingencyRate}
                onChange={(e) => handleChange('defaultContingencyRate', Number(e.target.value))}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="8"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#F26A36] hover:bg-[#ff7b4b] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2"
            >
              <Save size={15} /> Save Financial Settings
            </button>
          </div>
        </form>
      )}

      {/* Tab 6: AI Chatbot Persona */}
      {activeSubTab === 'ai' && (
        <form onSubmit={handleSave} className="bg-white dark:bg-[#161920] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider mb-1 flex items-center gap-2">
              <Bot size={18} className="text-[#F26A36]" /> AI Engineering Chatbot Persona
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personalize the client-facing Gemini AI assistant widget embedded on every page.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                AI Assistant Name *
              </label>
              <input
                type="text"
                value={formData.aiAssistantName}
                onChange={(e) => handleChange('aiAssistantName', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. Apex Assistant"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Assistant Subtitle / Role
              </label>
              <input
                type="text"
                value={formData.aiAssistantTitle}
                onChange={(e) => handleChange('aiAssistantTitle', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="e.g. Chief Structural AI Consultant"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                Initial Welcome Message
              </label>
              <textarea
                rows={2}
                value={formData.aiWelcomeMessage}
                onChange={(e) => handleChange('aiWelcomeMessage', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="Welcome to our engineering portal..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                System Instructions & Knowledge Persona
              </label>
              <textarea
                rows={4}
                value={formData.aiSystemInstruction}
                onChange={(e) => handleChange('aiSystemInstruction', e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-[#F26A36]"
                placeholder="Instructions guiding AI tone, technical guidelines, and company specialty..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-[#F26A36] hover:bg-[#ff7b4b] text-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center gap-2"
            >
              <Save size={15} /> Save AI Chatbot Persona
            </button>
          </div>
        </form>
      )}

      {/* Tab 7: Backup, JSON Import/Export & Reset */}
      {activeSubTab === 'backup' && (
        <div className="bg-white dark:bg-[#161920] rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-8 shadow-sm">
          <div>
            <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-wider mb-1 flex items-center gap-2">
              <Sliders size={18} className="text-[#F26A36]" /> Client Rebrand Manifest Portability
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Export client configuration files to easily deliver turnkey white-labeled builds or import existing presets.
            </p>
          </div>

          {importStatus && (
            <div className={`p-4 rounded-2xl border text-xs font-bold ${
              importStatus.success
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}>
              {importStatus.message}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 1. Export */}
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-3">
                  <Download size={20} />
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase mb-1">
                  Export Brand Config
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Download the complete client configuration JSON file to your local computer.
                </p>
              </div>
              <button
                onClick={exportBrandConfigJson}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Download size={14} /> Download (.json)
              </button>
            </div>

            {/* 2. Import */}
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-3">
                  <Upload size={20} />
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase mb-1">
                  Import Brand Config
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Upload a previously exported JSON manifest to instantly apply that client's setup.
                </p>
              </div>
              <label className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer">
                <Upload size={14} /> Choose File (.json)
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* 3. Reset */}
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 flex flex-col justify-between space-y-4">
              <div>
                <div className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center mb-3">
                  <RotateCcw size={20} />
                </div>
                <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase mb-1">
                  Factory Defaults Reset
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Restore original baseline parameters and clear custom modifications.
                </p>
              </div>
              <button
                onClick={() => setShowResetConfirm(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white text-xs font-black uppercase tracking-wider transition-all border border-red-500/20 flex items-center justify-center gap-2"
              >
                <RotateCcw size={14} /> Reset Configuration
              </button>
            </div>
          </div>

          {/* Reset Confirmation Dialog */}
          {showResetConfirm && (
            <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/30 space-y-4">
              <div className="flex items-center gap-3 text-red-400">
                <AlertCircle size={20} className="shrink-0" />
                <h5 className="text-sm font-black uppercase">Confirm Factory Reset?</h5>
              </div>
              <p className="text-xs text-slate-300">
                This will reset all company branding, notification emails, and colors back to default. Are you sure?
              </p>
              <div className="flex items-center gap-3">
                <button
                  onClick={async () => {
                    await resetToDefaults();
                    setShowResetConfirm(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-black uppercase"
                >
                  Yes, Reset Everything
                </button>
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
