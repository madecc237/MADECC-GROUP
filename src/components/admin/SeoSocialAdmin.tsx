import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Globe, 
  Share2, 
  Save, 
  CheckCircle2, 
  MessageSquare, 
  Facebook, 
  Linkedin, 
  Twitter, 
  Instagram, 
  Youtube, 
  ExternalLink,
  Code,
  FileCode
} from 'lucide-react';
import { useBrand } from '../../context/BrandContext';

export const SeoSocialAdmin: React.FC<{ sessionKey?: string }> = () => {
  const { brand, updateBrand, isSaving } = useBrand();

  const [formData, setFormData] = useState({
    siteTitle: `${brand.companyName} - ${brand.industryCategory} & Infrastructure Cameroon`,
    siteDescription: `${brand.companyName} is Cameroon's premier engineering conglomerate. Heavy civil infrastructure, structural audits, industrial towers, and turnkey EPC projects in Yaoundé.`,
    keywords: 'civil engineering Yaoundé, construction Cameroon, KRR Group, structural calculations, BOQ estimator, road infrastructure, tenders Cameroon',
    canonicalUrl: brand.websiteUrl || 'https://krrgroup.online',
    shareHeadline: brand.shareHeadline || 'KRR Group - Premier Civil Engineering & Infrastructure in Cameroon',
    
    // Socials
    whatsappUrl: brand.whatsappUrl || 'https://wa.me/237683316486',
    linkedinUrl: brand.linkedinUrl || 'https://linkedin.com/company/krr-group',
    facebookUrl: brand.facebookUrl || 'https://facebook.com/krrgroup',
    twitterUrl: brand.twitterUrl || 'https://twitter.com/krrgroup',
    instagramUrl: brand.instagramUrl || 'https://instagram.com/krrgroup',
    youtubeUrl: brand.youtubeUrl || 'https://youtube.com/@krrgroup',
    tiktokUrl: brand.tiktokUrl || 'https://tiktok.com/@krrgroup',
    pinterestUrl: brand.pinterestUrl || 'https://pinterest.com/krrgroup',
    
    enableSocialSharing: brand.enableSocialSharing ?? true
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateBrand(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F26A36]">
            <Globe size={14} />
            <span>Search Engine & Social Reach</span>
          </div>
          <h2 className="text-xl font-black uppercase text-white mt-1">SEO & Social Media Management</h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure OpenGraph tags, canonical URLs, search engine indexing, and corporate social channels.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#F26A36]/20 disabled:opacity-50"
        >
          {isSaving ? (
            <span>Saving...</span>
          ) : (
            <>
              <Save size={16} />
              <span>Save SEO & Social Settings</span>
            </>
          )}
        </button>
      </div>

      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3 text-emerald-400 text-sm font-medium"
        >
          <CheckCircle2 size={18} />
          <span>SEO and Social Media parameters saved and updated across live meta tags.</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SEO Management */}
        <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
          <h3 className="text-sm font-black uppercase text-white flex items-center gap-2 border-b border-[#262B37] pb-3">
            <FileCode size={16} className="text-[#F26A36]" />
            Search Engine Optimization (SEO)
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">Global Meta Title</label>
              <input
                type="text"
                name="siteTitle"
                value={formData.siteTitle}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">Global Meta Description</label>
              <textarea
                rows={3}
                name="siteDescription"
                value={formData.siteDescription}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">Keywords (Comma-separated)</label>
              <textarea
                rows={2}
                name="keywords"
                value={formData.keywords}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">Canonical Domain URL</label>
              <input
                type="text"
                name="canonicalUrl"
                value={formData.canonicalUrl}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 font-mono text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            {/* Sitemap & Robots.txt Preview */}
            <div className="p-3 bg-[#0D0F12] rounded-xl border border-[#262B37] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">sitemap.xml:</span>
                <span className="text-emerald-400 font-bold">Auto-generated & active</span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400">robots.txt:</span>
                <span className="text-emerald-400 font-bold">Allow: / • Disallow: /api/executive</span>
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Channels */}
        <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
          <h3 className="text-sm font-black uppercase text-white flex items-center gap-2 border-b border-[#262B37] pb-3">
            <Share2 size={16} className="text-[#F26A36]" />
            Official Social Media Links
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">WhatsApp Direct Chat Link</label>
              <input
                type="text"
                name="whatsappUrl"
                value={formData.whatsappUrl}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">LinkedIn Corporate Page</label>
              <input
                type="text"
                name="linkedinUrl"
                value={formData.linkedinUrl}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">Facebook Official Page</label>
              <input
                type="text"
                name="facebookUrl"
                value={formData.facebookUrl}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">X / Twitter Handle URL</label>
              <input
                type="text"
                name="twitterUrl"
                value={formData.twitterUrl}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">Instagram Media Feed</label>
              <input
                type="text"
                name="instagramUrl"
                value={formData.instagramUrl}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">YouTube Official Channel</label>
              <input
                type="text"
                name="youtubeUrl"
                value={formData.youtubeUrl}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">TikTok Channel</label>
              <input
                type="text"
                name="tiktokUrl"
                value={formData.tiktokUrl}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
