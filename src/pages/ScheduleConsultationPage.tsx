import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Video, 
  Building2, 
  MapPin, 
  CheckCircle2, 
  User, 
  HardHat, 
  Upload, 
  Send, 
  CalendarPlus, 
  FileText,
  ShieldCheck
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { submitFormWithNotification, uploadConstructionFile } from '../services/api';
import { AntiRobotEquationTerms } from '../components/AntiRobotEquationTerms';

type ConsultationFormat = 'virtual' | 'headquarters' | 'onsite';

interface LeadEngineer {
  id: string;
  name: string;
  role: string;
  experience: string;
  avatarBg: string;
}

const ENGINEERS: LeadEngineer[] = [
  {
    id: 'eng-1',
    name: 'Jean-Paul Ndi',
    role: 'Principal Structural Engineer & CEO',
    experience: '22+ Years in Mega-Infrastructure & Tall Buildings',
    avatarBg: 'from-amber-600 to-amber-800'
  },
  {
    id: 'eng-2',
    name: 'Bonaventure Kalou',
    role: 'Field Operations & Geotechnical Director',
    experience: '18+ Years in Deep Foundations, Piling & Roadways',
    avatarBg: 'from-blue-600 to-blue-800'
  },
  {
    id: 'eng-3',
    name: 'Marthe Njole',
    role: 'Chief Quantity Surveyor & Financial Auditor',
    experience: '15+ Years in FIDIC Contracts & Precision BOQs',
    avatarBg: 'from-emerald-600 to-emerald-800'
  }
];

const TIME_SLOTS = [
  '09:00 AM (GMT+1)',
  '10:30 AM (GMT+1)',
  '01:30 PM (GMT+1)',
  '03:00 PM (GMT+1)',
  '04:30 PM (GMT+1)'
];

