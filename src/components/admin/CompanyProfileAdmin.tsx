import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  FileBadge, 
  Save, 
  CheckCircle2, 
  Sparkles, 
  MessageSquare,
  Clock,
  UserCheck,
  ShieldAlert,
  Layers,
  Code
} from 'lucide-react';
import { useBrand } from '../../context/BrandContext';

export const CompanyProfileAdmin: React.FC<{ sessionKey?: string }> = () => {
  const { brand, updateBrand, isSaving } = useBrand();
  const [formData, setFormData] = useState({
    companyName: brand.companyName || 'KRR GROUP',
    shortName: brand.shortName || 'KRR',
    slogan: brand.slogan || "Building Cameroon's Future Through Engineering Excellence",
    subtitle: brand.subtitle || 'Civil Engineering, Infrastructure & Turnkey EPC • Yaoundé, Cameroon',
    foundedYear: brand.foundedYear || '2012',
    registrationNumber: brand.registrationNumber || 'RC/YAO/2026/B/891',
    taxId: brand.taxId || 'M051214002931K',
    licenseNumber: brand.licenseNumber || 'MINTP/CAT-A/2026/0442',
    certifications: brand.certifications || 'ISO 9001:2015 Quality Management • ISO 45001:2018 Safety • MINTP License A1',
    industryCategory: brand.industryCategory || 'Civil Engineering & Infrastructure EPC',
    websiteUrl: brand.websiteUrl || 'https://krrgroup.online',
    
    // Developer
    developerName: brand.developerName || 'Kasah Rodrick Reboya',
    
    // Contact
    primaryEmail: brand.primaryEmail || 'madecccons@gmail.com',
    secondaryEmail: brand.secondaryEmail || 'Infomadeccconstruction@gmail.com',
    dispatchEmails: brand.dispatchEmails || 'madecccons@gmail.com, Infomadeccconstruction@gmail.com, kreboya603@gmail.com, notifications@krrgroup.online',
    phone1: brand.phone1 || '+237 671 063 511',
    phone2: brand.phone2 || '+237 683 316 486',
    phone3: brand.phone3 || '+237 640 194 505',
    whatsappNumber: brand.whatsappNumber || '+237 683 316 486',
    whatsappNumber2: brand.whatsappNumber2 || '+237 671 063 511',
    
    // Address
    hqAddress: brand.hqAddress || 'Mbankolo Hilltop Road, Bastos Zone, Yaoundé, Cameroon',
    city: brand.city || 'Yaoundé',
    country: brand.country || 'Cameroon',
    region: brand.region || 'Central Africa',
    postalCode: brand.postalCode || 'BP 1422 Yaoundé',
    workingHours: brand.workingHours || 'Mon - Fri: 07:30 - 18:30 | Sat: 08:00 - 14:00',
    mapEmbedUrl: brand.mapEmbedUrl || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127357.29133857393!2d11.4542!3d3.8480!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x108bcf7a309a7977%3A0x7f457ff5c20cb127!2sYaounde%2C%20Cameroon!5e0!3m2!1sen!2scm!4v1680000000000!5m2!1sen!2scm'
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateBrand(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 4000);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F26A36]">
            <Building2 size={14} />
            <span>KRR Business Identity</span>
          </div>
          <h2 className="text-xl font-black uppercase text-white mt-1">Company Profile & Contact Information</h2>
          <p className="text-xs text-slate-400 mt-1">
            Centralized profile settings synced across public headers, contact pages, quotes, emails, and developer portals.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#F26A36] hover:bg-[#ff7b47] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#F26A36]/20 disabled:opacity-50"
        >
          {isSaving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Saving to Database...</span>
            </>
          ) : (
            <>
              <Save size={16} />
              <span>Save & Publish Changes</span>
            </>
          )}
        </button>
      </div>

      {savedSuccess && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3 text-emerald-400 text-sm font-medium"
        >
          <CheckCircle2 size={18} />
          <span>Company profile updated successfully and synchronized to database and live site.</span>
        </motion.div>
      )}

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* General Legal & Corporate */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
            <h3 className="text-sm font-black uppercase text-white flex items-center gap-2 border-b border-[#262B37] pb-3">
              <Building2 size={16} className="text-[#F26A36]" />
              Corporate Identity & Legal Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Company Legal Name
                </label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Short Brand Acronym
                </label>
                <input
                  type="text"
                  name="shortName"
                  value={formData.shortName}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Corporate Slogan
                </label>
                <input
                  type="text"
                  name="slogan"
                  value={formData.slogan}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Subtitle & Industry Scope
                </label>
                <input
                  type="text"
                  name="subtitle"
                  value={formData.subtitle}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Lead Software & Platform Developer
                </label>
                <input
                  type="text"
                  name="developerName"
                  value={formData.developerName}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Industry Classification
                </label>
                <input
                  type="text"
                  name="industryCategory"
                  value={formData.industryCategory}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Registration Number
                </label>
                <input
                  type="text"
                  name="registrationNumber"
                  value={formData.registrationNumber}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Taxpayer ID (NIU)
                </label>
                <input
                  type="text"
                  name="taxId"
                  value={formData.taxId}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  MINTP License
                </label>
                <input
                  type="text"
                  name="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>
            </div>
          </div>

          {/* Email & Phone Communications */}
          <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
            <h3 className="text-sm font-black uppercase text-white flex items-center gap-2 border-b border-[#262B37] pb-3">
              <Mail size={16} className="text-[#F26A36]" />
              Official Emails & Phone Channels
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Primary Email (General Inquiries)
                </label>
                <input
                  type="email"
                  name="primaryEmail"
                  value={formData.primaryEmail}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Secondary Email (Corporate Projects)
                </label>
                <input
                  type="email"
                  name="secondaryEmail"
                  value={formData.secondaryEmail}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Automated Form Dispatch CC Recipients (Comma Separated)
                </label>
                <input
                  type="text"
                  name="dispatchEmails"
                  value={formData.dispatchEmails}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Primary Telephone
                </label>
                <input
                  type="text"
                  name="phone1"
                  value={formData.phone1}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Secondary Telephone
                </label>
                <input
                  type="text"
                  name="phone2"
                  value={formData.phone2}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Tertiary Telephone
                </label>
                <input
                  type="text"
                  name="phone3"
                  value={formData.phone3}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Primary WhatsApp Business Channel
                </label>
                <input
                  type="text"
                  name="whatsappNumber"
                  value={formData.whatsappNumber}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Secondary WhatsApp Channel
                </label>
                <input
                  type="text"
                  name="whatsappNumber2"
                  value={formData.whatsappNumber2}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Business Working Hours
                </label>
                <input
                  type="text"
                  name="workingHours"
                  value={formData.workingHours}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Physical Address & Map */}
        <div className="space-y-6">
          <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
            <h3 className="text-sm font-black uppercase text-white flex items-center gap-2 border-b border-[#262B37] pb-3">
              <MapPin size={16} className="text-[#F26A36]" />
              Headquarters Location
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Street & Headquarters Address
              </label>
              <textarea
                name="hqAddress"
                rows={2}
                value={formData.hqAddress}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Country
                </label>
                <input
                  type="text"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Postal Box
                </label>
                <input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Canonical URL
                </label>
                <input
                  type="text"
                  name="websiteUrl"
                  value={formData.websiteUrl}
                  onChange={handleChange}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Google Maps Embed IFrame URL
              </label>
              <textarea
                name="mapEmbedUrl"
                rows={3}
                value={formData.mapEmbedUrl}
                onChange={handleChange}
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-xs font-mono text-slate-300 focus:outline-none focus:border-[#F26A36]"
              />
            </div>
          </div>

          <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Live Developer Signature</h4>
            <div className="p-4 bg-[#0D0F12] rounded-xl border border-[#262B37]/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Lead Architect & Developer:</span>
                <span className="text-xs font-bold text-white">{formData.developerName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Platform Deployment:</span>
                <span className="text-xs font-mono text-[#F26A36]">v2.6.0 Enterprise</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Primary Contact:</span>
                <span className="text-xs font-mono text-emerald-400">{formData.primaryEmail}</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
