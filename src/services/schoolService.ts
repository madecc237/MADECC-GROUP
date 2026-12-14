import { apiFetch } from "../lib/apiClient";
import {
  SchoolAdmission,
  SchoolAnnouncement,
  SchoolAttendanceRecord,
  SchoolCourse,
  SchoolFeeInvoice,
  SchoolGradeRecord,
  SchoolStudent,
  SchoolTimetableSlot,
} from "../types/school";

export interface PublicSchoolOverview {
  stats: {
    activeStudents: number;
    activeCourses: number;
    facultyCount: number;
    graduationPlacementRate: string;
  };
  courses: SchoolCourse[];
  timetable: SchoolTimetableSlot[];
  announcements: SchoolAnnouncement[];
}

export interface ExecutiveSchoolOverview {
  stats: {
    totalStudents: number;
    totalCourses: number;
    pendingAdmissions: number;
    totalFeesDueXaf: number;
    totalFeesCollectedXaf: number;
    collectionRate: number;
  };
  courses: SchoolCourse[];
  students: SchoolStudent[];
  admissions: SchoolAdmission[];
  attendance: SchoolAttendanceRecord[];
  grades: SchoolGradeRecord[];
  fees: SchoolFeeInvoice[];
  timetable: SchoolTimetableSlot[];
  announcements: SchoolAnnouncement[];
}

export const schoolService = {
  async getPublicOverview(): Promise<PublicSchoolOverview> {
    const res = await apiFetch("/api/school/public-overview");
    if (!res.ok) throw new Error("Failed to load academic portal data.");
    return res.json();
  },

  async submitAdmission(payload: {
    applicantName: string;
    email: string;
    phone: string;
    guardianName: string;
    guardianPhone: string;
    programId: string;
    previousEducation: string;
    statement: string;
  }): Promise<SchoolAdmission> {
    const res = await apiFetch("/api/school/admissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to submit admission.");
    return data;
  },

  async lookupStudentOrAdmission(ref: string): Promise<any> {
    const res = await apiFetch(`/api/school/lookup?ref=${encodeURIComponent(ref.trim())}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Record not found.");
    return data;
  },

  async getExecutiveOverview(sessionKey: string): Promise<ExecutiveSchoolOverview> {
    const res = await apiFetch("/api/school/overview", {
      headers: { "x-command-key": sessionKey },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load school registry.");
    return data;
  },

  async createCourse(sessionKey: string, payload: Partial<SchoolCourse>): Promise<SchoolCourse> {
    const res = await apiFetch("/api/school/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-command-key": sessionKey },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to save course.");
    return data;
  },

  async deleteCourse(sessionKey: string, id: string): Promise<void> {
    await apiFetch(`/api/school/courses/${id}`, {
      method: "DELETE",
      headers: { "x-command-key": sessionKey },
    });
  },

  async createStudent(sessionKey: string, payload: Partial<SchoolStudent>): Promise<SchoolStudent> {
    const res = await apiFetch("/api/school/students", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-command-key": sessionKey },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to enroll student.");
    return data;
  },

  async reviewAdmission(sessionKey: string, id: string, status: "Approved" | "Rejected" | "Waitlisted"): Promise<any> {
    const res = await apiFetch(`/api/school/admissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-command-key": sessionKey },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to update admission.");
    return data;
  },

  async markAttendance(sessionKey: string, payload: Partial<SchoolAttendanceRecord>): Promise<SchoolAttendanceRecord> {
    const res = await apiFetch("/api/school/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-command-key": sessionKey },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to record attendance.");
    return data;
  },

  async recordGrade(sessionKey: string, payload: Partial<SchoolGradeRecord>): Promise<SchoolGradeRecord> {
    const res = await apiFetch("/api/school/grades", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-command-key": sessionKey },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to record grade.");
    return data;
  },

  async createFeeInvoice(sessionKey: string, payload: Partial<SchoolFeeInvoice>): Promise<SchoolFeeInvoice> {
    const res = await apiFetch("/api/school/fees", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-command-key": sessionKey },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to issue invoice.");
    return data;
  },

  async recordFeePayment(sessionKey: string, feeId: string, addPaymentXaf: number, paymentMethod: string): Promise<SchoolFeeInvoice> {
    const res = await apiFetch(`/api/school/fees/${feeId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-command-key": sessionKey },
      body: JSON.stringify({ addPaymentXaf, paymentMethod }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to record payment.");
    return data;
  },

  async createTimetableSlot(sessionKey: string, payload: Partial<SchoolTimetableSlot>): Promise<SchoolTimetableSlot> {
    const res = await apiFetch("/api/school/timetable", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-command-key": sessionKey },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to add schedule slot.");
    return data;
  },

  async deleteTimetableSlot(sessionKey: string, id: string): Promise<void> {
    await apiFetch(`/api/school/timetable/${id}`, {
      method: "DELETE",
      headers: { "x-command-key": sessionKey },
    });
  },
};
