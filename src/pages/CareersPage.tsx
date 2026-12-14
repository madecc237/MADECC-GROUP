import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Briefcase, MapPin, Clock, ArrowRight, ShieldCheck, Heart, Award, Shield, Upload, CheckCircle2, X, Send, FileText, AlertCircle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { uploadConstructionFile, submitFormWithNotification } from '../services/api';
import { AntiRobotEquationTerms } from '../components/AntiRobotEquationTerms';

interface Position {
  id: number;
  title: string;
  location: string;
  type: string;
  dept: string;
  desc: string;
}

const positions: Position[] = [
  {
    id: 1,
    title: 'Senior Structural Design Engineer',
    location: 'Yaoundé HQ, Cameroon',
    type: 'Full-Time',
    dept: 'Engineering Design',
    desc: 'Perform advanced multi-axial stress simulations and design reinforced concrete foundation rafts. Master of Civil Engineering and minimum 8 years of certified Eurocode 2 stress auditing experience required.'
  },
  {
    id: 2,
    title: 'HESS Compliance Officer',
    location: 'Douala & Yaoundé Sites',
    type: 'Full-Time',
    dept: 'Safety & Environment',
    desc: 'Audit field safety, execute zero-hazard scaffolding inspections, and enforce strict PPE guidelines on active structural skyscraper frames. Minimum 5 years Heavy Civil safety experience required.'
  },
  {
    id: 3,
    title: 'Professional BIM Coordinator',
    location: 'Yaoundé Operations Hub',
    type: 'Full-Time',
    dept: 'Digital Design',
    desc: 'Coordinate structural data mapping and lead 3D digital-twin clash detection programs on high-modernity commercial high-rises using Autodesk Revit and Navisworks.'
  },
  {
    id: 4,
    title: 'Senior Geotechnical Engineer',
    location: 'Yaoundé & Hinterland Sites',
    type: 'Full-Time',
    dept: 'Soil Mechanics',
    desc: 'Direct soil boring operations and analyze subsurface core samples to select optimal friction pile patterns and raft configurations for heavy logistical warehouses.'
  },
  {
    id: 5,
    title: 'Materials Laboratory Analyst',
    location: 'HQ Materials Science Lab',
    type: 'Full-Time',
    dept: 'Quality Control',
    desc: 'Run daily crushing stress evaluations on 28-day water-immersion cured concrete specimen cubes. Track aggregate moisture indices and certify reinforcing steel tensile limit profiles.'
  }
];

