import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { CheckCircle2, GraduationCap, ArrowLeft, FileText, Send, Search } from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { schoolService } from '../services/schoolService';
import { SchoolCourse, SchoolAdmission } from '../types/school';

export const AdmissionsPage: React.FC = () => {
  const { brand } = useBrand();
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState<SchoolCourse[]>([]);
  const [form, setForm] = useState({
    applicantName: '',
    email: '',
    phone: '',
    guardianName: '',
    guardianPhone: '',
    programId: searchParams.get('program') || 'CRS-CIV-101',
    previousEducation: '',
    statement: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<SchoolAdmission | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    schoolService
      .getPublicOverview()
      .then((data) => {
        if (data.courses?.length > 0) setCourses(data.courses);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const created = await schoolService.submitAdmission(form);
      setSubmittedApp(created);
    } catch (err: any) {
      setError(err?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0F12] text-white pt-28 pb-20">
      <Helmet>
        <title>Online Admissions & Enrollment - {brand.companyName}</title>
        <meta
          name="description"
          content="Submit your online academic admission application for civil engineering, BIM CAD, quantity surveying, and HSE programs."
        />
      </Helmet>

      <div className="max-w-4xl mx-auto px-6 space-y-8">
        <Link
          to="/school"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase text-[#F26A36] hover:underline"
        >
          <ArrowLeft size={14} /> Back to School Portal
        </Link>

        <div className="bg-[#161920] p-8 rounded-3xl border border-[#262B37] space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F26A36]/10 border border-[#F26A36]/30 text-[#F26A36] text-xs font-mono font-bold uppercase">
            <GraduationCap size={14} /> 2026 Academic Admissions Desk
          </div>
          <h1 className="text-3xl font-black uppercase">Student Admission Application</h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            Complete all fields below to register for enrollment. Once approved by the Admissions Registrar inside the Executive Suite, your Student ID and Tuition Ledger are automatically activated.
          </p>
        </div>

        {submittedApp ? (
          <div className="bg-[#161920] p-8 rounded-3xl border border-emerald-500/40 space-y-4 text-center">
            <CheckCircle2 size={44} className="mx-auto text-emerald-400" />
            <h2 className="text-2xl font-black uppercase text-white">Application Received</h2>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              Keep your official Admission Reference ID below to track approval status in the Student & Parent Portal.
            </p>
            <div className="inline-block px-6 py-3 rounded-xl bg-[#0D0F12] border border-[#262B37] font-mono text-lg font-black text-[#F26A36] select-all">
              {submittedApp.id}
            </div>
            <div className="pt-4 flex justify-center gap-3">
              <Link
                to="/school#student-portal"
                className="px-6 py-3 bg-[#F26A36] text-white text-xs font-black uppercase rounded-xl inline-flex items-center gap-2"
              >
                <Search size={14} /> Track Status
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSubmittedApp(null);
                  setForm({ ...form, applicantName: '', email: '', phone: '', statement: '' });
                }}
                className="px-6 py-3 bg-[#0D0F12] border border-[#262B37] text-white text-xs font-bold uppercase rounded-xl"
              >
                Submit Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-[#161920] p-8 rounded-3xl border border-[#262B37] space-y-5 text-xs">
            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 font-bold">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-400 font-bold uppercase block mb-1">Applicant Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.applicantName}
                  onChange={(e) => setForm({ ...form, applicantName: e.target.value })}
                  placeholder="e.g. Nadine Tchoupo"
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>
              <div>
                <label className="text-slate-400 font-bold uppercase block mb-1">Applicant Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="nadine@example.com"
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>
              <div>
                <label className="text-slate-400 font-bold uppercase block mb-1">Phone / WhatsApp *</label>
                <input
                  type="text"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+237 6XX XXX XXX"
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>
              <div>
                <label className="text-slate-400 font-bold uppercase block mb-1">Target Academic Program *</label>
                <select
                  value={form.programId}
                  onChange={(e) => setForm({ ...form, programId: e.target.value })}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#F26A36]"
                >
                  {courses.length > 0 ? (
                    courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} — {c.title}
                      </option>
                    ))
                  ) : (
                    <>
                      <option value="CRS-CIV-101">CIV-101 — Structural Civil Engineering</option>
                      <option value="CRS-CAD-202">BIM-202 — BIM Architectural Drafting</option>
                      <option value="CRS-QNT-301">QNT-301 — Quantity Surveying & FIDIC</option>
                      <option value="CRS-HSE-105">HSE-105 — Site Safety & Geotech</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="text-slate-400 font-bold uppercase block mb-1">Parent / Guardian Name</label>
                <input
                  type="text"
                  value={form.guardianName}
                  onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                  placeholder="Optional for adult learners"
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>
              <div>
                <label className="text-slate-400 font-bold uppercase block mb-1">Parent / Guardian Phone</label>
                <input
                  type="text"
                  value={form.guardianPhone}
                  onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                  placeholder="+237 6XX XXX XXX"
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#F26A36]"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">Previous School / Highest Certificate</label>
              <input
                type="text"
                value={form.previousEducation}
                onChange={(e) => setForm({ ...form, previousEducation: e.target.value })}
                placeholder="e.g. GCE A-Level / Baccalauréat C / HND Civil Engineering"
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold uppercase block mb-1">Statement of Purpose / Notes</label>
              <textarea
                rows={4}
                value={form.statement}
                onChange={(e) => setForm({ ...form, statement: e.target.value })}
                placeholder="Tell us about your academic or engineering goals..."
                className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#F26A36]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white font-black uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2 shadow-lg shadow-[#F26A36]/20"
            >
              <Send size={15} />
              <span>{submitting ? 'Submitting Application...' : 'Submit Admission Application'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
