import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  Upload, 
  Send, 
  CheckCircle2, 
  FileText, 
  ShieldCheck, 
  DollarSign, 
  Calendar, 
  MapPin, 
  Layers, 
  HardHat,
  Lock,
  Phone,
  Mail,
  User,
  Clock
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useCurrency } from '../context/CurrencyContext';
import { submitFormWithNotification, uploadConstructionFile } from '../services/api';
import { AntiRobotEquationTerms } from '../components/AntiRobotEquationTerms';

export const RequestQuotePage: React.FC = () => {
  const { formatCurrency, formatAmount, currency } = useCurrency();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<{ fileName: string; downloadUrl: string; size: number }[]>([]);

  const [formData, setFormData] = useState({
    clientType: 'Corporate Developer',
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    projectCategory: 'Commercial High-Rise',
    siteLocation: '',
    landAreaSqm: '',
    grossFloorAreaSqm: '',
    serviceScope: 'Full Turnkey EPC (Engineering, Procurement, Construction)',
    targetStartDate: '',
    targetDurationMonths: '18',
    budgetCurrency: 'XAF',
    budgetRange: '500M - 1B XAF',
    requestNDA: true,
    detailedBrief: ''
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingFiles(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const res = await uploadConstructionFile(files[i], 'quotes');
        setAttachedFiles(prev => [...prev, { fileName: res.fileName, downloadUrl: res.downloadUrl, size: res.size }]);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to upload attachment. Please try again.');
    } finally {
      setUploadingFiles(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified) {
      alert('Security Verification Required: Please solve the equation 2x+8x-8=12 (x=2) and agree to KRR GROUP TERMS.');
      return;
    }
    setIsSubmitting(true);

    try {
      await submitFormWithNotification('/api/quotes', 'quotes', {
        ...formData,
        attachedDocuments: attachedFiles,
        antiRobotPassed: true,
        termsAgreed: true,
        submittedAt: new Date().toISOString()
      });

      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      alert('Failed to submit quote request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen bg-slate-50 dark:bg-[#0D0F12] text-slate-900 dark:text-white">
      <Helmet>
        <title>Request a Formal Quote (RFQ) | KRR Group Construction Yaoundé</title>
        <meta name="description" content="Submit technical blueprints, land surveys, and scope of work for formal commercial and civil engineering cost proposals from KRR Group." />
      </Helmet>

      <div className="container mx-auto px-6 max-w-5xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F26A36]/10 text-[#F26A36] rounded-full border border-[#F26A36]/20 text-xs font-black uppercase tracking-widest mb-4">
            <FileText size={14} />
            Formal Engineering Tender & RFQ Intake
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase mb-4">
            Request a <span className="text-[#F26A36]">Project Quote</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed">
            Provide your preliminary architectural concepts, geotechnical surveys, or project parameters. Our Chief Estimator and Structural Engineers deliver a comprehensive FIDIC-compliant cost schedule within 48 hours.
          </p>
        </div>

        {isSuccess ? (
          <div className="bg-white dark:bg-[#161920] rounded-3xl border border-emerald-500/30 p-12 text-center max-w-2xl mx-auto shadow-2xl animate-in zoom-in-95">
            <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-2xl font-black uppercase text-slate-900 dark:text-white mb-2">
              RFQ Successfully Logged with Engineering Desk
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              Your project parameters and attached CAD/PDF files have been secured in our enterprise database. Automatic notification has been dispatched to:
            </p>
            <div className="inline-flex flex-col gap-1 bg-slate-100 dark:bg-[#0D0F12] px-6 py-3 rounded-2xl border border-slate-200 dark:border-[#262B37] text-xs font-mono text-[#F26A36] mb-8">
              <span>kreboya603@gmail.com</span>
              <span>notifications@krrgroup.online</span>
            </div>
            <div>
              <button
                onClick={() => {
                  setIsSuccess(false);
                  setAttachedFiles([]);
                }}
                className="px-8 py-3 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] shadow-lg shadow-[#F26A36]/20"
              >
                Submit Another Project RFQ
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] p-8 md:p-12 shadow-sm space-y-8">
            {/* Section 1: Client Information */}
            <div>
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#262B37] mb-6">
                <User className="text-[#F26A36]" size={18} />
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  1. Client & Entity Profile
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Client Classification</label>
                  <select
                    value={formData.clientType}
                    onChange={(e) => setFormData({ ...formData, clientType: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold"
                  >
                    <option value="Corporate Developer">Corporate Real Estate Developer</option>
                    <option value="Private Property Owner">Private Land/Property Owner</option>
                    <option value="Government Agency">Government / Municipal Entity</option>
                    <option value="General Subcontractor">General Subcontractor / Partner</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Full Name / Representative *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="e.g. Samuel Eto'o"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Company / Organization</label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="Holdings Ltd"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Official Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="contact@company.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Direct Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="+237 6..."
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Project Specifications */}
            <div>
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#262B37] mb-6">
                <Building2 className="text-[#F26A36]" size={18} />
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  2. Project Parameters & Site Geometry
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Project Category</label>
                  <select
                    value={formData.projectCategory}
                    onChange={(e) => setFormData({ ...formData, projectCategory: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold"
                  >
                    <option value="Commercial High-Rise">Commercial Skyscraper / Office Tower</option>
                    <option value="Residential Complex">Luxury Residential Villas / Estate</option>
                    <option value="Industrial Depot">Industrial Logistics Warehouse</option>
                    <option value="Civil Infrastructure">Roads, Bridges & Heavy Civil Drainage</option>
                    <option value="Hotel & Hospitality">Resort & Hospitality Facility</option>
                    <option value="Structural Retrofit">Seismic / Structural Retrofitting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Site Location & City *</label>
                  <input
                    type="text"
                    required
                    value={formData.siteLocation}
                    onChange={(e) => setFormData({ ...formData, siteLocation: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="Yaoundé Bastos, Douala Bonapriso, Kribi..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Gross Floor Area (m²)</label>
                  <input
                    type="number"
                    value={formData.grossFloorAreaSqm}
                    onChange={(e) => setFormData({ ...formData, grossFloorAreaSqm: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="e.g. 3500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Contract Scope</label>
                  <select
                    value={formData.serviceScope}
                    onChange={(e) => setFormData({ ...formData, serviceScope: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold"
                  >
                    <option value="Full Turnkey EPC">Full Turnkey EPC (Design & Build)</option>
                    <option value="Structural Concrete & Piling Only">Structural Core & Foundation Piling</option>
                    <option value="MEP & HVAC Specialized Package">MEP & HVAC Installation Package</option>
                    <option value="Supervision & Technical Audit">Supervising Engineering Oversight</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Estimated Budget Range</label>
                  <select
                    value={formData.budgetRange}
                    onChange={(e) => setFormData({ ...formData, budgetRange: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold"
                  >
                    <option value="50M - 150M XAF">50M - 150M XAF (~$80k - $250k)</option>
                    <option value="150M - 500M XAF">150M - 500M XAF (~$250k - $800k)</option>
                    <option value="500M - 1.5B XAF">500M - 1.5B XAF (~$800k - $2.5M)</option>
                    <option value="1.5B - 5B XAF">1.5B - 5B XAF (~$2.5M - $8M)</option>
                    <option value="5B+ XAF">5B+ XAF (Mega-Infrastructure)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Target Start Quarter</label>
                  <input
                    type="text"
                    value={formData.targetStartDate}
                    onChange={(e) => setFormData({ ...formData, targetStartDate: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="Q4 2026 / Immediate"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Attachments & Detailed Brief */}
            <div>
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-[#262B37] mb-6">
                <Upload className="text-[#F26A36]" size={18} />
                <h3 className="text-sm font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  3. Blueprints, CAD & Soil Surveys Upload
                </h3>
              </div>

              <div className="border-2 border-dashed border-slate-300 dark:border-[#262B37] rounded-2xl p-6 text-center hover:border-[#F26A36] transition-colors mb-4">
                <input
                  type="file"
                  id="quote-files"
                  multiple
                  accept=".pdf,.dwg,.dxf,.zip,.rar,.png,.jpg,.jpeg"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <label htmlFor="quote-files" className="cursor-pointer block">
                  <Upload className="mx-auto text-slate-400 mb-2" size={28} />
                  <span className="text-sm font-bold text-[#F26A36]">Upload Architectural Plans, Soil Reports or BOQs</span>
                  <span className="text-xs text-slate-400 block mt-1">Supported: PDF, AutoCAD DWG, DXF, ZIP, High-res JPG (Max 50MB)</span>
                </label>
              </div>

              {uploadingFiles && (
                <p className="text-xs text-[#F26A36] font-bold mb-4 animate-pulse">Uploading files to Firebase...</p>
              )}

              {attachedFiles.length > 0 && (
                <div className="mb-4 space-y-1.5">
                  <span className="text-xs font-bold text-slate-400 uppercase">Attached Documents:</span>
                  {attachedFiles.map((file, i) => (
                    <div key={i} className="flex items-center justify-between text-xs bg-slate-100 dark:bg-[#0D0F12] px-4 py-2 rounded-xl">
                      <span className="text-slate-800 dark:text-slate-200 truncate">{file.fileName}</span>
                      <span className="text-emerald-500 font-bold">Uploaded ({Math.round(file.size / 1024)} KB)</span>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Project Brief / Specific Engineering Requirements</label>
                <textarea
                  rows={4}
                  value={formData.detailedBrief}
                  onChange={(e) => setFormData({ ...formData, detailedBrief: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                  placeholder="Detail structural constraints, baseline finishing expectations, concrete grade requirements, or local municipal permit status..."
                />
              </div>

              <div className="flex items-center gap-2 mt-4">
                <input
                  type="checkbox"
                  id="nda-toggle"
                  checked={formData.requestNDA}
                  onChange={(e) => setFormData({ ...formData, requestNDA: e.target.checked })}
                  className="accent-[#F26A36]"
                />
                <label htmlFor="nda-toggle" className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1">
                  <Lock size={12} className="text-[#F26A36]" />
                  Execute mutual Non-Disclosure Agreement (NDA) prior to detailed financial disclosure.
                </label>
              </div>

              {/* Anti-Robot Equation (2x+8x-8=12) & KRR Group Terms */}
              <div className="mt-6">
                <AntiRobotEquationTerms
                  onValidityChange={(valid) => setIsVerified(valid)}
                  idPrefix="quote-rfq"
                />
              </div>
            </div>

            {/* Submission Actions */}
            <div className="pt-6 border-t border-slate-200 dark:border-[#262B37] flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-slate-400">
                Quotes routed to: <strong className="text-slate-600 dark:text-slate-300">kreboya603@gmail.com & notifications@krrgroup.online</strong>
              </span>

              <button
                type="submit"
                disabled={isSubmitting || !isVerified}
                className="w-full sm:w-auto px-8 py-4 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] disabled:opacity-50 flex items-center justify-center gap-2 shadow-xl shadow-[#F26A36]/30"
              >
                <Send size={16} />
                {isSubmitting ? 'Transmitting RFQ Package...' : 'Dispatch Request for Quote'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