export const CareersPage: React.FC = () => {
  const [activeModalRole, setActiveModalRole] = useState<string | null>(null);
  const [isSpontaneous, setIsSpontaneous] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState<{ roleTitle: string } | null>(null);

  // Application Form State
  const [applicantForm, setApplicantForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    yearsExperience: '5',
    currentCompany: '',
    portfolioUrl: '',
    coverNote: ''
  });

  const [uploadedResume, setUploadedResume] = useState<{ fileName: string; downloadUrl: string; size: number } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleOpenApplication = (roleTitle: string, spontaneous: boolean = false) => {
    setActiveModalRole(roleTitle);
    setIsSpontaneous(spontaneous);
    setUploadedResume(null);
    setIsVerified(false);
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const res = await uploadConstructionFile(files[0], 'resumes');
      setUploadedResume({
        fileName: res.fileName,
        downloadUrl: res.downloadUrl,
        size: res.size
      });
    } catch (err) {
      console.error('Resume upload error:', err);
      alert('Failed to upload CV file. Please retry.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified) {
      alert('Security Verification Required: Please solve the equation 2x+8x-8=12 (x=2) and agree to KRR GROUP TERMS.');
      return;
    }
    setIsSubmitting(true);

    try {
      const payload = {
        ...applicantForm,
        jobTitle: activeModalRole,
        isSpontaneousApplication: isSpontaneous,
        resumeDocument: uploadedResume,
        antiRobotPassed: true,
        termsAgreed: true,
        submittedAt: new Date().toISOString()
      };

      await submitFormWithNotification('/api/careers/apply', 'applications', payload);

      const submittedTitle = activeModalRole || 'Civil Engineering Candidate';
      setActiveModalRole(null);
      setShowSuccessModal({ roleTitle: submittedTitle });
      setApplicantForm({
        fullName: '',
        email: '',
        phone: '',
        yearsExperience: '5',
        currentCompany: '',
        portfolioUrl: '',
        coverNote: ''
      });
      setUploadedResume(null);
    } catch (err) {
      console.error(err);
      alert('Failed to submit application dossier. Please check connection and retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-32 pb-20 font-sans">
      <Helmet>
        <title>KRR GROUP Careers - Join Elite Civil &amp; Structural Engineering Teams</title>
        <meta name="description" content="Discover construction engineering vacancies, site supervision roles, geotechnical analyst openings in Yaoundé, Cameroon at KRR GROUP." />
        <meta name="keywords" content="construction careers cameroon, engineering jobs yaoundé, hire civil engineers africa, soil mechanical lab vacancies" />
        <link rel="canonical" href="https://krrgroup-construction.com/careers" />
      </Helmet>

      {/* Success Confirmation Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/85 backdrop-blur-md"
            onClick={() => setShowSuccessModal(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#161920] border border-[#F26A36]/30 rounded-[2.5rem] p-8 md:p-10 max-w-lg w-full text-center space-y-6 shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-20 h-20 bg-[#F26A36]/10 rounded-full flex items-center justify-center mx-auto text-[#F26A36]">
                <CheckCircle2 size={40} />
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-black uppercase tracking-tighter text-white">
                  Application Registered
                </h3>
                <p className="text-slate-400 font-medium text-xs leading-relaxed uppercase tracking-tight">
                  Your credentials for <strong className="text-white">"{showSuccessModal.roleTitle}"</strong> have been securely uploaded and indexed in our KRR GROUP recruitment database. Our engineering HR board will review your profile.
                </p>
              </div>
              <button 
                onClick={() => setShowSuccessModal(null)}
                className="w-full py-4 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] shadow-xl shadow-[#F26A36]/20 transition-all"
              >
                Acknowledge Protocol
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Application Submission Dialog Modal */}
      <AnimatePresence>
        {activeModalRole && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] flex items-center justify-center p-4 md:p-6 bg-black/80 backdrop-blur-sm overflow-y-auto"
            onClick={() => setActiveModalRole(null)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-3xl p-6 md:p-8 max-w-2xl w-full my-8 space-y-6 shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#262B37]">
                <div>
                  <span className="text-[10px] font-black uppercase text-[#F26A36] tracking-widest block">
                    {isSpontaneous ? 'Spontaneous Candidate Dossier' : 'Direct Position Application'}
                  </span>
                  <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 dark:text-white mt-0.5">
                    {activeModalRole}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalRole(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-[#0D0F12] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleApplicationSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={applicantForm.fullName}
                      onChange={(e) => setApplicantForm({ ...applicantForm, fullName: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="e.g. Samuel Eto'o"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={applicantForm.email}
                      onChange={(e) => setApplicantForm({ ...applicantForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="engineer@domain.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={applicantForm.phone}
                      onChange={(e) => setApplicantForm({ ...applicantForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                      placeholder="+237 6..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Years of Relevant Experience
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="40"
                      value={applicantForm.yearsExperience}
                      onChange={(e) => setApplicantForm({ ...applicantForm, yearsExperience: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    />
                  </div>
                </div>

                {/* CV / Resume Upload */}
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Upload Curriculum Vitae / Resume (PDF or DOCX) *
                  </label>
                  <div className="border-2 border-dashed border-slate-300 dark:border-[#262B37] rounded-2xl p-4 text-center hover:border-[#F26A36] transition-colors">
                    <input
                      type="file"
                      id="career-resume"
                      accept=".pdf,.doc,.docx"
                      onChange={handleResumeUpload}
                      className="hidden"
                    />
                    <label htmlFor="career-resume" className="cursor-pointer block">
                      <Upload className="mx-auto text-slate-400 mb-1" size={24} />
                      <span className="text-xs font-bold text-[#F26A36]">Click to upload CV / Portfolio</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">PDF, DOCX up to 15MB</span>
                    </label>
                  </div>

                  {isUploading && (
                    <p className="text-xs text-[#F26A36] font-bold mt-2 animate-pulse">Uploading CV to storage...</p>
                  )}

                  {uploadedResume && (
                    <div className="mt-2 flex items-center justify-between text-xs bg-slate-100 dark:bg-[#0D0F12] px-3 py-2 rounded-xl">
                      <div className="flex items-center gap-2 truncate max-w-[320px]">
                        <FileText size={14} className="text-[#F26A36] shrink-0" />
                        <span className="truncate text-slate-700 dark:text-slate-300">{uploadedResume.fileName}</span>
                      </div>
                      <span className="text-[10px] text-emerald-500 font-bold">Attached</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Brief Statement of Engineering Competency
                  </label>
                  <textarea
                    rows={3}
                    value={applicantForm.coverNote}
                    onChange={(e) => setApplicantForm({ ...applicantForm, coverNote: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="Describe your structural projects, CAD/BIM software proficiencies, or on-site supervision history..."
                  />
                </div>

                {/* Anti-Robot Equation (2x+8x-8=12) & KRR Group Terms */}
                <AntiRobotEquationTerms
                  onValidityChange={(valid) => setIsVerified(valid)}
                  idPrefix="career-apply"
                />

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-[#262B37]">
                  <button
                    type="button"
                    onClick={() => setActiveModalRole(null)}
                    className="px-4 py-2.5 text-xs font-bold text-slate-500 uppercase hover:text-slate-700 dark:hover:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !isVerified || !uploadedResume}
                    className="px-8 py-3 bg-[#F26A36] text-white text-xs font-black uppercase tracking-wider rounded-xl hover:bg-[#ff7b4b] disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-[#F26A36]/20 transition-all"
                  >
                    {isSubmitting ? (
                      'Transmitting Dossier...'
                    ) : (
                      <>Submit Application <Send size={14} /></>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <section className="container mx-auto px-6 mb-20 text-center md:text-left">
        <motion.h2 
          initial={{ opacity: 0, letterSpacing: '0.5em' }}
          whileInView={{ opacity: 1, letterSpacing: '0.2em' }}
          viewport={{ once: true }}
          className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F26A36] mb-4"
        >
          Join the Fleet
        </motion.h2>
        <motion.h1 
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 dark:text-white leading-[0.9] mb-8 uppercase"
        >
          ENGINEER THE <br />
          <span className="text-[#F26A36]">FUTURE.</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-tight max-w-xl mx-auto md:mx-0"
        >
          We are always looking for technical talent to join our mission of structural excellence, safety-first operations, and sustainable civil works across Central Africa.
        </motion.p>
      </section>

      {/* Dynamic Career Vacancies Grid */}
      <section className="container mx-auto px-6 space-y-6">
        {positions.map((pos, i) => (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            key={pos.id}
            className="p-8 bg-slate-50 dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] flex flex-col md:flex-row justify-between items-start md:items-center gap-8 group hover:border-[#F26A36]/30 transition-all shadow-sm hover:shadow-xl animate-fade-in"
          >
            <div className="space-y-4 max-w-2xl">
              <div className="flex flex-wrap gap-3">
                 <span className="px-3 py-1 bg-white dark:bg-[#0D0F12] border border-slate-100 dark:border-[#262B37] rounded-full text-[9px] font-black uppercase text-[#F26A36] tracking-widest">{pos.dept}</span>
                 <span className="px-3 py-1 bg-white dark:bg-[#0D0F12] border border-slate-100 dark:border-[#262B37] rounded-full text-[9px] font-black uppercase text-slate-400 tracking-widest">{pos.type}</span>
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter group-hover:text-[#F26A36] transition-colors">{pos.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium uppercase tracking-tight leading-relaxed">{pos.desc}</p>
              <div className="flex items-center gap-6 text-[10px] text-slate-400 font-black uppercase tracking-widest">
                <div className="flex items-center gap-2"><MapPin size={14} className="text-[#F26A36]" /> {pos.location}</div>
                <div className="flex items-center gap-2"><Clock size={14} /> Active Application</div>
              </div>
            </div>
            <button 
              onClick={() => handleOpenApplication(pos.title, false)}
              className="w-full md:w-auto px-10 py-5 bg-black dark:bg-white text-white dark:text-black font-black uppercase tracking-widest rounded-xl hover:bg-[#F26A36] dark:hover:bg-[#F26A36] hover:text-white dark:hover:text-white transition-all flex items-center justify-center gap-2 group-hover:scale-105 active:scale-95 shadow-lg shrink-0"
            >
              Apply Now
              <ArrowRight size={18} />
            </button>
          </motion.div>
        ))}
      </section>

      {/* Structured Compensation & Health Care Benefits Panel */}
      <section className="bg-slate-50 dark:bg-[#161920]/40 py-24 border-t border-slate-200 dark:border-[#262B37] mt-32">
        <div className="container mx-auto px-6 max-w-5xl">
          <div className="text-center mb-16">
            <h2 className="text-[10px] font-black uppercase tracking-widest text-[#F26A36] mb-3">Enterprise Care</h2>
            <h3 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">
              COMPENSATION &amp; BENEVOLENCE
            </h3>
            <p className="text-sm text-slate-500 font-bold uppercase tracking-tight max-w-xl mx-auto mt-4">
              We anchor our operational excellence in the robust health, safety, and continuous professional growth of our civil crews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <div className="w-12 h-12 bg-rose-500/10 text-rose-500 rounded-xl flex items-center justify-center">
                <Heart size={24} />
              </div>
              <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">Full Medical Coverage</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-tight leading-relaxed">
                KRR GROUP sponsors 100% comprehensive medical, dental, and emergency care premiums for active structural field builders and their immediate dependents. 
              </p>
            </div>

            <div className="p-8 bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center">
                <Award size={24} />
              </div>
              <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">Continuous Fellowships</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-tight leading-relaxed">
                We foster academic progression by financing tuition offsets for structural designers seeking specialized international certifications in advanced BIM modelling, Eurocodes stress analysis, and structural diagnostics.
              </p>
            </div>

            <div className="p-8 bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] space-y-4">
              <div className="w-12 h-12 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">
                <Shield size={24} />
              </div>
              <h4 className="font-black text-slate-900 dark:text-white uppercase tracking-tight">HESS Site Coordination</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-tight leading-relaxed">
                Active construction personnel are supplied directly with certified safety equipment. We coordinate yearly high-altitude rescue courses, heat stress programs, and hazard-mitigation training seminars.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Spontaneous Applications Segment */}
      <section className="mt-32 container mx-auto px-6 py-20 bg-slate-900 rounded-[3rem] text-white overflow-hidden relative border border-slate-800 shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#F26A36]/10 blur-[100px] -mr-32 -mt-32" />
        <div className="max-w-3xl mx-auto text-center space-y-8 relative z-10">
           <h3 className="text-3xl font-black uppercase tracking-tighter italic">Spontaneous Credentials?</h3>
           <p className="text-slate-400 font-medium uppercase tracking-tight leading-relaxed">
             Don't see a role matching your engineering discipline? We continuously monitor credentials to populate our certified subcontractor database and freelance engineering registries.
           </p>
           <button 
            onClick={() => handleOpenApplication('Spontaneous Candidate Dossier', true)}
            className="group px-12 py-6 border-2 border-white/20 hover:border-[#F26A36] hover:text-white hover:bg-[#F26A36]/20 font-black uppercase tracking-[0.2em] rounded-2xl transition-all flex items-center gap-4 mx-auto"
           >
             Submit CV to Database
             <ArrowRight className="group-hover:translate-x-2 transition-transform" />
           </button>
        </div>
      </section>
    </div>
  );
};
