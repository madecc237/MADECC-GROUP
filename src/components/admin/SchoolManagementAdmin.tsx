import React, { useEffect, useState } from 'react';
import {
  GraduationCap,
  Users,
  BookOpen,
  Calendar,
  Award,
  CreditCard,
  UserPlus,
  CheckCircle2,
  XCircle,
  Clock,
  Plus,
  Trash2,
  ClipboardCheck
} from 'lucide-react';
import { schoolService, ExecutiveSchoolOverview } from '../../services/schoolService';
import { useCurrency } from '../../context/CurrencyContext';

type SchoolTab =
  | 'overview'
  | 'admissions'
  | 'students'
  | 'courses'
  | 'attendance'
  | 'grades'
  | 'fees'
  | 'timetable';

export const SchoolManagementAdmin: React.FC<{ sessionKey?: string }> = ({ sessionKey = '' }) => {
  const { formatCurrency } = useCurrency();
  const [activeTab, setActiveTab] = useState<SchoolTab>('overview');
  const [data, setData] = useState<ExecutiveSchoolOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Quick creation forms
  const [studentForm, setStudentForm] = useState({ fullName: '', email: '', phone: '', programId: 'CRS-CIV-101', level: 'Year 1' });
  const [courseForm, setCourseForm] = useState({ code: '', title: '', department: 'Civil & Structural Engineering', instructor: '', tuitionXaf: '350000', scheduleSummary: '' });
  const [attendanceForm, setAttendanceForm] = useState({ studentId: 'STU-2026-001', courseId: 'CRS-CIV-101', date: new Date().toISOString().split('T')[0], status: 'Present' as const, notes: '' });
  const [gradeForm, setGradeForm] = useState({ studentId: 'STU-2026-001', courseId: 'CRS-CIV-101', term: 'Term 1 2026', score: '85', remarks: '' });
  const [feeForm, setFeeForm] = useState({ studentId: 'STU-2026-001', description: 'Semester Tuition Fee', amountDueXaf: '350000', amountPaidXaf: '0' });
  const [ttForm, setTtForm] = useState({ day: 'Monday', timeSlot: '14:00 - 16:30', courseId: 'CRS-CIV-101', room: 'Main Hall A', instructor: '' });

  const loadOverview = async () => {
    setLoading(true);
    try {
      const overview = await schoolService.getExecutiveOverview(sessionKey);
      setData(overview);
    } catch (e: any) {
      setStatusMsg(e?.message || 'Unable to load school registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [sessionKey]);

  const notify = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleReviewAdmission = async (id: string, status: 'Approved' | 'Rejected' | 'Waitlisted') => {
    const res = await schoolService.reviewAdmission(sessionKey, id, status);
    await loadOverview();
    notify(
      status === 'Approved' && res.enrolledStudent
        ? `Admission approved! Enrolled Student ${res.enrolledStudent.id} + Tuition Invoice generated.`
        : `Admission ${id} marked ${status}.`
    );
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentForm.fullName) return;
    await schoolService.createStudent(sessionKey, studentForm);
    setStudentForm({ fullName: '', email: '', phone: '', programId: 'CRS-CIV-101', level: 'Year 1' });
    await loadOverview();
    notify('Student enrolled in live registry.');
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.code || !courseForm.title) return;
    await schoolService.createCourse(sessionKey, {
      ...courseForm,
      tuitionXaf: Number(courseForm.tuitionXaf) || 350000,
    });
    setCourseForm({ code: '', title: '', department: 'Civil & Structural Engineering', instructor: '', tuitionXaf: '350000', scheduleSummary: '' });
    await loadOverview();
    notify('Course added to Academic Catalog.');
  };

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    await schoolService.markAttendance(sessionKey, attendanceForm);
    await loadOverview();
    notify('Attendance session logged.');
  };

  const handleRecordGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    await schoolService.recordGrade(sessionKey, {
      ...gradeForm,
      score: Number(gradeForm.score) || 0,
    });
    await loadOverview();
    notify('Grade recorded in student transcript.');
  };

  const handleCreateFee = async (e: React.FormEvent) => {
    e.preventDefault();
    await schoolService.createFeeInvoice(sessionKey, {
      ...feeForm,
      amountDueXaf: Number(feeForm.amountDueXaf) || 0,
      amountPaidXaf: Number(feeForm.amountPaidXaf) || 0,
    });
    await loadOverview();
    notify('Tuition invoice created.');
  };

  const handlePayFee = async (feeId: string, remaining: number) => {
    const amount = prompt(`Enter payment received (XAF). Remaining: ${remaining}`, String(remaining));
    if (!amount) return;
    await schoolService.recordFeePayment(sessionKey, feeId, Number(amount), 'MTN_MOMO');
    await loadOverview();
    notify('Tuition payment recorded.');
  };

  const handleCreateTimetable = async (e: React.FormEvent) => {
    e.preventDefault();
    await schoolService.createTimetableSlot(sessionKey, ttForm);
    await loadOverview();
    notify('Timetable slot scheduled.');
  };

  const tabs: { id: SchoolTab; label: string; icon: any }[] = [
    { id: 'overview', label: 'Overview', icon: GraduationCap },
    { id: 'admissions', label: 'Admissions', icon: UserPlus },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'attendance', label: 'Attendance', icon: ClipboardCheck },
    { id: 'grades', label: 'Gradebook', icon: Award },
    { id: 'fees', label: 'Tuition & Fees', icon: CreditCard },
    { id: 'timetable', label: 'Timetable', icon: Calendar },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F26A36]">
            <GraduationCap size={14} />
            <span>Complete Academic & Campus Operations</span>
          </div>
          <h2 className="text-xl font-black uppercase text-white mt-1">School Management System</h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage admissions, enrolled students, courses, attendance, gradebooks, tuition invoices, and weekly timetables.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-[#0D0F12] p-1.5 rounded-xl border border-[#262B37]">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                activeTab === tab.id ? 'bg-[#F26A36] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <tab.icon size={13} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
          {statusMsg}
        </div>
      )}

      {loading && !data ? (
        <div className="p-10 text-center text-xs font-mono text-slate-400">Loading academic data...</div>
      ) : null}

      {data && activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 bg-[#161920] rounded-2xl border border-[#262B37]">
              <span className="text-xs text-slate-400 uppercase font-bold">Enrolled Students</span>
              <div className="text-2xl font-black text-white mt-1">{data.stats.totalStudents}</div>
            </div>
            <div className="p-5 bg-[#161920] rounded-2xl border border-[#262B37]">
              <span className="text-xs text-slate-400 uppercase font-bold">Active Programs</span>
              <div className="text-2xl font-black text-white mt-1">{data.stats.totalCourses}</div>
            </div>
            <div className="p-5 bg-[#161920] rounded-2xl border border-[#262B37]">
              <span className="text-xs text-slate-400 uppercase font-bold">Pending Admissions</span>
              <div className="text-2xl font-black text-amber-400 mt-1">{data.stats.pendingAdmissions}</div>
            </div>
            <div className="p-5 bg-[#161920] rounded-2xl border border-[#262B37]">
              <span className="text-xs text-slate-400 uppercase font-bold">Tuition Collected</span>
              <div className="text-2xl font-black text-emerald-400 mt-1">
                {formatCurrency(data.stats.totalFeesCollectedXaf, 'XAF')} ({data.stats.collectionRate}%)
              </div>
            </div>
          </div>
        </div>
      )}

      {data && activeTab === 'admissions' && (
        <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
          <h3 className="text-sm font-black uppercase text-white">Online Admission Applications</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#262B37] text-slate-400 font-mono uppercase">
                  <th className="pb-3">Ref</th>
                  <th className="pb-3">Applicant</th>
                  <th className="pb-3">Program</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262B37]/60 text-slate-300">
                {data.admissions.map((adm) => (
                  <tr key={adm.id}>
                    <td className="py-3 font-mono text-[#F26A36] font-bold">{adm.id}</td>
                    <td className="py-3">
                      <div className="font-bold text-white">{adm.applicantName}</div>
                      <div className="text-[11px] text-slate-400">{adm.email} • {adm.phone}</div>
                    </td>
                    <td className="py-3">{adm.programTitle}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded bg-[#0D0F12] border border-[#262B37] text-[10px] font-bold uppercase">
                        {adm.status}
                      </span>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      {adm.status !== 'Approved' && (
                        <button
                          onClick={() => handleReviewAdmission(adm.id, 'Approved')}
                          className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 size={12} /> Approve & Enroll
                        </button>
                      )}
                      {adm.status === 'Pending Review' && (
                        <button
                          onClick={() => handleReviewAdmission(adm.id, 'Rejected')}
                          className="px-3 py-1 bg-rose-600/20 text-rose-400 rounded-lg text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <XCircle size={12} /> Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data && activeTab === 'students' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateStudent} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-3 text-xs">
            <h3 className="text-sm font-black uppercase text-white">Enroll Student</h3>
            <input required placeholder="Full Name" value={studentForm.fullName} onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <input placeholder="Email" value={studentForm.email} onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <input placeholder="Phone" value={studentForm.phone} onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <select value={studentForm.programId} onChange={(e) => setStudentForm({ ...studentForm, programId: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white">
              {data.courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
            </select>
            <button type="submit" className="w-full py-2.5 bg-[#F26A36] text-white font-bold uppercase rounded-xl flex items-center justify-center gap-1">
              <Plus size={14} /> Enroll Student
            </button>
          </form>

          <div className="lg:col-span-2 bg-[#161920] p-6 rounded-2xl border border-[#262B37] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#262B37] text-slate-400 font-mono uppercase">
                  <th className="pb-3">Student ID</th>
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Program</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#262B37]/60 text-slate-300">
                {data.students.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 font-mono text-[#F26A36] font-bold">{s.id}</td>
                    <td className="py-3 font-bold text-white">{s.fullName}<div className="text-[10px] text-slate-400 font-normal">{s.email}</div></td>
                    <td className="py-3">{s.programTitle}</td>
                    <td className="py-3"><span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase">{s.enrollmentStatus}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data && activeTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateCourse} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-3 text-xs">
            <h3 className="text-sm font-black uppercase text-white">Add Academic Course</h3>
            <input required placeholder="Code (e.g. CIV-204)" value={courseForm.code} onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <input required placeholder="Course Title" value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <input placeholder="Instructor" value={courseForm.instructor} onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <input type="number" placeholder="Tuition (XAF)" value={courseForm.tuitionXaf} onChange={(e) => setCourseForm({ ...courseForm, tuitionXaf: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <input placeholder="Schedule (e.g. Mon/Wed 09:00)" value={courseForm.scheduleSummary} onChange={(e) => setCourseForm({ ...courseForm, scheduleSummary: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="w-full py-2.5 bg-[#F26A36] text-white font-bold uppercase rounded-xl">Save Course</button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.courses.map((c) => (
              <div key={c.id} className="bg-[#161920] p-5 rounded-2xl border border-[#262B37] space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-[#F26A36] font-bold">{c.code}</span>
                  <button onClick={async () => { await schoolService.deleteCourse(sessionKey, c.id); loadOverview(); }} className="text-rose-400"><Trash2 size={14} /></button>
                </div>
                <h4 className="font-black text-white text-sm">{c.title}</h4>
                <p className="text-slate-400">{c.instructor} • {formatCurrency(c.tuitionXaf, 'XAF')}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {data && activeTab === 'attendance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleMarkAttendance} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-3 text-xs">
            <h3 className="text-sm font-black uppercase text-white">Record Attendance</h3>
            <select value={attendanceForm.studentId} onChange={(e) => setAttendanceForm({ ...attendanceForm, studentId: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white">
              {data.students.map((s) => <option key={s.id} value={s.id}>{s.fullName} ({s.id})</option>)}
            </select>
            <input type="date" value={attendanceForm.date} onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <select value={attendanceForm.status} onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value as any })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white">
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Absent">Absent</option>
              <option value="Excused">Excused</option>
            </select>
            <input placeholder="Session Note" value={attendanceForm.notes} onChange={(e) => setAttendanceForm({ ...attendanceForm, notes: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="w-full py-2.5 bg-[#F26A36] text-white font-bold uppercase rounded-xl">Log Attendance</button>
          </form>

          <div className="lg:col-span-2 bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-2 text-xs">
            {data.attendance.map((a) => (
              <div key={a.id} className="p-3 bg-[#0D0F12] rounded-xl flex justify-between items-center">
                <div>
                  <span className="font-bold text-white">{a.studentName}</span>
                  <span className="block text-slate-400">{a.date} • {a.notes || a.courseId}</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold uppercase">{a.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data && activeTab === 'grades' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleRecordGrade} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-3 text-xs">
            <h3 className="text-sm font-black uppercase text-white">Post Student Grade</h3>
            <select value={gradeForm.studentId} onChange={(e) => setGradeForm({ ...gradeForm, studentId: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white">
              {data.students.map((s) => <option key={s.id} value={s.id}>{s.fullName}</option>)}
            </select>
            <select value={gradeForm.courseId} onChange={(e) => setGradeForm({ ...gradeForm, courseId: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white">
              {data.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
            <input type="number" min="0" max="100" value={gradeForm.score} onChange={(e) => setGradeForm({ ...gradeForm, score: e.target.value })} placeholder="Score (0-100)" className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <input value={gradeForm.remarks} onChange={(e) => setGradeForm({ ...gradeForm, remarks: e.target.value })} placeholder="Faculty Remarks" className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="w-full py-2.5 bg-[#F26A36] text-white font-bold uppercase rounded-xl">Save Grade</button>
          </form>

          <div className="lg:col-span-2 bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-2 text-xs">
            {data.grades.map((g) => (
              <div key={g.id} className="p-3 bg-[#0D0F12] rounded-xl flex justify-between items-center">
                <div>
                  <span className="font-bold text-white">{g.studentName}</span> — <span className="text-[#F26A36]">{g.courseTitle}</span>
                  <span className="block text-slate-400">{g.term} • {g.remarks}</span>
                </div>
                <div className="text-right font-mono">
                  <span className="text-base font-black text-emerald-400">{g.gradeLetter}</span>
                  <span className="block text-slate-400">{g.score}/100</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {data && activeTab === 'fees' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateFee} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-3 text-xs">
            <h3 className="text-sm font-black uppercase text-white">Issue Tuition Invoice</h3>
            <select value={feeForm.studentId} onChange={(e) => setFeeForm({ ...feeForm, studentId: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white">
              {data.students.map((s) => <option key={s.id} value={s.id}>{s.fullName}</option>)}
            </select>
            <input value={feeForm.description} onChange={(e) => setFeeForm({ ...feeForm, description: e.target.value })} placeholder="Fee Description" className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <input type="number" value={feeForm.amountDueXaf} onChange={(e) => setFeeForm({ ...feeForm, amountDueXaf: e.target.value })} placeholder="Amount Due (XAF)" className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="w-full py-2.5 bg-[#F26A36] text-white font-bold uppercase rounded-xl">Issue Invoice</button>
          </form>

          <div className="lg:col-span-2 bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-2 text-xs">
            {data.fees.map((f) => {
              const remaining = Math.max(0, f.amountDueXaf - f.amountPaidXaf);
              return (
                <div key={f.id} className="p-3.5 bg-[#0D0F12] rounded-xl flex justify-between items-center">
                  <div>
                    <span className="font-bold text-white">{f.studentName}</span> — <span className="text-slate-400">{f.description}</span>
                    <span className="block font-mono text-[11px] text-slate-400">
                      Due: {formatCurrency(f.amountDueXaf, 'XAF')} | Paid: {formatCurrency(f.amountPaidXaf, 'XAF')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#161920] border border-[#262B37] font-bold uppercase text-[#F26A36]">{f.status}</span>
                    {remaining > 0 && (
                      <button onClick={() => handlePayFee(f.id, remaining)} className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-bold">
                        Record Payment
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {data && activeTab === 'timetable' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateTimetable} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-3 text-xs">
            <h3 className="text-sm font-black uppercase text-white">Add Schedule Slot</h3>
            <select value={ttForm.day} onChange={(e) => setTtForm({ ...ttForm, day: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <input value={ttForm.timeSlot} onChange={(e) => setTtForm({ ...ttForm, timeSlot: e.target.value })} placeholder="e.g. 08:00 - 11:00" className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <select value={ttForm.courseId} onChange={(e) => setTtForm({ ...ttForm, courseId: e.target.value })} className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white">
              {data.courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
            </select>
            <input value={ttForm.room} onChange={(e) => setTtForm({ ...ttForm, room: e.target.value })} placeholder="Room / Lab" className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white" />
            <button type="submit" className="w-full py-2.5 bg-[#F26A36] text-white font-bold uppercase rounded-xl">Add Slot</button>
          </form>

          <div className="lg:col-span-2 bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-2 text-xs">
            {data.timetable.map((t) => (
              <div key={t.id} className="p-3 bg-[#0D0F12] rounded-xl flex justify-between items-center">
                <div>
                  <span className="font-bold text-[#F26A36]">{t.day} ({t.timeSlot})</span> — <span className="font-bold text-white">{t.courseTitle}</span>
                  <span className="block text-slate-400">{t.room} • {t.instructor}</span>
                </div>
                <button onClick={async () => { await schoolService.deleteTimetableSlot(sessionKey, t.id); loadOverview(); }} className="text-rose-400">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
