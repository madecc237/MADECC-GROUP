import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  GraduationCap,
  BookOpen,
  Calendar,
  Search,
  Award,
  Users,
  CheckCircle2,
  Clock,
  CreditCard,
  ArrowRight,
  Bell,
  Building2,
  UserCheck
} from 'lucide-react';
import { useBrand } from '../context/BrandContext';
import { useCurrency } from '../context/CurrencyContext';
import { schoolService, PublicSchoolOverview } from '../services/schoolService';

export const SchoolPortalPage: React.FC = () => {
  const { brand } = useBrand();
  const { formatCurrency } = useCurrency();
  const [overview, setOverview] = useState<PublicSchoolOverview | null>(null);
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [lookupRef, setLookupRef] = useState('STU-2026-001');
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    schoolService
      .getPublicOverview()
      .then(setOverview)
      .catch(() => {
        // Fallback kept silent if offline
      });
  }, []);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupRef.trim()) return;
    setIsSearching(true);
    setLookupError(null);
    setLookupResult(null);
    try {
      const data = await schoolService.lookupStudentOrAdmission(lookupRef);
      setLookupResult(data);
    } catch (err: any) {
      setLookupError(err?.message || 'No matching record found.');
    } finally {
      setIsSearching(false);
    }
  };

  const courses = overview?.courses || [];
  const departments = ['All', ...Array.from(new Set(courses.map((c) => c.department)))];
  const filteredCourses =
    selectedDept === 'All' ? courses : courses.filter((c) => c.department === selectedDept);

  return (
    <div className="min-h-screen bg-[#0D0F12] text-white pt-28 pb-20">
      <Helmet>
        <title>School & Engineering Academy Portal - {brand.companyName}</title>
        <meta
          name="description"
          content="Academic programs, course catalog, weekly timetable, online admissions, and live student & parent portal."
        />
      </Helmet>

      <div className="max-w-7xl mx-auto px-6 space-y-12">
        {/* Hero Header */}
        <section className="bg-[#161920] rounded-3xl border border-[#262B37] p-8 sm:p-12 flex flex-col lg:flex-row justify-between gap-8 items-start lg:items-center">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F26A36]/10 border border-[#F26A36]/30 text-[#F26A36] text-xs font-mono uppercase font-bold">
              <GraduationCap size={14} />
              <span>KRR Polytechnic & School Management Portal</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-none">
              Academic Excellence & Engineering Training
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              Browse certified diploma and executive engineering tracks, inspect weekly class schedules, submit online admissions applications, and track student attendance, grades, and tuition balances.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/admissions"
                className="px-6 py-3.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-black uppercase tracking-wider rounded-xl inline-flex items-center gap-2 shadow-lg shadow-[#F26A36]/20"
              >
                <span>Apply Online (Admissions)</span>
                <ArrowRight size={15} />
              </Link>
              <a
                href="#student-portal"
                className="px-6 py-3.5 bg-[#0D0F12] hover:bg-[#262B37] border border-[#262B37] text-white text-xs font-bold uppercase tracking-wider rounded-xl inline-flex items-center gap-2"
              >
                <Search size={15} />
                <span>Student & Parent Lookup</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full lg:w-auto shrink-0">
            <div className="p-5 bg-[#0D0F12] rounded-2xl border border-[#262B37]">
              <Users size={18} className="text-[#F26A36] mb-2" />
              <div className="text-2xl font-black">{overview?.stats.activeStudents ?? 3}</div>
              <div className="text-[11px] uppercase font-bold text-slate-400">Active Enrolled</div>
            </div>
            <div className="p-5 bg-[#0D0F12] rounded-2xl border border-[#262B37]">
              <BookOpen size={18} className="text-emerald-400 mb-2" />
              <div className="text-2xl font-black">{overview?.stats.activeCourses ?? 4}</div>
              <div className="text-[11px] uppercase font-bold text-slate-400">Programs Open</div>
            </div>
            <div className="p-5 bg-[#0D0F12] rounded-2xl border border-[#262B37]">
              <Award size={18} className="text-sky-400 mb-2" />
              <div className="text-2xl font-black">{overview?.stats.facultyCount ?? 12}</div>
              <div className="text-[11px] uppercase font-bold text-slate-400">Senior Faculty</div>
            </div>
            <div className="p-5 bg-[#0D0F12] rounded-2xl border border-[#262B37]">
              <CheckCircle2 size={18} className="text-amber-400 mb-2" />
              <div className="text-2xl font-black">{overview?.stats.graduationPlacementRate ?? '96.4%'}</div>
              <div className="text-[11px] uppercase font-bold text-slate-400">Site Placement</div>
            </div>
          </div>
        </section>

        {/* Announcements */}
        {overview?.announcements && overview.announcements.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {overview.announcements.map((ann) => (
              <div key={ann.id} className="p-5 bg-[#161920] rounded-2xl border border-[#262B37] flex gap-4 items-start">
                <div className="p-2.5 rounded-xl bg-[#F26A36]/10 text-[#F26A36] shrink-0">
                  <Bell size={18} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-slate-400">
                    <span className="text-[#F26A36] font-bold">{ann.category}</span>
                    <span>•</span>
                    <span>{ann.date}</span>
                  </div>
                  <h3 className="text-sm font-black uppercase text-white">{ann.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{ann.body}</p>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Academic Programs & Courses */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-mono uppercase text-[#F26A36] font-bold">Curriculum & Departments</span>
              <h2 className="text-2xl font-black uppercase text-white">Courses & Technical Programs</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {departments.map((dept) => (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    selectedDept === dept
                      ? 'bg-[#F26A36] text-white'
                      : 'bg-[#161920] text-slate-400 border border-[#262B37] hover:text-white'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCourses.map((course) => (
              <div
                key={course.id}
                className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] hover:border-[#F26A36]/60 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded bg-[#0D0F12] border border-[#262B37] text-[#F26A36] font-bold">
                      {course.code} • {course.department}
                    </span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">
                      {formatCurrency(course.tuitionXaf, 'XAF')}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-white">{course.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{course.description}</p>
                </div>

                <div className="pt-4 border-t border-[#262B37] grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Lead Instructor</span>
                    <span className="font-bold">{course.instructor}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase">Schedule</span>
                    <span className="font-mono text-[11px]">{course.scheduleSummary}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] font-mono text-slate-400">
                    {course.enrolledCount}/{course.capacity} Enrolled • {course.credits} Credits
                  </span>
                  <Link
                    to={`/admissions?program=${encodeURIComponent(course.id)}`}
                    className="px-4 py-2 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase rounded-xl inline-flex items-center gap-1.5"
                  >
                    <span>Enroll</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Weekly Class Timetable */}
        <section className="bg-[#161920] p-6 sm:p-8 rounded-3xl border border-[#262B37] space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-mono uppercase text-[#F26A36] font-bold">Campus Schedule</span>
              <h2 className="text-xl sm:text-2xl font-black uppercase text-white flex items-center gap-2">
                <Calendar size={20} className="text-[#F26A36]" />
                Weekly Academic Timetable
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#262B37] text-slate-400 font-mono uppercase">
                  <th className="pb-3">Day</th>
                  <th className="pb-3">Time</th>
                  <th className="pb-3">Module / Course</th>
                  <th className="pb-3">Room / Laboratory</th>
                  <th className="pb-3">Instructor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262B37]/60 text-slate-300">
                {(overview?.timetable || []).map((slot) => (
                  <tr key={slot.id} className="hover:bg-[#0D0F12]/50">
                    <td className="py-3 font-bold text-[#F26A36]">{slot.day}</td>
                    <td className="py-3 font-mono">{slot.timeSlot}</td>
                    <td className="py-3 font-bold text-white">{slot.courseTitle}</td>
                    <td className="py-3">{slot.room}</td>
                    <td className="py-3 text-slate-400">{slot.instructor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Student & Parent Self-Service Portal Lookup */}
        <section id="student-portal" className="bg-[#161920] p-6 sm:p-10 rounded-3xl border border-[#262B37] space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono uppercase text-[#F26A36] font-bold">Student & Parent Portal</span>
            <h2 className="text-2xl font-black uppercase text-white flex items-center gap-2">
              <UserCheck size={22} className="text-[#F26A36]" />
              Check Attendance, Report Card & Tuition Status
            </h2>
            <p className="text-xs text-slate-400">
              Enter your Student ID (e.g. <span className="font-mono text-white">STU-2026-001</span>, <span className="font-mono text-white">STU-2026-002</span>) or Admission Reference (<span className="font-mono text-white">ADM-2026-1001</span>).
            </p>
          </div>

          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3 max-w-xl">
            <input
              type="text"
              value={lookupRef}
              onChange={(e) => setLookupRef(e.target.value)}
              placeholder="Enter Student ID or Admission Ref..."
              className="flex-1 bg-[#0D0F12] border border-[#262B37] rounded-xl px-4 py-3 text-xs font-mono text-white focus:outline-none focus:border-[#F26A36]"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="px-6 py-3 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-black uppercase tracking-wider rounded-xl inline-flex items-center justify-center gap-2"
            >
              <Search size={15} />
              <span>{isSearching ? 'Searching...' : 'View Academic Record'}</span>
            </button>
          </form>

          {lookupError && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
              {lookupError}
            </div>
          )}

          {lookupResult?.type === 'admission' && (
            <div className="p-6 bg-[#0D0F12] rounded-2xl border border-[#262B37] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[#F26A36] font-bold">{lookupResult.admission.id}</span>
                <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 font-bold uppercase">
                  {lookupResult.admission.status}
                </span>
              </div>
              <p className="text-base font-black text-white">{lookupResult.admission.applicantName}</p>
              <p className="text-slate-400">Program: {lookupResult.admission.programTitle}</p>
            </div>
          )}

          {lookupResult?.type === 'student' && (
            <div className="space-y-6 pt-2">
              <div className="p-6 bg-[#0D0F12] rounded-2xl border border-[#262B37] grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 uppercase block">Student Name</span>
                  <span className="text-base font-black text-white">{lookupResult.student.fullName}</span>
                  <span className="block font-mono text-[#F26A36] mt-0.5">{lookupResult.student.studentCode}</span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase block">Enrolled Program</span>
                  <span className="font-bold text-white">{lookupResult.student.programTitle}</span>
                  <span className="block text-slate-400 mt-0.5">{lookupResult.student.level} • Cohort {lookupResult.student.cohort}</span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase block">Attendance Rate</span>
                  <span className="text-xl font-black text-emerald-400">{lookupResult.attendanceSummary.attendanceRate}%</span>
                  <span className="block text-slate-400">{lookupResult.attendanceSummary.presentCount}/{lookupResult.attendanceSummary.totalSessions} Sessions Present</span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase block">Tuition Balance</span>
                  <span className="text-xl font-black text-amber-400">
                    {formatCurrency(lookupResult.feesSummary.balanceXaf, 'XAF')}
                  </span>
                  <span className="block text-slate-400">
                    Paid: {formatCurrency(lookupResult.feesSummary.totalPaidXaf, 'XAF')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 bg-[#0D0F12] rounded-2xl border border-[#262B37] space-y-3">
                  <h3 className="text-xs font-black uppercase text-white flex items-center gap-2">
                    <Award size={15} className="text-[#F26A36]" /> Academic Grades
                  </h3>
                  {lookupResult.grades.length === 0 ? (
                    <p className="text-xs text-slate-500">No grades posted yet.</p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {lookupResult.grades.map((g: any) => (
                        <div key={g.id} className="p-3 bg-[#161920] rounded-xl flex justify-between items-center">
                          <div>
                            <p className="font-bold text-white">{g.courseTitle}</p>
                            <p className="text-[11px] text-slate-400">{g.term} • {g.remarks}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-black text-emerald-400">{g.gradeLetter}</span>
                            <span className="block text-[10px] font-mono text-slate-400">{g.score}/100</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-5 bg-[#0D0F12] rounded-2xl border border-[#262B37] space-y-3">
                  <h3 className="text-xs font-black uppercase text-white flex items-center gap-2">
                    <CreditCard size={15} className="text-[#F26A36]" /> Tuition Invoices
                  </h3>
                  {lookupResult.feesSummary.invoices.length === 0 ? (
                    <p className="text-xs text-slate-500">No invoices billed yet.</p>
                  ) : (
                    <div className="space-y-2 text-xs">
                      {lookupResult.feesSummary.invoices.map((inv: any) => (
                        <div key={inv.id} className="p-3 bg-[#161920] rounded-xl flex justify-between items-center">
                          <div>
                            <p className="font-bold text-white">{inv.description}</p>
                            <p className="text-[11px] text-slate-400">Due: {inv.dueDate}</p>
                          </div>
                          <div className="text-right">
                            <span className="font-mono font-bold text-white">{formatCurrency(inv.amountDueXaf, 'XAF')}</span>
                            <span className="block text-[10px] font-bold uppercase text-[#F26A36]">{inv.status}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
