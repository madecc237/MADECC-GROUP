export interface SchoolCourse {
  id: string;
  code: string;
  title: string;
  department: string;
  instructor: string;
  credits: number;
  tuitionXaf: number;
  duration: string;
  scheduleSummary: string;
  capacity: number;
  enrolledCount: number;
  status: string;
  description: string;
}

export interface SchoolStudent {
  id: string;
  studentCode: string;
  fullName: string;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  programId: string;
  programTitle: string;
  cohort: string;
  level: string;
  enrollmentStatus: string;
  enrolledDate: string;
}

export interface SchoolAdmission {
  id: string;
  applicantName: string;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  programId: string;
  programTitle: string;
  previousEducation: string;
  statement: string;
  status: "Pending Review" | "Approved" | "Rejected" | "Waitlisted";
  submittedAt: string;
  reviewedAt?: string;
}

export interface SchoolAttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  date: string;
  status: "Present" | "Absent" | "Late" | "Excused";
  notes?: string;
}

export interface SchoolGradeRecord {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseTitle: string;
  term: string;
  score: number;
  gradeLetter: string;
  remarks?: string;
}

export interface SchoolFeeInvoice {
  id: string;
  studentId: string;
  studentName: string;
  description: string;
  amountDueXaf: number;
  amountPaidXaf: number;
  status: "Paid" | "Partial" | "Pending" | "Overdue";
  dueDate: string;
  lastPaymentMethod?: string;
}

export interface SchoolTimetableSlot {
  id: string;
  day: string;
  timeSlot: string;
  courseId: string;
  courseTitle: string;
  room: string;
  instructor: string;
}

export interface SchoolAnnouncement {
  id: string;
  title: string;
  date: string;
  category: string;
  body: string;
}
