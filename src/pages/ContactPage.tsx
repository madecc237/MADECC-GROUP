import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send, MessageSquare, ExternalLink, Loader2, CheckCircle2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { AntiRobotEquationTerms } from '../components/AntiRobotEquationTerms';
import { submitFormWithNotification } from '../services/api';
import { useBrand } from '../context/BrandContext';

export const ContactPage: React.FC = () => {
  const { brand } = useBrand();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    serviceType: 'Structural Design',
    budget: '$250K - $1M',
    location: '',
    timeline: '1-3 Months',
    estimatedArea: '500',
    materialsOption: 'Reinforced Concrete Column Structure',
    message: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [isVerified, setIsVerified] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified) {
      alert(`Security Verification Required: Please solve the equation and agree to ${brand.companyName} TERMS.`);
      return;
    }
    setStatus('loading');
    
    try {
      await submitFormWithNotification('/api/contact', 'inquiries', {
        ...formData,
        antiRobotPassed: true,
        termsAgreed: true,
        source: 'Contact Page Direct Form'
      });

      setStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        serviceType: 'Structural Design',
        budget: '$250K - $1M',
        location: '',
        timeline: '1-3 Months',
        estimatedArea: '500',
        materialsOption: 'Reinforced Concrete Column Structure',
        message: ''
      });
    } catch (err) {
      console.error(err);
      setStatus('error');
    }
  };

  return (
    <div className="pt-32 pb-20 px-6 font-sans">
      <Helmet>
        <title>{`Contact ${brand.companyName} - Tender & Proposal Request | ${brand.city}`}</title>
        <meta name="description" content={`Connect with ${brand.companyName}'s operational field offices in ${brand.city}, ${brand.country}. Request bids, submit tenders, or consult with our structural analysts.`} />
        <meta name="keywords" content={`contact ${brand.companyName}, submit construction tender, request quote, ${brand.city} contractors, ${brand.country}`} />
      </Helmet>
      <div className="container mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mb-20"
        >
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 dark:text-white leading-[0.9] mb-8 uppercase">
            CONNECT WITH <br />
            <span style={{ color: brand.primaryColor }}>OPERATIONS.</span>
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 font-bold uppercase tracking-tight max-w-xl">
            Established field offices in {brand.city}, {brand.country}. Secure communication lines open 24/7 for project evaluations and technical consultations.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div className="space-y-12">
            {status === 'success' ? (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 p-12 rounded-[2rem] text-center space-y-6"
              >
                <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20">
                  <CheckCircle2 size={40} />
                </div>
                <h3 className="text-3xl font-black text-emerald-900 dark:text-emerald-400 uppercase tracking-tighter">Transmission Successful</h3>
                <p className="text-emerald-700 dark:text-emerald-500 font-medium uppercase tracking-tight">Our operations team at {brand.companyName} will review your project parameters and respond with a preliminary proposal within 24 hours.</p>
                <button 
                  onClick={() => setStatus('idle')}
                  className="px-8 py-4 bg-emerald-500 text-white font-black uppercase tracking-widest rounded-xl hover:bg-emerald-600 transition-all"
                >
                  Submit Another Bid Request
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Name</label>
                    <input 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      type="text" 
                      className="w-full bg-slate-50 dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-xl p-4 text-sm font-bold uppercase tracking-widest focus:outline-none transition-all text-slate-900 dark:text-white" 
                      placeholder="John Doe" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Address</label>
                    <input 
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      type="email" 
                      className="w-full bg-slate-50 dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-xl p-4 text-sm font-bold uppercase tracking-widest focus:outline-none transition-all text-slate-900 dark:text-white" 
                      placeholder="john@company.com" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Phone Number</label>
                    <input 
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      type="tel" 
                      className="w-full bg-slate-50 dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-xl p-4 text-sm font-bold uppercase tracking-widest focus:outline-none transition-all text-slate-900 dark:text-white" 
                      placeholder={brand.phone1} 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Company / Organization</label>
                    <input 
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      type="text" 
                      className="w-full bg-slate-50 dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-xl p-4 text-sm font-bold uppercase tracking-widest focus:outline-none transition-all text-slate-900 dark:text-white" 
                      placeholder="e.g., Apex Capital" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Service Category</label>
                    <select 
                      value={formData.serviceType}
                      onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-xl p-4 text-sm font-bold uppercase tracking-widest focus:outline-none text-slate-900 dark:text-white"
                    >
                      <option value="Structural Design">Structural Design & Engineering</option>
                      <option value="Skyscraper Foundation">High-Rise Foundation & Piling</option>
                      <option value="Industrial Complexes">Industrial Logistics & EPC</option>
                      <option value="Civil Infrastructure">Civil Infrastructure & Bridges</option>
                      <option value="Turnkey Construction">Turnkey Commercial Development</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Estimated Budget Range</label>
                    <select 
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-xl p-4 text-sm font-bold uppercase tracking-widest focus:outline-none text-slate-900 dark:text-white"
                    >
                      <option value="Under $250K">&lt; $250K USD</option>
                      <option value="$250K - $1M">$250K - $1M USD</option>
                      <option value="$1M - $5M">$1M - $5M USD</option>
                      <option value="$5M - $25M">$5M - $25M USD</option>
                      <option value="Enterprise $25M+">$25M+ Large Scale EPC</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Project Brief &amp; Site Coordinates</label>
                  <textarea 
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-xl p-4 text-sm font-bold tracking-tight focus:outline-none text-slate-900 dark:text-white" 
                    placeholder="Provide details on project location, geotechnical parameters, architectural milestones, and delivery timeline..."
                  />
                </div>

                {/* Anti-Robot Equation & Brand Terms */}
                <AntiRobotEquationTerms
                  onValidityChange={(valid) => setIsVerified(valid)}
                  idPrefix="contact-form"
                />

                <button 
                  type="submit"
                  disabled={status === 'loading' || !isVerified}
                  className="w-full py-5 text-white font-black uppercase tracking-widest rounded-xl shadow-2xl hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  style={{ backgroundColor: brand.primaryColor }}
                >
                  {status === 'loading' ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <>Submit Tender / Request Bid Proposal <Send size={18} /></>
                  )}
                </button>
                {status === 'error' && (
                  <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center mt-4">Failed to register proposal. Check communication layers and try again.</p>
                )}
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                 <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{brand.city} HQ</h4>
                 <p className="text-xs font-bold dark:text-white leading-relaxed">{brand.hqAddress}<br />{brand.phone1}</p>
              </div>
              <div className="space-y-2">
                 <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Support Hub</h4>
                 <p id="support-email" className="text-xs font-bold dark:text-white leading-relaxed">24/7 Digital Concierge<br />{brand.primaryEmail}</p>
              </div>
              <div className="space-y-2">
                 <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Operations</h4>
                 <p className="text-xs font-bold dark:text-white leading-relaxed">Field Dispatch Hub<br />{brand.phone2 || brand.phone1}</p>
              </div>
            </div>
          </div>

          <div className="h-[600px] w-full bg-slate-100 dark:bg-[#161920] rounded-3xl overflow-hidden shadow-2xl relative border border-slate-200 dark:border-[#262B37]">
            {/* Map Embed */}
            <iframe
              src={brand.mapEmbedUrl || "https://maps.google.com/maps?q=Mbankolo,Yaounde,Cameroon&t=&z=15&ie=UTF8&iwloc=&output=embed"}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title={`${brand.companyName} Location`}
            />
            
            <div className="absolute bottom-6 left-6 right-6 p-6 bg-white/90 dark:bg-[#0D0F12]/90 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-[#262B37] shadow-xl pointer-events-none">
               <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${brand.primaryColor}15`, color: brand.primaryColor }}
                  >
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h4 className="font-black text-sm dark:text-white uppercase tracking-tighter">{brand.companyName} COMMAND HUB</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{brand.hqAddress} — Headquarters</p>
                  </div>
               </div>
               <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/10 pointer-events-auto">
                 <a 
                   href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${brand.companyName} ${brand.hqAddress} ${brand.city}`)}`}
                   target="_blank" 
                   rel="noopener noreferrer"
                   className="inline-flex items-center gap-2 text-[10px] font-black uppercase hover:gap-3 transition-all"
                   style={{ color: brand.primaryColor }}
                 >
                   Open in Google Maps <ExternalLink size={12} />
                 </a>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