export const ScheduleConsultationPage: React.FC = () => {
  const [format, setFormat] = useState<ConsultationFormat>('virtual');
  const [selectedEngineer, setSelectedEngineer] = useState<string>('eng-1');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [selectedTime, setSelectedTime] = useState<string>(TIME_SLOTS[0]);
  const [topic, setTopic] = useState<string>('Structural Calculations & Soil Review');

  const [clientForm, setClientForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    siteAddress: '',
    notes: ''
  });

  const [attachedFiles, setAttachedFiles] = useState<{ fileName: string; downloadUrl: string; size: number }[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const res = await uploadConstructionFile(files[i], 'consultations');
        setAttachedFiles(prev => [...prev, { fileName: res.fileName, downloadUrl: res.downloadUrl, size: res.size }]);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to upload attachment.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownloadICS = () => {
    const engineer = ENGINEERS.find(e => e.id === selectedEngineer)?.name || 'KRR Group Engineer';
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//KRR Group//Consultation Scheduler//EN',
      'BEGIN:VEVENT',
      `SUMMARY:KRR Group Engineering Consultation: ${topic}`,
      `DESCRIPTION:Technical consultation with ${engineer}. Format: ${format.toUpperCase()}. Client: ${clientForm.fullName}`,
      `LOCATION:${format === 'virtual' ? 'Virtual Video Conference (Link to be sent)' : format === 'headquarters' ? 'KRR Group HQ, Mbankolo, Yaoundé, Cameroon' : clientForm.siteAddress}`,
      `DTSTART:${selectedDate.replace(/-/g, '')}T090000Z`,
      `DTEND:${selectedDate.replace(/-/g, '')}T100000Z`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `KRR_Consultation_${selectedDate}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified) {
      alert('Security Verification Required: Please solve the equation 2x+8x-8=12 (x=2) and agree to KRR GROUP TERMS.');
      return;
    }
    setIsSubmitting(true);

    const engineerObj = ENGINEERS.find(e => e.id === selectedEngineer);

    try {
      await submitFormWithNotification('/api/consultations', 'consultations', {
        ...clientForm,
        format,
        topic,
        engineerName: engineerObj?.name,
        engineerRole: engineerObj?.role,
        scheduledDate: selectedDate,
        scheduledTime: selectedTime,
        attachedDocuments: attachedFiles,
        antiRobotPassed: true,
        termsAgreed: true,
        status: 'PENDING_CONFIRMATION',
        submittedAt: new Date().toISOString()
      });

      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      alert('Failed to schedule consultation. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-20 min-h-screen bg-slate-50 dark:bg-[#0D0F12] text-slate-900 dark:text-white">
      <Helmet>
        <title>Schedule Engineering Consultation | KRR Group Yaoundé</title>
        <meta name="description" content="Book a technical consultation with senior structural engineers, geotechnical experts, and quantity surveyors at KRR Group." />
      </Helmet>

      <div className="container mx-auto px-6 max-w-6xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F26A36]/10 text-[#F26A36] rounded-full border border-[#F26A36]/20 text-xs font-black uppercase tracking-widest mb-4">
            <CalendarIcon size={14} />
            Executive Technical Briefing
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase mb-4">
            Schedule <span className="text-[#F26A36]">Consultation</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm md:text-base leading-relaxed">
            Reserve dedicated technical time with our Chief Structural Engineer, Field Operations Director, or Lead Quantity Surveyor.
          </p>
        </div>

        {isSuccess ? (
          <div className="bg-white dark:bg-[#161920] rounded-3xl border border-emerald-500/30 p-12 text-center max-w-2xl mx-auto shadow-2xl animate-in zoom-in-95">
            <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={48} />
            </div>
            <h2 className="text-2xl font-black uppercase text-slate-900 dark:text-white mb-2">
              Consultation Scheduled & Dispatched
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
              Your appointment request with <strong>{ENGINEERS.find(e => e.id === selectedEngineer)?.name}</strong> for <strong>{selectedDate} ({selectedTime})</strong> has been saved.
            </p>
            <div className="bg-slate-100 dark:bg-[#0D0F12] p-4 rounded-2xl border border-slate-200 dark:border-[#262B37] text-xs text-slate-600 dark:text-slate-400 mb-8 max-w-md mx-auto">
              <span>Notification sent to: </span>
              <strong className="text-[#F26A36] block mt-1">kreboya603@gmail.com & notifications@krrgroup.online</strong>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={handleDownloadICS}
                className="px-6 py-3 bg-white dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] text-slate-900 dark:text-white text-xs font-black uppercase tracking-wider rounded-xl hover:border-[#F26A36] flex items-center gap-2"
              >
                <CalendarPlus size={16} />
                Add to Calendar (.ics)
              </button>
              <button
                onClick={() => setIsSuccess(false)}
                className="px-6 py-3 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] shadow-lg shadow-[#F26A36]/20"
              >
                Schedule Another Meeting
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Columns: Selection & Engineer */}
            <div className="lg:col-span-7 space-y-6">
              {/* Format Card */}
              <div className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] p-6 shadow-sm">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-4">
                  1. Select Consultation Format
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'virtual', label: 'Virtual Video Call', icon: Video, sub: 'Zoom / Teams link' },
                    { id: 'headquarters', label: 'HQ Executive Office', icon: Building2, sub: 'Yaoundé Bastos HQ' },
                    { id: 'onsite', label: 'On-Site Field Visit', icon: MapPin, sub: 'Direct site inspection' }
                  ].map(item => {
                    const isSelected = format === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFormat(item.id as ConsultationFormat)}
                        className={`p-4 rounded-2xl border text-left transition-all ${
                          isSelected
                            ? 'border-[#F26A36] bg-[#F26A36]/10 text-[#F26A36]'
                            : 'border-slate-200 dark:border-[#262B37] text-slate-600 dark:text-slate-400 hover:border-slate-300'
                        }`}
                      >
                        <Icon size={20} className="mb-2 text-[#F26A36]" />
                        <div className="text-xs font-bold text-slate-900 dark:text-white">{item.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{item.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Engineer Selection */}
              <div className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] p-6 shadow-sm">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-4">
                  2. Select Lead Engineering Officer
                </h3>
                <div className="space-y-3">
                  {ENGINEERS.map(eng => {
                    const isSelected = selectedEngineer === eng.id;
                    return (
                      <div
                        key={eng.id}
                        onClick={() => setSelectedEngineer(eng.id)}
                        className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                          isSelected
                            ? 'border-[#F26A36] bg-[#F26A36]/5'
                            : 'border-slate-200 dark:border-[#262B37]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${eng.avatarBg} text-white flex items-center justify-center font-bold text-sm shadow-md`}>
                            {eng.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white">{eng.name}</h4>
                            <p className="text-[11px] text-[#F26A36] font-semibold">{eng.role}</p>
                            <p className="text-[10px] text-slate-400">{eng.experience}</p>
                          </div>
                        </div>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          isSelected ? 'border-[#F26A36] bg-[#F26A36] text-white' : 'border-slate-300 dark:border-[#262B37]'
                        }`}>
                          {isSelected && <CheckCircle2 size={12} />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Date & Time */}
              <div className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] p-6 shadow-sm">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-4">
                  3. Select Date & Time Window
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      required
                      min={new Date().toISOString().split('T')[0]}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                      Available Time Slot
                    </label>
                    <select
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold"
                    >
                      {TIME_SLOTS.map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Client Info & Confirm */}
            <div className="lg:col-span-5 bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] p-8 shadow-sm space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                4. Client Credentials & Subject
              </h3>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={clientForm.fullName}
                  onChange={(e) => setClientForm({ ...clientForm, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                  placeholder="Your Name"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={clientForm.email}
                  onChange={(e) => setClientForm({ ...clientForm, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                  placeholder="name@company.com"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  required
                  value={clientForm.phone}
                  onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                  placeholder="+237 6..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Consultation Topic</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm font-bold"
                >
                  <option value="Structural Calculations & Soil Review">Structural Calculations & Soil Review</option>
                  <option value="Master BOQ & Cost Rationalization">Master BOQ & Cost Rationalization</option>
                  <option value="BIM 3D Architectural Validation">BIM 3D Architectural Validation</option>
                  <option value="FIDIC EPC Project Execution Strategy">FIDIC EPC Project Execution Strategy</option>
                  <option value="LEED/BREEAM Green Construction">LEED/BREEAM Green Construction</option>
                </select>
              </div>

              {format === 'onsite' && (
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Exact Site Address *</label>
                  <input
                    type="text"
                    required
                    value={clientForm.siteAddress}
                    onChange={(e) => setClientForm({ ...clientForm, siteAddress: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-sm focus:outline-none focus:border-[#F26A36]"
                    placeholder="Plot / Quarter / City"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">Optional Plan / Document Upload</label>
                <div className="border border-dashed border-slate-300 dark:border-[#262B37] rounded-xl p-3 text-center">
                  <input
                    type="file"
                    id="consult-file"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label htmlFor="consult-file" className="cursor-pointer text-xs font-bold text-[#F26A36] flex items-center justify-center gap-1.5">
                    <Upload size={14} />
                    Attach Sketch / Land Title
                  </label>
                </div>
                {isUploading && <p className="text-[10px] text-[#F26A36] mt-1">Uploading...</p>}
                {attachedFiles.length > 0 && (
                  <p className="text-[10px] text-emerald-500 font-bold mt-1">
                    {attachedFiles.map(f => f.fileName).join(', ')}
                  </p>
                )}
              </div>

              {/* Anti-Robot Equation (2x+8x-8=12) & KRR Group Terms */}
              <AntiRobotEquationTerms
                onValidityChange={(valid) => setIsVerified(valid)}
                idPrefix="consult-form"
              />

              <div className="pt-4 border-t border-slate-100 dark:border-[#262B37]">
                <button
                  type="submit"
                  disabled={isSubmitting || !isVerified}
                  className="w-full py-3.5 bg-[#F26A36] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-[#F26A36]/30"
                >
                  <Send size={15} />
                  {isSubmitting ? 'Confirming...' : 'Book Technical Consultation'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
