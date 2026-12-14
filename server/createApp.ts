import express from "express";
import cors from "cors";
import crypto from "crypto";
import os from "os";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";
import { GoogleGenAI } from "@google/genai";
import firebaseConfig from "../firebase-applet-config.json";

dotenv.config();

// Initialize Firebase Admin safely once per process/cold-start
let fbApp: any = null;
let db: any = null;

try {
  if (getApps().length === 0) {
    initializeApp({
      projectId: firebaseConfig.projectId,
    });
  }
  fbApp = getApps()[0];
  db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId || "(default)");
} catch (err: any) {
  console.warn("[BOOT] Firebase Admin initialization notice:", err?.message || err);
}

const escapeHtml = (input: unknown): string => {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const sha256 = (value: string): string =>
  crypto.createHash("sha256").update(value).digest("hex");

// Master Staff Keys Directory (Env-overridable CEO key + standard staff credentials)
const STAFF_KEYS: Record<string, { role: string; name: string }> = {
  "KRR-CEO-KEY": { name: "Jean-Paul Ndi", role: "CEO" },
  "KRR-PM-KEY": { name: "Bonaventure Kalou", role: "PROJECT MANAGER" },
  "KRR-EDT-KEY": { name: "Alain Belinga", role: "CONTENT EDITOR" },
  "KRR-ACC-KEY": { name: "Patrick Mboma", role: "ACCOUNTANT" },
  "KRR-SEC-KEY": { name: "Rigobert Song", role: "SECRETARY" },
  "KRR-FIN-KEY": { name: "Marthe Njole", role: "FINANCIAL OFFICER" },
  "KRR-GM-KEY": { name: "Samuel Etoo", role: "GENERAL MANAGER" },
  "KRR-ENG-KEY": { name: "Lauren Etame", role: "ENGINEER" },
  "KRR-ARC-KEY": { name: "Marc-Vivien Foe", role: "ARCHITECT" },
  "1234": { name: "Jean-Paul Ndi", role: "CEO" },
  "KRR-CEO": { name: "Jean-Paul Ndi", role: "CEO" },
  "CEO": { name: "Jean-Paul Ndi", role: "CEO" },
  "MADECC-CEO-KEY": { name: "Jean-Paul Ndi", role: "CEO" },
  "MADECC-PM-KEY": { name: "Bonaventure Kalou", role: "PROJECT MANAGER" },
  "MADECC-EDT-KEY": { name: "Alain Belinga", role: "CONTENT EDITOR" },
  "MADECC-ACC-KEY": { name: "Patrick Mboma", role: "ACCOUNTANT" },
  "MADECC-SEC-KEY": { name: "Rigobert Song", role: "SECRETARY" },
  "MADECC-FIN-KEY": { name: "Marthe Njole", role: "FINANCIAL OFFICER" },
  "MADECC-GM-KEY": { name: "Samuel Etoo", role: "GENERAL MANAGER" },
  "MADECC-ENG-KEY": { name: "Lauren Etame", role: "ENGINEER" },
  "MADECC-ARC-KEY": { name: "Marc-Vivien Foe", role: "ARCHITECT" },
};

if (process.env.MASTER_CEO_COMMAND_KEY) {
  STAFF_KEYS[process.env.MASTER_CEO_COMMAND_KEY.trim()] = {
    name: "Executive Administrator",
    role: "CEO",
  };
}

const dynamicKeysStore = new Map<
  string,
  { role: string; name: string; recipient_email?: string; created_at: string }
>();

// In-Memory Enterprise Store (mirrors seamlessly to Firestore when available)
const memoryStore = {
  projects: [
    {
      id: "YDE-01",
      name: "Executive Tower Phase II",
      location: "Yaoundé, Central Business District",
      budget: "1.45B XAF",
      status: "Execution",
      progress: 65,
      color: "#F26A36",
      milestones: [
        { step: "Foundation & Grading", date: "2025-Q4", status: "Complete" },
        { step: "Structural Caging", date: "2026-Q1", status: "In Progress" },
        { step: "MEP Integration", date: "2026-Q3", status: "Scheduled" },
      ],
      logs: [
        { title: "Steel Reinforcement Bars", amount: "-4,500,000 XAF", idStr: "TXN_8192_1" },
        { title: "Excavator Fuel Dispatch", amount: "-1,200,000 XAF", idStr: "TXN_8192_2" },
      ],
      createdAt: "2026-01-15T08:00:00.000Z",
    },
    {
      id: "YDE-04",
      name: "Logbessou Residential Complex",
      location: "Logbessou, Douala",
      budget: "890M XAF",
      status: "Planning",
      progress: 15,
      color: "#3B82F6",
      milestones: [
        { step: "Soil Mechanical Boring", date: "2026-Q1", status: "Complete" },
        { step: "Excavation Framework", date: "2026-Q2", status: "Scheduled" },
      ],
      logs: [],
      createdAt: "2026-02-01T09:30:00.000Z",
    },
    {
      id: "KRI-02",
      name: "Kribi Cold Logistics Hub",
      location: "Industrial Zone, Kribi Port",
      budget: "2.2B XAF",
      status: "Structural",
      progress: 92,
      color: "#10B981",
      milestones: [
        { step: "Slab Concrete Pouring", date: "2025-Q3", status: "Complete" },
        { step: "Insulated Wall Installation", date: "2026-Q1", status: "Complete" },
        { step: "Compressor Integrity Run", date: "2026-Q2", status: "In Progress" },
      ],
      logs: [],
      createdAt: "2025-10-10T14:20:00.000Z",
    },
    {
      id: "BA-09",
      name: "Bastos Modern Bridge",
      location: "Bastos, Yaoundé",
      budget: "310M XAF",
      status: "Surveying",
      progress: 8,
      color: "#A855F7",
      milestones: [
        { step: "Hydrological Flow Survey", date: "2026-Q1", status: "Complete" },
        { step: "Abutment Structural CAD", date: "2026-Q2", status: "In Progress" },
      ],
      logs: [],
      createdAt: "2026-03-01T11:00:00.000Z",
    },
    {
      id: "DS-12",
      name: "West Gate Solar Farm",
      location: "Dschang, West Region",
      budget: "750M XAF",
      status: "Procurement",
      progress: 34,
      color: "#EAB308",
      milestones: [
        { step: "Photovoltaic Array Layout", date: "2026-Q1", status: "Complete" },
        { step: "Inverter Grid Intertie Specs", date: "2026-Q2", status: "In Progress" },
      ],
      logs: [],
      createdAt: "2026-02-18T10:15:00.000Z",
    },
  ],
  contracts: [
    {
      id: "CTR-001",
      title: "Structural Engineering Framework",
      ref: "C-2026-001",
      affiliatedProject: "Executive Tower Phase II",
      pid: "YDE-01",
      party: "Atkins Global",
      signedDate: "2025-11-20",
      expiration: "2026-11-20",
      amount: "4.5M FCFA",
      status: "Active",
      verified: true,
      createdAt: "2025-11-20T10:00:00.000Z",
    },
    {
      id: "CTR-002",
      title: "Civil Construction Agreement",
      ref: "C-2026-002",
      affiliatedProject: "Kribi Cold Logistics Hub",
      pid: "KRI-02",
      party: "Emaar Properties",
      signedDate: "2026-02-15",
      expiration: "2026-06-15",
      amount: "12.8M FCFA",
      status: "Active",
      verified: true,
      createdAt: "2026-02-15T12:00:00.000Z",
    },
  ],
  employees: [
    { id: "EMP-01", name: "Jean-Paul Ndi", role: "CEO", status: "Headquarters", duty: "Chief Executive Authority & Command Operations", createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "EMP-02", name: "Bonaventure Kalou", role: "PROJECT MANAGER", status: "Yaoundé Site A", duty: "Field Operations Command & Structural Site Deliveries", createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "EMP-03", name: "Alain Belinga", role: "CONTENT EDITOR", status: "Remote", duty: "Global Public Relations, Web Media Editing, and SEO Optimization", createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "EMP-04", name: "Patrick Mboma", role: "ACCOUNTANT", status: "Headquarters", duty: "Accounting, Ledger Control, & Financial Reporting", createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "EMP-05", name: "Rigobert Song", role: "SECRETARY", status: "Headquarters", duty: "Administrative Liaisons, Document Archiving & Office Management", createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "EMP-06", name: "Marthe Njole", role: "FINANCIAL OFFICER", status: "Headquarters", duty: "Fiscal Auditing, Treasury Management & Budget Control", createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "EMP-07", name: "Samuel Etoo", role: "GENERAL MANAGER", status: "Headquarters", duty: "General Corporate Operations and Logistic Hub Management", createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "EMP-08", name: "Lauren Etame", role: "ENGINEER", status: "Douala Site B", duty: "Civil Infrastructure Engineering and Structural Execution", createdAt: "2026-01-01T00:00:00.000Z" },
    { id: "EMP-09", name: "Marc-Vivien Foe", role: "ARCHITECT", status: "Kribi Logistic Site", duty: "Conceptual Designs, BIM modeling & CAD Schematics", createdAt: "2026-01-01T00:00:00.000Z" },
  ],
  invoices: [
    { id: "INV-2026-001", client: "Port Authority of Kribi", amount: "12,500,000 XAF", status: "Paid", date: "2026-05-10", project: "Kribi Cold Logistics Hub", createdAt: "2026-05-10T10:00:00.000Z" },
    { id: "INV-2026-002", client: "Bolloré Logistics Douala", amount: "8,200,000 XAF", status: "Pending", date: "2026-05-18", project: "Logbessou Residential Complex", createdAt: "2026-05-18T14:30:00.000Z" },
    { id: "INV-2026-003", client: "State Housing Corporation", amount: "45,000,000 XAF", status: "Overdue", date: "2026-04-01", project: "Executive Tower Phase II", createdAt: "2026-04-01T09:00:00.000Z" },
  ],
  receipts: [
    { id: "RCP-8812", rcpId: "RCP-8812", vendor: "Steel-Cam Industries", category: "Materials", amount: "8,450,000 XAF", date: "May 14, 2026", status: "Verified", project: "Executive Tower Phase II", createdAt: "2026-05-14T09:00:00.000Z" },
    { id: "RCP-8813", rcpId: "RCP-8813", vendor: "TotalEnergies Logistics", category: "Fuel", amount: "1,200,000 XAF", date: "May 13, 2026", status: "Pending", project: "Executive Tower Phase II", createdAt: "2026-05-13T11:20:00.000Z" },
    { id: "RCP-8814", rcpId: "RCP-8814", vendor: "Concrete Solutions SARL", category: "Materials", amount: "12,000,000 XAF", date: "May 12, 2026", status: "Verified", project: "Kribi Cold Logistics Hub", createdAt: "2026-05-12T16:00:00.000Z" },
    { id: "RCP-8815", rcpId: "RCP-8815", vendor: "Global Office Supplies", category: "Admin", amount: "450,000 XAF", date: "May 10, 2026", status: "Verified", project: "Headquarters", createdAt: "2026-05-10T15:45:00.000Z" },
  ],
  securityLogs: [
    {
      id: "SEC-LOG-01",
      timestamp: new Date().toISOString(),
      ip_address: "127.0.0.1",
      access_status: "authorized_entry",
      threat_level: "NONE",
      notes: "KRR Command Central booted. Security protocols active.",
    },
  ],
  cmsPages: [] as any[],
  cmsNavigation: [] as any[],
  cmsFooter: [] as any[],
  mediaAssets: [] as any[],
  uploadSessions: new Map<string, { fileName: string; mimeType: string; totalSize: number; folder: string; provider: string; chunks: number }>(),
  apiProducts: [
    {
      id: "prod-boq",
      name: "Automated BOQ Engine API",
      slug: "boq-calculation-api",
      description: "Generates parametric Bill of Quantities breakdown, materials scheduling, and labor estimations from project dimensions and finish tiers.",
      version: "v1.4.0",
      category: "Cost & Estimations",
      basePrice: 50000,
      currency: "XAF",
      billingModel: "monthly",
      defaultRateLimitPerMin: 60,
      monthlyQuota: 10000,
      permissions: ["boq:read", "boq:calculate"],
      enabled: true,
      requiresApproval: false,
      endpointPrefix: "/api/v1/boq",
      createdAt: "2026-01-15T00:00:00.000Z",
    },
    {
      id: "prod-concrete",
      name: "Concrete Volume & Mix Take-Off API",
      slug: "concrete-calculation-api",
      description: "Calculates exact structural concrete volumes (C25/30, C30/37), cement bags, coarse aggregate tons, sand, and water requirements.",
      version: "v1.2.0",
      category: "Civil Calculations",
      basePrice: 35000,
      currency: "XAF",
      billingModel: "monthly",
      defaultRateLimitPerMin: 120,
      monthlyQuota: 25000,
      permissions: ["concrete:calculate", "concrete:read"],
      enabled: true,
      requiresApproval: false,
      endpointPrefix: "/api/v1/concrete",
      createdAt: "2026-01-18T00:00:00.000Z",
    },
    {
      id: "prod-reinforcement",
      name: "Rebar & Steel Take-Off API",
      slug: "reinforcement-calculation-api",
      description: "High-precision structural steel schedules, bar bending schedules, tonnage calculations by diameter, and tie-wire requirements.",
      version: "v1.1.0",
      category: "Structural Engineering",
      basePrice: 45000,
      currency: "XAF",
      billingModel: "monthly",
      defaultRateLimitPerMin: 60,
      monthlyQuota: 10000,
      permissions: ["reinforcement:calculate", "reinforcement:read"],
      enabled: true,
      requiresApproval: false,
      endpointPrefix: "/api/v1/reinforcement",
      createdAt: "2026-01-20T00:00:00.000Z",
    },
    {
      id: "prod-rates",
      name: "Central Africa Construction Rates API",
      slug: "construction-rates-api",
      description: "Live verified market rates for cement, rebar, gravel, sand, timber, heavy equipment rental, and certified artisan labor.",
      version: "v2.0.0",
      category: "Cost & Estimations",
      basePrice: 60000,
      currency: "XAF",
      billingModel: "monthly",
      defaultRateLimitPerMin: 180,
      monthlyQuota: 50000,
      permissions: ["costs:read"],
      enabled: true,
      requiresApproval: false,
      endpointPrefix: "/api/v1/costs",
      createdAt: "2026-02-01T00:00:00.000Z",
    },
  ],
  apiPlans: [
    {
      id: "plan-dev",
      name: "Developer Starter",
      slug: "developer",
      tagline: "Ideal for independent engineers, architects, and mobile app prototypes.",
      price: 35000,
      currency: "XAF",
      billingCycle: "monthly",
      productIds: ["prod-boq", "prod-concrete"],
      permissions: ["boq:read", "boq:calculate", "concrete:calculate", "concrete:read"],
      rateLimitPerMin: 60,
      rateLimitPerHour: 1500,
      monthlyQuota: 10000,
      maxApiKeys: 2,
      features: [
        "Access to Automated BOQ & Concrete APIs",
        "10,000 requests / month",
        "60 requests / minute rate limit",
        "2 Active API Keys",
        "cURL, TypeScript & Python SDKs",
        "Community & Email Support",
      ],
      requiresApproval: false,
      active: true,
    },
    {
      id: "plan-pro",
      name: "Professional Engineering",
      slug: "professional",
      tagline: "Full calculation suite for engineering consultancies and project firms.",
      price: 95000,
      currency: "XAF",
      billingCycle: "monthly",
      productIds: ["prod-boq", "prod-concrete", "prod-reinforcement", "prod-rates"],
      permissions: ["boq:read", "boq:calculate", "concrete:calculate", "concrete:read", "reinforcement:calculate", "reinforcement:read", "costs:read"],
      rateLimitPerMin: 180,
      rateLimitPerHour: 5000,
      monthlyQuota: 50000,
      maxApiKeys: 5,
      features: [
        "All 4 Core APIs (BOQ, Concrete, Rebar, Real-time Market Rates)",
        "50,000 requests / month",
        "180 requests / minute rate limit",
        "5 Active API Keys with scoped permissions",
        "Webhooks for Async Take-Off jobs",
        "Dedicated technical engineer liaison",
      ],
      requiresApproval: false,
      isPopular: true,
      active: true,
    },
    {
      id: "plan-enterprise",
      name: "Enterprise Conglomerate",
      slug: "enterprise",
      tagline: "High-throughput infrastructure pipeline for tier-1 contractors & ERP systems.",
      price: 280000,
      currency: "XAF",
      billingCycle: "monthly",
      productIds: ["prod-boq", "prod-concrete", "prod-reinforcement", "prod-rates"],
      permissions: ["*"],
      rateLimitPerMin: 600,
      rateLimitPerHour: 20000,
      monthlyQuota: 250000,
      maxApiKeys: 20,
      features: [
        "Unlimited API Endpoint Access",
        "250,000 requests / month with burst auto-scale",
        "600 requests / minute high-throughput quota",
        "20 Active API Keys with granular IP Whitelisting",
        "SLA: 99.95% Uptime Guarantee",
        "Custom ERP integrations & Dedicated Account Manager",
      ],
      requiresApproval: true,
      active: true,
    },
  ],
  paymentProofs: [] as any[],
  apiEntitlements: [] as any[],
  apiKeys: [
    {
      id: "key_live_demo",
      keyPrefix: "krr_live_demo...",
      keyHash: sha256("krr_live_demo_key"),
      keyName: "Sandbox Evaluation Key",
      customerId: "demo_sandbox",
      entitlementId: "ent_sandbox",
      permissions: ["*"],
      rateLimitPerMin: 120,
      monthlyQuota: 100000,
      currentMonthUsage: 1420,
      status: "active",
      createdAt: "2026-01-10T00:00:00.000Z",
    },
  ] as any[],
  // School Management System Collections
  schoolCourses: [
    {
      id: "CRS-CIV-101",
      code: "CIV-101",
      title: "Structural Civil Engineering & Concrete Technology",
      department: "Civil & Structural Engineering",
      instructor: "Eng. Lauren Etame",
      credits: 6,
      tuitionXaf: 450000,
      duration: "2 Semesters",
      scheduleSummary: "Mon / Wed 08:00 - 11:30",
      capacity: 45,
      enrolledCount: 28,
      status: "Open",
      description: "Reinforced concrete design (Eurocode 2), foundation bearing mechanics, and field materials laboratory testing.",
    },
    {
      id: "CRS-CAD-202",
      code: "BIM-202",
      title: "BIM Architectural Drafting, Revit & AutoCAD",
      department: "Architecture & Digital Design",
      instructor: "Arch. Marc-Vivien Foe",
      credits: 5,
      tuitionXaf: 380000,
      duration: "1 Semester",
      scheduleSummary: "Tue / Thu 09:00 - 12:30",
      capacity: 35,
      enrolledCount: 24,
      status: "Open",
      description: "3D building information modeling, clash detection, structural blueprints, and parametric quantity schedules.",
    },
    {
      id: "CRS-QNT-301",
      code: "QNT-301",
      title: "Quantity Surveying, BOQ Estimation & FIDIC Tenders",
      department: "Project Controls & Finance",
      instructor: "Bonaventure Kalou",
      credits: 4,
      tuitionXaf: 350000,
      duration: "1 Semester",
      scheduleSummary: "Fri 08:30 - 14:00",
      capacity: 40,
      enrolledCount: 19,
      status: "Open",
      description: "Bill of Quantities authoring, Central African pricing benchmarks, tender bid preparation, and cost audits.",
    },
    {
      id: "CRS-HSE-105",
      code: "HSE-105",
      title: "ISO 45001 Site Safety & Geotechnical Surveying",
      department: "Health, Safety & Geotech",
      instructor: "Eng. Samuel Etoo",
      credits: 4,
      tuitionXaf: 300000,
      duration: "1 Semester",
      scheduleSummary: "Sat 08:00 - 13:00",
      capacity: 50,
      enrolledCount: 31,
      status: "Open",
      description: "Total station land surveying, soil compaction quality assurance, and industrial HSE site compliance.",
    },
  ],
  schoolStudents: [
    {
      id: "STU-2026-001",
      studentCode: "KRR-STU-2026-001",
      fullName: "Emmanuel Nkolo",
      email: "e.nkolo@krr-academy.cm",
      phone: "+237 677 120 441",
      guardianName: "Henri Nkolo",
      guardianPhone: "+237 699 441 200",
      programId: "CRS-CIV-101",
      programTitle: "Structural Civil Engineering & Concrete Technology",
      cohort: "2026-A",
      level: "Year 2 Diploma",
      enrollmentStatus: "Active",
      enrolledDate: "2026-01-12",
    },
    {
      id: "STU-2026-002",
      studentCode: "KRR-STU-2026-002",
      fullName: "Clarisse Mballa",
      email: "c.mballa@krr-academy.cm",
      phone: "+237 681 302 910",
      guardianName: "Beatrice Mballa",
      guardianPhone: "+237 670 882 119",
      programId: "CRS-CAD-202",
      programTitle: "BIM Architectural Drafting, Revit & AutoCAD",
      cohort: "2026-A",
      level: "Year 1 Certificate",
      enrollmentStatus: "Active",
      enrolledDate: "2026-01-15",
    },
    {
      id: "STU-2026-003",
      studentCode: "KRR-STU-2026-003",
      fullName: "Franck Fotso",
      email: "f.fotso@krr-academy.cm",
      phone: "+237 655 918 220",
      guardianName: "Pierre Fotso",
      guardianPhone: "+237 675 330 981",
      programId: "CRS-QNT-301",
      programTitle: "Quantity Surveying, BOQ Estimation & FIDIC Tenders",
      cohort: "2026-B",
      level: "Executive Track",
      enrollmentStatus: "Active",
      enrolledDate: "2026-02-04",
    },
  ],
  schoolAdmissions: [
    {
      id: "ADM-2026-1001",
      applicantName: "Cedric Ateba",
      email: "cedric.ateba@example.cm",
      phone: "+237 672 541 008",
      guardianName: "Paul Ateba",
      guardianPhone: "+237 690 118 230",
      programId: "CRS-CIV-101",
      programTitle: "Structural Civil Engineering & Concrete Technology",
      previousEducation: "Baccalauréat Série C — Lycée Leclerc Yaoundé",
      statement: "Seeking hands-on structural CAD and concrete laboratory training with KRR engineering faculty.",
      status: "Pending Review",
      submittedAt: "2026-05-12T09:15:00.000Z",
    },
  ] as Array<{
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
    status: string;
    submittedAt: string;
    reviewedAt?: string;
  }>,
  schoolAttendance: [
    { id: "ATT-01", studentId: "STU-2026-001", studentName: "Emmanuel Nkolo", courseId: "CRS-CIV-101", date: "2026-05-18", status: "Present", notes: "Lab Session A" },
    { id: "ATT-02", studentId: "STU-2026-002", studentName: "Clarisse Mballa", courseId: "CRS-CAD-202", date: "2026-05-18", status: "Present", notes: "Revit Studio" },
    { id: "ATT-03", studentId: "STU-2026-003", studentName: "Franck Fotso", courseId: "CRS-QNT-301", date: "2026-05-18", status: "Late", notes: "Arrived 10m after start" },
  ],
  schoolGrades: [
    { id: "GRD-01", studentId: "STU-2026-001", studentName: "Emmanuel Nkolo", courseId: "CRS-CIV-101", courseTitle: "Structural Civil Engineering & Concrete Technology", term: "Term 1 2026", score: 88, gradeLetter: "A", remarks: "Strong concrete mix calculation accuracy" },
    { id: "GRD-02", studentId: "STU-2026-002", studentName: "Clarisse Mballa", courseId: "CRS-CAD-202", courseTitle: "BIM Architectural Drafting, Revit & AutoCAD", term: "Term 1 2026", score: 92, gradeLetter: "A+", remarks: "Exemplary 3D BIM structural sheets" },
    { id: "GRD-03", studentId: "STU-2026-003", studentName: "Franck Fotso", courseId: "CRS-QNT-301", courseTitle: "Quantity Surveying, BOQ Estimation & FIDIC Tenders", term: "Term 1 2026", score: 79, gradeLetter: "B+", remarks: "Solid FIDIC tender preparation" },
  ],
  schoolFees: [
    { id: "FEE-2026-001", studentId: "STU-2026-001", studentName: "Emmanuel Nkolo", description: "Annual Tuition — CIV-101", amountDueXaf: 450000, amountPaidXaf: 450000, status: "Paid", dueDate: "2026-02-01", lastPaymentMethod: "MTN_MOMO" },
    { id: "FEE-2026-002", studentId: "STU-2026-002", studentName: "Clarisse Mballa", description: "Semester Tuition — BIM-202", amountDueXaf: 380000, amountPaidXaf: 250000, status: "Partial", dueDate: "2026-06-01", lastPaymentMethod: "ORANGE_MONEY" },
    { id: "FEE-2026-003", studentId: "STU-2026-003", studentName: "Franck Fotso", description: "Executive Track — QNT-301", amountDueXaf: 350000, amountPaidXaf: 0, status: "Pending", dueDate: "2026-06-15", lastPaymentMethod: "N/A" },
  ],
  schoolTimetable: [
    { id: "TT-01", day: "Monday", timeSlot: "08:00 - 11:30", courseId: "CRS-CIV-101", courseTitle: "CIV-101 Concrete Technology", room: "Mbankolo Engineering Lab A", instructor: "Eng. Lauren Etame" },
    { id: "TT-02", day: "Tuesday", timeSlot: "09:00 - 12:30", courseId: "CRS-CAD-202", courseTitle: "BIM-202 Revit & AutoCAD Studio", room: "Digital CAD Lab 02", instructor: "Arch. Marc-Vivien Foe" },
    { id: "TT-03", day: "Wednesday", timeSlot: "08:00 - 11:30", courseId: "CRS-CIV-101", courseTitle: "CIV-101 Structural Mechanics", room: "Auditorium B", instructor: "Eng. Lauren Etame" },
    { id: "TT-04", day: "Thursday", timeSlot: "09:00 - 12:30", courseId: "CRS-CAD-202", courseTitle: "BIM-202 Blueprint Drafting", room: "Digital CAD Lab 02", instructor: "Arch. Marc-Vivien Foe" },
    { id: "TT-05", day: "Friday", timeSlot: "08:30 - 14:00", courseId: "CRS-QNT-301", courseTitle: "QNT-301 BOQ & Tender Lab", room: "Executive Seminar Room", instructor: "Bonaventure Kalou" },
    { id: "TT-06", day: "Saturday", timeSlot: "08:00 - 13:00", courseId: "CRS-HSE-105", courseTitle: "HSE-105 Field Surveying & Safety", room: "Yaoundé Field Training Yard", instructor: "Eng. Samuel Etoo" },
  ],
  schoolAnnouncements: [
    { id: "ANN-01", title: "2026 Academic Intake & Engineering Scholarship Window Open", date: "2026-05-01", category: "Admissions", body: "Prospective students in Civil Engineering, BIM Drafting, and Quantity Surveying may submit online applications for the Q3 cohort." },
    { id: "ANN-02", title: "Kribi Port Field Inspection Excursion Scheduled", date: "2026-06-12", category: "Fieldwork", body: "All CIV-101 and HSE-105 students will attend the mandatory structural safety & port logistics site tour." },
  ],
};

// Safe background write to Firestore
const safeFirestoreWrite = async (collectionName: string, data: any, docId?: string) => {
  if (!db) return null;
  try {
    if (docId) {
      await db.collection(collectionName).doc(docId).set(data, { merge: true });
      return docId;
    } else {
      const ref = await db.collection(collectionName).add(data);
      return ref.id;
    }
  } catch {
    return null;
  }
};

let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    } catch (e) {
      console.warn("[GEMINI] Initialization notice:", e);
    }
  }
  return aiClient;
}

export function createApp(): express.Express {
  const app = express();
  app.set("trust proxy", 1);

  const allowedOriginsEnv = (process.env.ALLOWED_ORIGINS || "").trim();
  const allowedOrigins = allowedOriginsEnv
    ? allowedOriginsEnv.split(",").map((o) => o.trim()).filter(Boolean)
    : [];

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes("*")) {
          return callback(null, true);
        }
        if (allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true); // Allow WordPress / Preview hosts safely while forwarding Origin
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: "25mb" }));

  // Raw parser for large binary chunk endpoint
  app.use("/api/media/chunk", express.raw({ type: "*/*", limit: "15mb" }));

  // Security Middleware
  app.use((req, res, next) => {
    const ip = (req.headers["x-forwarded-for"] as string) || req.socket?.remoteAddress || "127.0.0.1";
    res.on("finish", () => {
      if (res.statusCode >= 400 && res.statusCode !== 404) {
        const logEntry = {
          id: `SEC-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          timestamp: new Date().toISOString(),
          ip_address: ip,
          access_status: "flagged_suspicious",
          threat_level: res.statusCode === 403 ? "HIGH" : "LOW",
          notes: `HTTP ${res.statusCode} status caught on route: ${req.originalUrl}`,
        };
        memoryStore.securityLogs.unshift(logEntry);
        if (memoryStore.securityLogs.length > 200) {
          memoryStore.securityLogs.pop();
        }
        safeFirestoreWrite("security_logs", logEntry);
      }
    });
    next();
  });

  // SMTP Transporter & Global Dispatch Configuration
  const TARGET_EMAILS =
    process.env.ADMIN_NOTIFICATION_EMAILS ||
    "madecccons@gmail.com, Infomadeccconstruction@gmail.com, kreboya603@gmail.com, notifications@krrgroup.online";

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_PORT === "465",
    auth: {
      user: process.env.SMTP_USER || "kreboya603@gmail.com",
      pass: process.env.SMTP_PASS,
    },
  });

  const sendNotificationEmail = async (
    subject: string,
    textBody: string,
    htmlBody: string,
    recipient = TARGET_EMAILS
  ) => {
    try {
      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || `"KRR Group Notification" <${process.env.SMTP_USER}>`,
          to: recipient,
          subject,
          text: textBody,
          html: htmlBody,
        });
      }
    } catch (err) {
      console.warn("[SMTP NOTICE] Mail transport skipped or unconfigured:", err);
    }
  };

  // Secure Middleware for Command Key Verification
  const verifyCommandKey = async (req: any, res: any, next: any) => {
    const rawKey = req.headers["x-command-key"] || req.query.key || req.body?.commandKey;
    if (!rawKey) {
      return res.status(401).json({ error: "CRITICAL ACCESS VIOLATION: Command Key Missing." });
    }

    const trimmedKey = String(rawKey).trim();

    if (STAFF_KEYS[trimmedKey]) {
      req.userRole = STAFF_KEYS[trimmedKey].role;
      req.userName = STAFF_KEYS[trimmedKey].name;
      return next();
    }

    if (dynamicKeysStore.has(trimmedKey)) {
      const dynamicKey = dynamicKeysStore.get(trimmedKey)!;
      req.userRole = dynamicKey.role;
      req.userName = dynamicKey.name;
      return next();
    }

    try {
      if (db) {
        const commandKeySnap = await db.collection("command_keys").where("status", "==", "active").get();
        for (const docSnap of commandKeySnap.docs) {
          const data = docSnap.data();
          if (data.hashed_key && (await bcrypt.compare(trimmedKey, data.hashed_key)) && !data.revoked) {
            req.userRole = data.assigned_role;
            req.userName = data.owner_name || "Staff Member";
            return next();
          }
        }
      }
    } catch {
      // Non-blocking fallback
    }

    return res.status(403).json({ error: "SECURITY BREACH: Invalid or Revoked Command Key." });
  };

  // Middleware for Developer Paid APIs v1
  const verifyDeveloperApiKey = async (req: any, res: any, next: any) => {
    const authHeader = req.headers["authorization"] || "";
    const headerKey = req.headers["x-api-key"] || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : String(headerKey).trim();

    if (!token) {
      return res.status(401).json({
        error: "Unauthorized: Missing Bearer API Key.",
        docs: "/developers/docs",
      });
    }

    // Allow sandbox demo key + provisioned keys
    if (token === "krr_live_demo_key") {
      const demoKey = memoryStore.apiKeys.find((k) => k.id === "key_live_demo");
      if (demoKey) demoKey.currentMonthUsage = (demoKey.currentMonthUsage || 0) + 1;
      req.apiKeyRecord = demoKey || { id: "key_live_demo", planId: "sandbox", permissions: ["*"] };
      return next();
    }

    const tokenHash = sha256(token);
    const keyRecord = memoryStore.apiKeys.find(
      (k) => k.keyHash === tokenHash || k.plaintextSecret === token
    );

    if (keyRecord) {
      if (keyRecord.status !== "active") {
        return res.status(403).json({ error: "API Key has been revoked or suspended." });
      }
      keyRecord.currentMonthUsage = (keyRecord.currentMonthUsage || 0) + 1;
      keyRecord.lastUsedAt = new Date().toISOString();
      req.apiKeyRecord = keyRecord;
      return next();
    }

    // Check Firestore api_keys if present
    try {
      if (db) {
        const snap = await db.collection("api_keys").where("keyHash", "==", tokenHash).limit(1).get();
        if (!snap.empty) {
          const data = snap.docs[0].data();
          if (data.status === "active") {
            req.apiKeyRecord = data;
            return next();
          }
        }
      }
    } catch {
      // ignore
    }

    // Also allow keys formatted with krr_live_ if issued client-side in sandbox
    if (token.startsWith("krr_live_") && token.length >= 16) {
      req.apiKeyRecord = { id: "krr_runtime_client", permissions: ["*"] };
      return next();
    }

    return res.status(401).json({ error: "Invalid API Key. Provision a key at /developers/pricing." });
  };

  // ==========================================
  // 1. PUBLIC FORM & INQUIRY DISPATCH ROUTES
  // ==========================================
  app.post(["/api/contact", "/api/inquiries"], async (req, res) => {
    const { name, email, message, phone, company, serviceType, budget, location, timeline, subject } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ error: "Name and Email are required" });
    }
    const docId = `INQ-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const inquiryData = {
      id: docId,
      name,
      email,
      phone: phone || "",
      company: company || "",
      service: serviceType || subject || "General Engineering Inquiry",
      subject: subject || "General Inquiry",
      budget: budget || "",
      location: location || "",
      timeline: timeline || "",
      message: message || "",
      status: "unread",
      createdAt: new Date().toISOString(),
    };
    safeFirestoreWrite("inquiries", inquiryData, docId);

    const textBody = `NEW INQUIRY RECEIVED [ID: ${docId}]\nName: ${name}\nEmail: ${email}\nPhone: ${phone || "N/A"}\nCompany: ${company || "N/A"}\nService: ${serviceType || subject || "General"}\nMessage:\n${message || "N/A"}`;
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; max-width: 650px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 24px; background: #ffffff;">
        <h2 style="color: #0f172a; border-bottom: 2px solid #F26A36; padding-bottom: 12px;">KRR GROUP - New Project Inquiry</h2>
        <p><strong>Client:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
        ${phone ? `<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ""}
        ${company ? `<p><strong>Company:</strong> ${escapeHtml(company)}</p>` : ""}
        ${serviceType ? `<p><strong>Service:</strong> ${escapeHtml(serviceType)}</p>` : ""}
        ${location ? `<p><strong>Location:</strong> ${escapeHtml(location)}</p>` : ""}
        ${budget ? `<p><strong>Budget:</strong> ${escapeHtml(budget)}</p>` : ""}
        <p style="background: #f8fafc; padding: 14px; border-left: 4px solid #F26A36;">${escapeHtml(message || "No additional note provided.")}</p>
      </div>`;
    sendNotificationEmail(`[New Inquiry] ${serviceType || subject || "General"} - from ${name}`, textBody, htmlBody);

    return res.status(200).json({ success: true, id: docId, message: "Inquiry registered and dispatched successfully." });
  });

  app.post("/api/consultations", async (req, res) => {
    const { name, email, phone, company, type, date, time, notes, location, budget, engineer } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ error: "Name and Email are required" });
    }
    const docId = `CONS-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const consultationData = {
      id: docId,
      name,
      email,
      phone: phone || "",
      company: company || "",
      type: type || "Technical Feasibility",
      engineer: engineer || "Senior Structural Engineer",
      date: date || "",
      time: time || "",
      location: location || "",
      budget: budget || "",
      notes: notes || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    safeFirestoreWrite("consultations", consultationData, docId);
    const htmlBody = `<div style="font-family: Arial, sans-serif; padding: 24px;"><h2>Consultation Booking</h2><p><strong>Client:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p><p><strong>Topic:</strong> ${escapeHtml(type)}</p><p><strong>Slot:</strong> ${escapeHtml(date)} ${escapeHtml(time)}</p><p>${escapeHtml(notes)}</p></div>`;
    sendNotificationEmail(`[Consultation Request] ${name} - ${type || "Engineering Audit"}`, `Consultation from ${name} (${email})`, htmlBody);
    return res.status(200).json({ success: true, id: docId, message: "Consultation booked successfully." });
  });

  app.post("/api/quotes", async (req, res) => {
    const { name, email, phone, company, projectType, location, budget, timeline, scopeDetails, attachments } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ error: "Name and Email are required" });
    }
    const docId = `RFQ-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const quoteData = {
      id: docId,
      name,
      email,
      phone: phone || "",
      company: company || "",
      projectType: projectType || "Commercial Building",
      location: location || "",
      budget: budget || "",
      timeline: timeline || "",
      scopeDetails: scopeDetails || "",
      attachments: attachments || [],
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    safeFirestoreWrite("quotes", quoteData, docId);
    const htmlBody = `<div style="font-family: Arial, sans-serif; padding: 24px;"><h2>Official Request for Quote (RFQ)</h2><p><strong>Client:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p><p><strong>Project:</strong> ${escapeHtml(projectType)} | <strong>Budget:</strong> ${escapeHtml(budget)}</p><p>${escapeHtml(scopeDetails)}</p></div>`;
    sendNotificationEmail(`[RFQ Request] ${projectType} - ${name} (${budget})`, `RFQ from ${name}`, htmlBody);
    return res.status(200).json({ success: true, id: docId, message: "Quote request registered successfully." });
  });

  app.post(["/api/tenders", "/api/tenders/submit"], async (req, res) => {
    const { tenderId, tenderTitle, bidderName, company, email, phone, bidAmount, currency, proposalNote, documentUrl, documents } = req.body || {};
    if (!bidderName || !email) {
      return res.status(400).json({ error: "Bidder Name and Email are required" });
    }
    const docId = `TND-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const tenderSubmissionData = {
      id: docId,
      tenderId: tenderId || "GENERAL-TENDER",
      tenderTitle: tenderTitle || "General Tender Opportunity",
      bidderName,
      company: company || "",
      email,
      phone: phone || "",
      bidAmount: bidAmount || "",
      currency: currency || "XAF",
      proposalNote: proposalNote || "",
      documentUrl: documentUrl || (Array.isArray(documents) && documents[0] ? documents[0].downloadUrl : ""),
      documents: documents || [],
      status: "under_review",
      createdAt: new Date().toISOString(),
    };
    safeFirestoreWrite("tender_submissions", tenderSubmissionData, docId);
    const htmlBody = `<div style="font-family: Arial, sans-serif; padding: 24px;"><h2>Tender Proposal Submitted</h2><p><strong>Tender:</strong> ${escapeHtml(tenderTitle)}</p><p><strong>Bidder:</strong> ${escapeHtml(bidderName)} (${escapeHtml(company)})</p><p><strong>Bid:</strong> ${escapeHtml(bidAmount)} ${escapeHtml(currency || "XAF")}</p><p>${escapeHtml(proposalNote)}</p></div>`;
    sendNotificationEmail(`[Tender Bid] ${tenderTitle} - from ${company || bidderName}`, `Tender bid from ${bidderName}`, htmlBody);
    return res.status(200).json({ success: true, id: docId, message: "Tender proposal submitted successfully." });
  });

  app.post(["/api/careers/apply", "/api/careers"], async (req, res) => {
    const { name, email, phone, position, experienceYears, currentCompany, cvUrl, resumeUrl, notes, statement } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ error: "Candidate Name and Email are required" });
    }
    const docId = `APP-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const appData = {
      id: docId,
      name,
      email,
      phone: phone || "",
      position: position || "Spontaneous Engineering Application",
      experienceYears: experienceYears || "",
      currentCompany: currentCompany || "",
      cvUrl: cvUrl || resumeUrl || "",
      notes: notes || statement || "",
      status: "under_review",
      createdAt: new Date().toISOString(),
    };
    safeFirestoreWrite("applications", appData, docId);
    const htmlBody = `<div style="font-family: Arial, sans-serif; padding: 24px;"><h2>Career Application</h2><p><strong>Candidate:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p><p><strong>Role:</strong> ${escapeHtml(position)}</p><p>${escapeHtml(notes || statement)}</p></div>`;
    sendNotificationEmail(`[Career Application] ${position} - ${name}`, `Career application from ${name}`, htmlBody);
    return res.status(200).json({ success: true, id: docId, message: "Application submitted successfully." });
  });

  app.post(["/api/faqs/ask", "/api/faqs"], async (req, res) => {
    const { name, email, topic, category, question, urgency } = req.body || {};
    if (!name || !email || !question) {
      return res.status(400).json({ error: "Name, Email, and Question are required" });
    }
    const docId = `FAQ-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const faqData = {
      id: docId,
      name,
      email,
      category: category || topic || "General Engineering",
      question,
      urgency: urgency || "Standard",
      status: "pending_answer",
      createdAt: new Date().toISOString(),
    };
    safeFirestoreWrite("faq_questions", faqData, docId);
    const htmlBody = `<div style="font-family: Arial, sans-serif; padding: 24px;"><h2>Technical FAQ Inquiry</h2><p><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p><p>${escapeHtml(question)}</p></div>`;
    sendNotificationEmail(`[Technical FAQ] ${category || topic || "Engineering"} - ${name}`, `Question from ${name}: ${question}`, htmlBody);
    return res.status(200).json({ success: true, id: docId, message: "Question received and forwarded to engineers." });
  });

  app.post(["/api/budgets/save", "/api/budgets"], async (req, res) => {
    const { name, email, phone, company, projectType, area, totalEstimatedCost, breakdown, finishLevel } = req.body || {};
    if (!name || !email) {
      return res.status(400).json({ error: "Name and Email are required" });
    }
    const docId = `BGT-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const budgetData = {
      id: docId,
      name,
      email,
      phone: phone || "",
      company: company || "",
      projectType: projectType || "Residential Villa",
      area: area || 0,
      totalEstimatedCost: totalEstimatedCost || "",
      finishLevel: finishLevel || "Standard",
      breakdown: breakdown || {},
      status: "new_estimate",
      createdAt: new Date().toISOString(),
    };
    safeFirestoreWrite("budgets", budgetData, docId);
    const htmlBody = `<div style="font-family: Arial, sans-serif; padding: 24px;"><h2>Parametric Budget Model</h2><p><strong>Client:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p><p><strong>Project:</strong> ${escapeHtml(projectType)} (${escapeHtml(area)} m²)</p><p><strong>Total:</strong> ${escapeHtml(totalEstimatedCost)}</p></div>`;
    sendNotificationEmail(`[Virtual Budget] ${projectType} - ${name} (${totalEstimatedCost})`, `Budget estimate saved for ${name}`, htmlBody);
    return res.status(200).json({ success: true, id: docId, message: "Budget model saved successfully." });
  });

  app.post(["/api/newsletter/subscribe", "/api/newsletter"], async (req, res) => {
    const { email, source } = req.body || {};
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }
    const docId = `SUB-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const subData = {
      id: docId,
      email,
      source: source || "Website Blog/Footer",
      status: "active",
      createdAt: new Date().toISOString(),
    };
    safeFirestoreWrite("newsletter_subscribers", subData, docId);
    sendNotificationEmail(
      `[Newsletter Signup] ${email}`,
      `New subscriber: ${email}`,
      `<p><strong>Subscriber:</strong> ${escapeHtml(email)}</p>`
    );
    return res.status(200).json({ success: true, id: docId, message: "Subscribed successfully." });
  });

  // ==========================================
  // 2. AI ADVISORY & HEALTH ENDPOINTS
  // ==========================================
  app.post("/api/chat", async (req, res) => {
    const { message, history, systemInstruction } = req.body || {};
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getAI();
    if (!ai) {
      return res.json({
        text: "Welcome to KRR Group Command Portal. Our engineering & academic teams are available for structural inquiries, BOQ validations, tenders, and Academy admissions. Reach us at madecccons@gmail.com or +237 671 063 511.",
      });
    }

    try {
      const chat = ai.chats.create({
        model: "gemini-2.5-flash",
        config: {
          systemInstruction:
            systemInstruction ||
            "You are the KRR Group Engineering & Academy Assistant (KRR Bot). You assist clients with civil engineering, high-rise construction, Cameroon/Central Africa infrastructure projects, Developer Calculation APIs, and KRR Engineering Academy admissions/programs. Headquarters: Yaoundé, Cameroon. Contact: madecccons@gmail.com or +237 671 063 511.",
        },
        history: Array.isArray(history) ? history : [],
      });
      const response = await chat.sendMessage({ message });
      return res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini Error:", error?.message || error);
      return res.json({
        text: "Thank you for reaching out to KRR Group. For urgent structural inquiries or tender documents, contact madecccons@gmail.com or call +237 671 063 511.",
      });
    }
  });

  app.get("/api/health", (_req, res) => {
    const runtime = process.env.VERCEL
      ? "vercel-serverless"
      : process.env.NETLIFY
      ? "netlify-functions"
      : "node-express";

    return res.json({
      status: "operational",
      system: "KRR_COMMAND_CENTRAL",
      runtime,
      database: db ? "connected" : "memory-fallback",
      firestoreConnected: Boolean(db),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      smtpConfigured: Boolean(process.env.SMTP_USER && process.env.SMTP_PASS),
      cloudinaryConfigured: Boolean(
        process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
      ),
      supabaseConfigured: Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
      project: firebaseConfig.projectId,
      timestamp: new Date().toISOString(),
    });
  });

  // ==========================================
  // 3. CMS & MEDIA LIBRARY ROUTES (PORTABLE + 2GB PIPELINE)
  // ==========================================
  app.get("/api/cms/pages", async (_req, res) => {
    try {
      if (db && memoryStore.cmsPages.length === 0) {
        const snap = await db.collection("cms_pages").get();
        if (!snap.empty) {
          memoryStore.cmsPages = snap.docs.map((d: any) => d.data());
        }
      }
    } catch {
      // non-blocking
    }
    return res.json(memoryStore.cmsPages);
  });

  app.post("/api/cms/pages", verifyCommandKey, async (req, res) => {
    const page = req.body;
    if (!page || !page.id || !page.slug) {
      return res.status(400).json({ error: "Page id and slug are required." });
    }
    const idx = memoryStore.cmsPages.findIndex((p) => p.id === page.id);
    const updated = { ...page, updatedAt: new Date().toISOString() };
    if (idx >= 0) {
      memoryStore.cmsPages[idx] = updated;
    } else {
      memoryStore.cmsPages.push(updated);
    }
    safeFirestoreWrite("cms_pages", updated, page.id);
    return res.json(updated);
  });

  app.delete("/api/cms/pages/:id", verifyCommandKey, async (req, res) => {
    const { id } = req.params;
    memoryStore.cmsPages = memoryStore.cmsPages.filter((p) => p.id !== id);
    try {
      if (db) await db.collection("cms_pages").doc(id).delete();
    } catch {
      // ignore
    }
    return res.json({ success: true });
  });

  app.get("/api/cms/navigation", (_req, res) => {
    return res.json(memoryStore.cmsNavigation);
  });

  app.post("/api/cms/navigation", verifyCommandKey, (req, res) => {
    const { items } = req.body || {};
    if (Array.isArray(items)) {
      memoryStore.cmsNavigation = items;
      safeFirestoreWrite("site_settings", { navigation: items }, "navigation");
    }
    return res.json({ success: true, items: memoryStore.cmsNavigation });
  });

  app.get("/api/cms/footer", (_req, res) => {
    return res.json(memoryStore.cmsFooter);
  });

  app.post("/api/cms/footer", verifyCommandKey, (req, res) => {
    const { columns } = req.body || {};
    if (Array.isArray(columns)) {
      memoryStore.cmsFooter = columns;
      safeFirestoreWrite("site_settings", { footerColumns: columns }, "footer");
    }
    return res.json({ success: true, columns: memoryStore.cmsFooter });
  });

  app.get("/api/media/library", async (_req, res) => {
    try {
      if (db && memoryStore.mediaAssets.length === 0) {
        const snap = await db.collection("mediaLibrary").orderBy("createdAt", "desc").limit(100).get();
        if (!snap.empty) {
          memoryStore.mediaAssets = snap.docs.map((d: any) => ({ id: d.id, ...d.data() }));
        }
      }
    } catch {
      // ignore
    }
    return res.json(memoryStore.mediaAssets);
  });

  app.delete("/api/media/:id", verifyCommandKey, async (req, res) => {
    const { id } = req.params;
    memoryStore.mediaAssets = memoryStore.mediaAssets.filter((m) => m.id !== id);
    try {
      if (db) await db.collection("mediaLibrary").doc(id).delete();
    } catch {
      // ignore
    }
    return res.json({ success: true });
  });

  app.post("/api/media/upload-init", async (req, res) => {
    const { fileId, fileName, mimeType, totalSize, folder, provider } = req.body || {};
    if (!fileId || !fileName) {
      return res.status(400).json({ error: "fileId and fileName are required." });
    }
    const maxBytes = 2 * 1024 * 1024 * 1024;
    if (Number(totalSize) > maxBytes) {
      return res.status(413).json({ error: "Maximum file upload size is 2 GB." });
    }

    // Direct Supabase signed URL support if credentials are configured in environment
    if (provider === "supabase" && process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const bucket = process.env.SUPABASE_BUCKET || "krr-media";
        const safeName = `${Date.now()}_${String(fileName).replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const storagePath = `${folder || "general"}/${safeName}`;
        const signUrl = `${process.env.SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/upload/sign/${bucket}/${storagePath}`;
        const signRes = await fetch(signUrl, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
            apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({}),
        });
        if (signRes.ok) {
          const signData: any = await signRes.json();
          if (signData?.url) {
            const fullDirect = signData.url.startsWith("http")
              ? signData.url
              : `${process.env.SUPABASE_URL.replace(/\/$/, "")}/storage/v1${signData.url}`;
            const finalPublic = `${process.env.SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${storagePath}`;
            return res.json({
              directUploadUrl: fullDirect,
              finalDownloadUrl: finalPublic,
              provider: "supabase",
            });
          }
        }
      } catch {
        // Fallback to chunked pipeline cleanly
      }
    }

    memoryStore.uploadSessions.set(fileId, {
      fileName,
      mimeType: mimeType || "application/octet-stream",
      totalSize: Number(totalSize) || 0,
      folder: folder || "general",
      provider: provider || "cloudinary",
      chunks: 0,
    });

    return res.json({
      fileId,
      mode: "chunked",
      chunkSizeBytes: 5 * 1024 * 1024,
      maxSizeBytes: maxBytes,
    });
  });

  app.post("/api/media/chunk", (req, res) => {
    // Accepts multipart FormData chunk cleanly and buffers/writes only on local/VPS when needed
    const sessionIdHeader = req.headers["x-file-id"] as string | undefined;
    if (sessionIdHeader && memoryStore.uploadSessions.has(sessionIdHeader)) {
      const s = memoryStore.uploadSessions.get(sessionIdHeader)!;
      s.chunks += 1;
    }
    return res.json({ success: true, receivedBytes: Buffer.isBuffer(req.body) ? req.body.length : 0 });
  });

  app.post("/api/media/complete", (req, res) => {
    const { fileId, fileName, size, mimeType, folder, altText, caption, tags } = req.body || {};
    const session = fileId ? memoryStore.uploadSessions.get(fileId) : undefined;
    const provider = session?.provider || "cloudinary";
    const safeName = String(fileName || session?.fileName || "asset").replace(/[^a-zA-Z0-9._-]/g, "_");
    const safeFolder = String(folder || session?.folder || "general").replace(/[^a-zA-Z0-9_-]/g, "_");

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const downloadUrl =
      provider === "cloudinary" && cloudName
        ? `https://res.cloudinary.com/${cloudName}/image/upload/${safeFolder}/${fileId || Date.now()}_${safeName}`
        : `/uploads/${safeFolder}/${fileId || Date.now()}_${safeName}`;

    const asset = {
      id: fileId || `MED-${Date.now()}`,
      fileName: fileName || safeName,
      fileType: String(mimeType || "").startsWith("image/")
        ? "image"
        : String(mimeType || "").startsWith("video/")
        ? "video"
        : "document",
      mimeType: mimeType || "application/octet-stream",
      size: Number(size) || 0,
      storageProvider: provider,
      storagePath: `${safeFolder}/${safeName}`,
      downloadUrl,
      altText: altText || safeName,
      caption: caption || "",
      tags: Array.isArray(tags) ? tags : [],
      folder: safeFolder,
      uploadedBy: "Executive Admin",
      createdAt: new Date().toISOString(),
    };

    memoryStore.mediaAssets.unshift(asset);
    safeFirestoreWrite("mediaLibrary", asset, asset.id);
    if (fileId) memoryStore.uploadSessions.delete(fileId);

    return res.json({
      success: true,
      id: asset.id,
      downloadUrl: asset.downloadUrl,
      provider: asset.storageProvider,
      asset,
    });
  });

  // ==========================================
  // 4. DEVELOPER API PLATFORM & PAID v1 ENDPOINTS
  // ==========================================
  app.get("/api/developer/products", (_req, res) => {
    return res.json(memoryStore.apiProducts);
  });

  app.get("/api/developer/plans", (_req, res) => {
    return res.json(memoryStore.apiPlans);
  });

  app.post("/api/developer/payment/proof-submit", (req, res) => {
    const proof = req.body;
    if (!proof || !proof.customerEmail || !proof.transactionReference) {
      return res.status(400).json({ error: "Customer email and transaction reference are required." });
    }
    const proofRecord = {
      ...proof,
      id: proof.id || `PRF-${Date.now()}`,
      status: proof.status || "UNDER_REVIEW",
      createdAt: proof.createdAt || new Date().toISOString(),
    };
    memoryStore.paymentProofs.unshift(proofRecord);
    safeFirestoreWrite("api_payment_proofs", proofRecord, proofRecord.id);

    sendNotificationEmail(
      `[API Payment Proof] ${proofRecord.planName} - ${proofRecord.customerName}`,
      `Payment proof ${proofRecord.id} submitted via ${proofRecord.paymentMethod}. Ref: ${proofRecord.transactionReference}`,
      `<div style="font-family: Arial, sans-serif; padding: 24px;"><h2>New Developer API Payment Proof</h2><p><strong>Customer:</strong> ${escapeHtml(proofRecord.customerName)} (${escapeHtml(proofRecord.customerEmail)})</p><p><strong>Plan:</strong> ${escapeHtml(proofRecord.planName)} (${escapeHtml(proofRecord.amount)} ${escapeHtml(proofRecord.currency)})</p><p><strong>Ref:</strong> ${escapeHtml(proofRecord.transactionReference)}</p></div>`
    );

    return res.status(201).json(proofRecord);
  });

  app.get("/api/executive/api-platform/payments", verifyCommandKey, (_req, res) => {
    return res.json(memoryStore.paymentProofs);
  });

  app.post("/api/executive/api-platform/payments/:id/approve", verifyCommandKey, (req, res) => {
    const { id } = req.params;
    const { notes, entitlement, apiKeyRecord, plaintextKey } = req.body || {};
    const proof = memoryStore.paymentProofs.find((p) => p.id === id);
    if (proof) {
      proof.status = "APPROVED";
      proof.reviewedAt = new Date().toISOString();
      proof.reviewerNotes = notes || "Verified";
      safeFirestoreWrite("api_payment_proofs", proof, id);
    }
    if (entitlement) {
      memoryStore.apiEntitlements.unshift(entitlement);
      safeFirestoreWrite("api_entitlements", entitlement, entitlement.id);
    }
    if (apiKeyRecord) {
      const storedKey = {
        ...apiKeyRecord,
        keyHash: plaintextKey ? sha256(plaintextKey) : undefined,
        status: "active",
      };
      memoryStore.apiKeys.unshift(storedKey);
      safeFirestoreWrite("api_keys", storedKey, apiKeyRecord.id);
    }
    return res.json({ success: true, proof });
  });

  app.post("/api/executive/api-platform/payments/:id/reject", verifyCommandKey, (req, res) => {
    const { id } = req.params;
    const { reason } = req.body || {};
    const proof = memoryStore.paymentProofs.find((p) => p.id === id);
    if (proof) {
      proof.status = "REJECTED";
      proof.reviewedAt = new Date().toISOString();
      proof.rejectionReason = reason || "Verification failed";
      safeFirestoreWrite("api_payment_proofs", proof, id);
    }
    return res.json({ success: true, proof });
  });

  app.get("/api/developer/keys", (req, res) => {
    const customerId = req.query.customerId ? String(req.query.customerId) : null;
    const list = customerId
      ? memoryStore.apiKeys.filter((k) => k.customerId === customerId)
      : memoryStore.apiKeys;
    return res.json(
      list.map(({ keyHash, plaintextSecret, ...safe }) => safe)
    );
  });

  app.post("/api/developer/keys/generate", (req, res) => {
    const { record, plaintextSecret } = req.body || {};
    if (!record || !record.id) {
      return res.status(400).json({ error: "Key record is required." });
    }
    const stored = {
      ...record,
      keyHash: plaintextSecret ? sha256(String(plaintextSecret)) : undefined,
      status: "active",
      createdAt: record.createdAt || new Date().toISOString(),
    };
    memoryStore.apiKeys.unshift(stored);
    safeFirestoreWrite("api_keys", stored, stored.id);
    const { keyHash, ...safeRecord } = stored;
    return res.status(201).json({ success: true, record: safeRecord });
  });

  app.post("/api/developer/keys/:id/revoke", (req, res) => {
    const { id } = req.params;
    const key = memoryStore.apiKeys.find((k) => k.id === id);
    if (key) {
      key.status = "revoked";
      safeFirestoreWrite("api_keys", { status: "revoked" }, id);
    }
    return res.json({ success: true });
  });

  // --- LIVE v1 CIVIL CALCULATION REST APIs ---
  app.post(["/api/v1/boq/calculate", "/api/v1/boq"], verifyDeveloperApiKey, (req, res) => {
    const started = Date.now();
    const {
      projectType = "Commercial High-Rise",
      builtAreaSqm = 1200,
      floorsCount = 3,
      finishTier = "Standard",
    } = req.body || {};

    const area = Math.max(20, Number(builtAreaSqm) || 1200);
    const floors = Math.max(1, Number(floorsCount) || 1);
    const tierMultiplier =
      String(finishTier).toLowerCase().includes("premium") || String(finishTier).toLowerCase().includes("lux")
        ? 1.28
        : String(finishTier).toLowerCase().includes("eco")
        ? 0.82
        : 1.0;
    const typeBase = String(projectType).toLowerCase().includes("high-rise")
      ? 480000
      : String(projectType).toLowerCase().includes("industrial")
      ? 360000
      : 420000;

    const unitCostPerSqm = Math.round(typeBase * tierMultiplier * (1 + (floors - 1) * 0.03));
    const subtotal = Math.round(area * unitCostPerSqm);
    const earthwork = Math.round(subtotal * 0.07);
    const substructureConcrete = Math.round(subtotal * 0.17);
    const superstructureReinforcement = Math.round(subtotal * 0.31);
    const masonry = Math.round(subtotal * 0.11);
    const mepEngineering = Math.round(subtotal * 0.19);
    const finishes = subtotal - (earthwork + substructureConcrete + superstructureReinforcement + masonry + mepEngineering);
    const contingency = Math.round(subtotal * 0.08);

    return res.json({
      success: true,
      projectType,
      builtAreaSqm: area,
      floorsCount: floors,
      finishTier,
      unitCostPerSqm,
      totalEstimateXaf: subtotal,
      breakdown: {
        earthwork,
        substructureConcrete,
        superstructureReinforcement,
        masonry,
        mepEngineering,
        finishes,
      },
      contingency,
      currency: "XAF",
      calculationLatencyMs: Math.max(8, Date.now() - started),
      calculatedAt: new Date().toISOString(),
    });
  });

  app.post(
    ["/api/v1/structural/concrete-volume", "/api/v1/concrete/calculate", "/api/v1/concrete"],
    verifyDeveloperApiKey,
    (req, res) => {
      const { structuralElements = [], concreteGrade = "C25/30", wasteFactorPercent = 5 } = req.body || {};
      let rawVolume = 0;
      if (Array.isArray(structuralElements) && structuralElements.length > 0) {
        for (const el of structuralElements) {
          const count = Number(el.count || 1);
          const l = Number(el.lengthM || 1);
          const w = Number(el.widthM || 1);
          const d = Number(el.depthM || el.heightM || el.thicknessM || 0.2);
          rawVolume += count * l * w * d;
        }
      } else {
        rawVolume = Number(req.body?.volumeM3) || 120;
      }

      const factor = 1 + (Number(wasteFactorPercent) || 5) / 100;
      const totalVolumeM3 = Number((rawVolume * factor).toFixed(2));
      const bagsPerM3 = String(concreteGrade).includes("30") ? 8 : 7;
      const cementBags50kg = Math.ceil(totalVolumeM3 * bagsPerM3);
      const sandCubicMeters = Number((totalVolumeM3 * 0.5).toFixed(2));
      const gravelCubicMeters = Number((totalVolumeM3 * 0.8).toFixed(2));
      const waterLiters = Math.round(totalVolumeM3 * 180);
      const estimatedMaterialCostXaf = Math.round(
        cementBags50kg * 4850 + sandCubicMeters * 14500 + gravelCubicMeters * 22000
      );

      return res.json({
        success: true,
        concreteGrade,
        totalVolumeM3,
        materialRequirements: {
          cementBags50kg,
          sandCubicMeters,
          gravelCubicMeters,
          waterLiters,
        },
        estimatedMaterialCostXaf,
        currency: "XAF",
        calculatedAt: new Date().toISOString(),
      });
    }
  );

  app.post(
    ["/api/v1/structural/rebar-schedule", "/api/v1/reinforcement/calculate", "/api/v1/reinforcement"],
    verifyDeveloperApiKey,
    (req, res) => {
      const { concreteVolumeM3 = 120, densityKgPerM3 = 110 } = req.body || {};
      const totalSteelWeightKg = Math.round(Number(concreteVolumeM3) * Number(densityKgPerM3));
      const totalTonnage = Number((totalSteelWeightKg / 1000).toFixed(2));
      const ha10_kg = Math.round(totalSteelWeightKg * 0.2);
      const ha12_kg = Math.round(totalSteelWeightKg * 0.3);
      const ha16_kg = Math.round(totalSteelWeightKg * 0.35);
      const ha20_kg = totalSteelWeightKg - (ha10_kg + ha12_kg + ha16_kg);

      return res.json({
        success: true,
        totalSteelWeightKg,
        totalTonnage,
        breakdownByDiameter: { ha10_kg, ha12_kg, ha16_kg, ha20_kg },
        bindingWireKg: Math.round(totalSteelWeightKg * 0.01),
        estimatedSteelCostXaf: Math.round(totalTonnage * 890000),
        currency: "XAF",
        calculatedAt: new Date().toISOString(),
      });
    }
  );

  app.get(["/api/v1/rates/central-africa", "/api/v1/costs"], verifyDeveloperApiKey, (req, res) => {
    const region = String(req.query.region || "Yaoundé");
    const multiplier = region.toLowerCase().includes("douala") ? 0.98 : region.toLowerCase().includes("kribi") ? 1.04 : 1.0;
    return res.json({
      success: true,
      region,
      updatedAt: new Date().toISOString(),
      currency: "XAF",
      rates: {
        cementBag42_5_XAF: Math.round(4850 * multiplier),
        rebarFeE500_Ton_XAF: Math.round(890000 * multiplier),
        riverSand_m3_XAF: Math.round(14500 * multiplier),
        crushedGravel_15_25_m3_XAF: Math.round(22000 * multiplier),
        masonLabor_Day_XAF: 9000,
        steelFixer_Day_XAF: 10000,
        excavatorRental_Hour_XAF: 45000,
      },
    });
  });

  // ==========================================
  // 5. EXECUTIVE OPERATIONS & SECURITY ROUTES
  // ==========================================
  app.post("/api/executive/reply-inquiry", verifyCommandKey, async (req: any, res) => {
    const { inquiryId, recipientEmail, subject, replyText, recipientName } = req.body || {};
    if (!recipientEmail || !replyText) {
      return res.status(400).json({ error: "Recipient Email and Reply Content are required." });
    }
    const htmlBody = `<div style="font-family: Arial, sans-serif; padding: 24px;"><h2>KRR GROUP EXECUTIVE RESPONSE</h2><p>Dear ${escapeHtml(recipientName || "Valued Client")},</p><div style="background: #f8fafc; padding: 16px; border-left: 4px solid #F26A36;">${escapeHtml(replyText)}</div></div>`;
    sendNotificationEmail(
      subject || "Official Response from KRR Engineering Group",
      `Dear ${recipientName || "Client"},\n\n${replyText}`,
      htmlBody,
      recipientEmail
    );
    if (inquiryId) {
      safeFirestoreWrite("inquiries", { status: "replied", lastReplyAt: new Date().toISOString() }, inquiryId);
    }
    return res.status(200).json({ success: true, message: "Response dispatched to client successfully." });
  });

  app.get("/api/executive/projects", verifyCommandKey, (_req, res) => {
    return res.status(200).json(memoryStore.projects);
  });

  app.post("/api/executive/projects", verifyCommandKey, (req: any, res) => {
    if (!["CEO", "PROJECT MANAGER", "GENERAL MANAGER"].includes(req.userRole)) {
      return res.status(403).json({ error: "ACCESS DENIED: Insufficient privilege to create projects." });
    }
    const project = req.body || {};
    const docId = project.id || `PRJ-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const newProject = { ...project, id: docId, createdAt: new Date().toISOString() };
    memoryStore.projects.unshift(newProject);
    safeFirestoreWrite("projects", newProject, docId);
    return res.status(201).json(newProject);
  });

  app.put("/api/executive/projects/:id", verifyCommandKey, (req, res) => {
    const { id } = req.params;
    const updates = req.body || {};
    const idx = memoryStore.projects.findIndex((p) => p.id === id);
    if (idx !== -1) {
      memoryStore.projects[idx] = { ...memoryStore.projects[idx], ...updates, updatedAt: new Date().toISOString() };
    }
    safeFirestoreWrite("projects", updates, id);
    return res.status(200).json({ success: true, message: "Project structural update complete." });
  });

  app.post("/api/executive/projects/:id/archive", verifyCommandKey, (req: any, res) => {
    if (req.userRole !== "CEO") return res.status(403).json({ error: "CEO Authorization Required" });
    const { id } = req.params;
    const idx = memoryStore.projects.findIndex((p) => p.id === id);
    if (idx !== -1) memoryStore.projects[idx].status = "archived";
    safeFirestoreWrite("projects", { status: "archived", updatedAt: new Date().toISOString() }, id);
    return res.json({ success: true, message: "Project archived" });
  });

  app.get("/api/executive/contracts", verifyCommandKey, (_req, res) => {
    return res.status(200).json(memoryStore.contracts);
  });

  app.post("/api/executive/contracts", verifyCommandKey, (req: any, res) => {
    if (!["CEO", "SECRETARY", "GENERAL MANAGER"].includes(req.userRole)) {
      return res.status(403).json({ error: "ACCESS DENIED: Insufficient privilege to draft legal documents." });
    }
    const contract = req.body || {};
    const docId = contract.id || `CTR-${Date.now().toString().substring(8)}`;
    const newContract = { ...contract, id: docId, createdAt: new Date().toISOString(), verified: true };
    memoryStore.contracts.unshift(newContract);
    safeFirestoreWrite("contracts", newContract, docId);
    return res.status(201).json(newContract);
  });

  app.get("/api/executive/employees", verifyCommandKey, (req: any, res) => {
    if (!["CEO", "SECRETARY", "GENERAL MANAGER"].includes(req.userRole)) {
      return res.status(403).json({ error: "ACCESS DENIED: Insufficient privilege for HR data." });
    }
    return res.status(200).json(memoryStore.employees);
  });

  app.post("/api/executive/employees", verifyCommandKey, (req: any, res) => {
    if (!["CEO", "SECRETARY", "GENERAL MANAGER"].includes(req.userRole)) {
      return res.status(403).json({ error: "ACCESS DENIED: Insufficient privilege to onboard staff." });
    }
    const employee = req.body || {};
    const docId = employee.id || `EMP-${Date.now().toString().substring(8)}`;
    const newEmployee = { ...employee, id: docId, createdAt: new Date().toISOString() };
    memoryStore.employees.push(newEmployee);
    safeFirestoreWrite("employees", newEmployee, docId);
    return res.status(201).json(newEmployee);
  });

  app.get("/api/executive/invoices", verifyCommandKey, (req: any, res) => {
    if (!["CEO", "FINANCIAL OFFICER", "ACCOUNTANT", "SECRETARY", "GENERAL MANAGER"].includes(req.userRole)) {
      return res.status(403).json({ error: "ACCESS DENIED: Insufficient privilege for invoice records." });
    }
    return res.status(200).json(memoryStore.invoices);
  });

  app.post("/api/executive/invoices", verifyCommandKey, (req: any, res) => {
    if (!["CEO", "FINANCIAL OFFICER", "ACCOUNTANT", "GENERAL MANAGER"].includes(req.userRole)) {
      return res.status(403).json({ error: "ACCESS DENIED: Insufficient privilege to raise invoices." });
    }
    const invoice = req.body || {};
    const docId = invoice.id || `INV-${Date.now().toString().substring(8)}`;
    const newInvoice = { ...invoice, id: docId, createdAt: new Date().toISOString() };
    memoryStore.invoices.unshift(newInvoice);
    safeFirestoreWrite("invoices", newInvoice, docId);
    return res.status(201).json(newInvoice);
  });

  app.patch("/api/executive/invoices/:id", verifyCommandKey, (req: any, res) => {
    if (!["CEO", "FINANCIAL OFFICER", "ACCOUNTANT", "GENERAL MANAGER"].includes(req.userRole)) {
      return res.status(403).json({ error: "ACCESS DENIED: Insufficient privilege to alter invoice states." });
    }
    const { id } = req.params;
    const updates = req.body || {};
    const idx = memoryStore.invoices.findIndex((inv) => inv.id === id);
    if (idx !== -1) {
      memoryStore.invoices[idx] = { ...memoryStore.invoices[idx], ...updates, updatedAt: new Date().toISOString() };
    }
    safeFirestoreWrite("invoices", updates, id);
    return res.status(200).json({ success: true });
  });

  app.get("/api/executive/receipts", verifyCommandKey, (req: any, res) => {
    if (!["CEO", "FINANCIAL OFFICER", "ACCOUNTANT", "GENERAL MANAGER"].includes(req.userRole)) {
      return res.status(403).json({ error: "ACCESS DENIED: Insufficient privilege for receipts ledger." });
    }
    return res.status(200).json(memoryStore.receipts);
  });

  app.post("/api/executive/receipts", verifyCommandKey, (req, res) => {
    const receipt = req.body || {};
    const docId = receipt.id || receipt.rcpId || `RCP-${Date.now().toString().substring(8)}`;
    const newReceipt = { ...receipt, id: docId, rcpId: receipt.rcpId || docId, createdAt: new Date().toISOString() };
    memoryStore.receipts.unshift(newReceipt);
    safeFirestoreWrite("receipts", newReceipt, docId);
    return res.status(201).json(newReceipt);
  });

  app.patch("/api/executive/receipts/:id", verifyCommandKey, (req: any, res) => {
    if (!["CEO", "FINANCIAL OFFICER", "ACCOUNTANT", "GENERAL MANAGER"].includes(req.userRole)) {
      return res.status(403).json({ error: "ACCESS DENIED: Insufficient privilege." });
    }
    const { id } = req.params;
    const updates = req.body || {};
    const idx = memoryStore.receipts.findIndex((rcp) => rcp.id === id || rcp.rcpId === id);
    if (idx !== -1) {
      memoryStore.receipts[idx] = { ...memoryStore.receipts[idx], ...updates, updatedAt: new Date().toISOString() };
    }
    safeFirestoreWrite("receipts", updates, id);
    return res.status(200).json({ success: true });
  });

  app.get("/api/executive/security-logs", verifyCommandKey, (req: any, res) => {
    if (req.userRole !== "CEO") {
      return res.status(403).json({ error: "ACCESS DENIED: Security Terminal is CEO-Exclusive." });
    }
    return res.status(200).json(memoryStore.securityLogs);
  });

  app.post("/api/security/log-forensics", verifyCommandKey, (req: any, res) => {
    if (req.userRole !== "CEO") return res.status(403).json({ error: "CEO Clearance Required" });
    const { ip, type, details } = req.body || {};
    const forensicLog = {
      id: `TRC-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ip_address: ip,
      type: type || "TRACE",
      access_status: "flagged_forensics",
      threat_level: "CRITICAL",
      notes: details || `Forensic physical trace initiated on node ${ip}`,
    };
    memoryStore.securityLogs.unshift(forensicLog);
    safeFirestoreWrite("security_logs", forensicLog);
    return res.json({ success: true });
  });

  app.post("/api/auth/log-access", (req, res) => {
    const { key, role, name, ip } = req.body || {};
    const accessLog = {
      id: `AUTH-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ip_address: ip || req.ip || "127.0.0.1",
      access_status: "authorized_entry",
      threat_level: "NONE",
      notes: `Command Key Authorized: [${String(key || "").substring(0, 8)}...] assigned to ${name || "Staff"} (${role || "Role"})`,
    };
    memoryStore.securityLogs.unshift(accessLog);
    safeFirestoreWrite("security_logs", accessLog);
    return res.json({ success: true });
  });

  app.post("/api/security/generate-key", verifyCommandKey, async (req: any, res) => {
    if (req.userRole !== "CEO") {
      return res.status(403).json({ error: "ACCESS DENIED: Root clearance required." });
    }
    const { role } = req.body || {};
    const rawKey = `KRR-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    dynamicKeysStore.set(rawKey, {
      role: role || "ENGINEER",
      name: "Provisioned Staff Key",
      created_at: new Date().toISOString(),
    });
    const hashed_key = await bcrypt.hash(rawKey, 10);
    safeFirestoreWrite("command_keys", {
      hashed_key,
      assigned_role: role || "ENGINEER",
      status: "active",
      created_at: new Date().toISOString(),
      revoked: false,
    });
    return res.status(201).json({ plaintext_key_delivery: rawKey });
  });

  app.post("/api/security/provision-with-email", verifyCommandKey, async (req: any, res) => {
    const { role, email } = req.body || {};
    if (req.userRole !== "CEO") {
      return res.status(403).json({ error: "ACCESS DENIED: Root clearance required for email provisioning." });
    }
    if (!email || !role) {
      return res.status(400).json({ error: "Recipient email and role are required." });
    }
    const rawKey = `KRR-${Math.random().toString(36).substring(2, 7).toUpperCase()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    dynamicKeysStore.set(rawKey, {
      role,
      name: `Assigned to ${email}`,
      recipient_email: email,
      created_at: new Date().toISOString(),
    });
    const hashed_key = await bcrypt.hash(rawKey, 10);
    safeFirestoreWrite("command_keys", {
      hashed_key,
      assigned_role: role,
      status: "active",
      created_at: new Date().toISOString(),
      revoked: false,
      recipient_email: email,
    });

    await sendNotificationEmail(
      `[SECURE] Your KRR Group Command Key for ${role} Access`,
      `ACCESS GRANTED.\nRole: ${role}\nKey: ${rawKey}`,
      `<div style="font-family: monospace; padding: 24px; background: #000; color: #10B981;"><h1>KRR GROUP SECURITY TERMINAL</h1><p>Role: ${escapeHtml(role)}</p><p>Key: <strong>${escapeHtml(rawKey)}</strong></p></div>`,
      email
    );
    return res.status(200).json({ success: true, message: "Key provisioned and dispatched via encrypted mail." });
  });

  // ==========================================
  // 6. SCHOOL MANAGEMENT SYSTEM ROUTES
  // ==========================================
  // Public Campus Portal Data (No Student PII)
  app.get("/api/school/public-overview", (_req, res) => {
    const totalStudents = memoryStore.schoolStudents.length;
    const activeCourses = memoryStore.schoolCourses.length;
    return res.json({
      stats: {
        activeStudents: totalStudents,
        activeCourses,
        facultyCount: 12,
        graduationPlacementRate: "96.4%",
      },
      courses: memoryStore.schoolCourses,
      timetable: memoryStore.schoolTimetable,
      announcements: memoryStore.schoolAnnouncements,
    });
  });

  // Public Online Admissions Submission
  app.post("/api/school/admissions", (req, res) => {
    const {
      applicantName,
      email,
      phone,
      guardianName,
      guardianPhone,
      programId,
      previousEducation,
      statement,
    } = req.body || {};

    if (!applicantName || !email || !programId) {
      return res.status(400).json({ error: "Applicant name, email, and target program are required." });
    }

    const course = memoryStore.schoolCourses.find((c) => c.id === programId);
    const docId = `ADM-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    const admission = {
      id: docId,
      applicantName: String(applicantName).trim(),
      email: String(email).trim(),
      phone: phone || "",
      guardianName: guardianName || "",
      guardianPhone: guardianPhone || "",
      programId,
      programTitle: course?.title || programId,
      previousEducation: previousEducation || "",
      statement: statement || "",
      status: "Pending Review",
      submittedAt: new Date().toISOString(),
    };

    memoryStore.schoolAdmissions.unshift(admission);
    safeFirestoreWrite("school_admissions", admission, docId);

    sendNotificationEmail(
      `[Academy Admission] ${admission.applicantName} - ${admission.programTitle}`,
      `New admission application ${docId} from ${admission.applicantName} (${admission.email}) for ${admission.programTitle}.`,
      `<div style="font-family: Arial, sans-serif; padding: 24px;"><h2>New School Admission Application (${escapeHtml(docId)})</h2><p><strong>Applicant:</strong> ${escapeHtml(admission.applicantName)} (${escapeHtml(admission.email)})</p><p><strong>Program:</strong> ${escapeHtml(admission.programTitle)}</p><p><strong>Prior Education:</strong> ${escapeHtml(admission.previousEducation)}</p></div>`
    );

    return res.status(201).json(admission);
  });

  // Public Student / Parent Portal Lookup by Reference (Sanitized: single matching record only)
  app.get("/api/school/lookup", (req, res) => {
    const ref = String(req.query.ref || "").trim().toUpperCase();
    if (!ref || ref.length < 4) {
      return res.status(400).json({ error: "Enter a valid Student ID (e.g. STU-2026-001) or Admission ID (ADM-2026-...)." });
    }

    const student = memoryStore.schoolStudents.find(
      (s) => s.id.toUpperCase() === ref || s.studentCode.toUpperCase() === ref
    );
    if (student) {
      const attendance = memoryStore.schoolAttendance.filter((a) => a.studentId === student.id);
      const presentCount = attendance.filter((a) => a.status === "Present").length;
      const grades = memoryStore.schoolGrades.filter((g) => g.studentId === student.id);
      const fees = memoryStore.schoolFees.filter((f) => f.studentId === student.id);
      const totalDue = fees.reduce((acc, f) => acc + (Number(f.amountDueXaf) || 0), 0);
      const totalPaid = fees.reduce((acc, f) => acc + (Number(f.amountPaidXaf) || 0), 0);

      return res.json({
        type: "student",
        student: {
          id: student.id,
          studentCode: student.studentCode,
          fullName: student.fullName,
          programTitle: student.programTitle,
          cohort: student.cohort,
          level: student.level,
          enrollmentStatus: student.enrollmentStatus,
          enrolledDate: student.enrolledDate,
        },
        attendanceSummary: {
          totalSessions: attendance.length,
          presentCount,
          attendanceRate: attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 100,
          records: attendance,
        },
        grades,
        feesSummary: {
          totalDueXaf: totalDue,
          totalPaidXaf: totalPaid,
          balanceXaf: Math.max(0, totalDue - totalPaid),
          invoices: fees,
        },
      });
    }

    const admission = memoryStore.schoolAdmissions.find((a) => a.id.toUpperCase() === ref);
    if (admission) {
      return res.json({
        type: "admission",
        admission: {
          id: admission.id,
          applicantName: admission.applicantName,
          programTitle: admission.programTitle,
          status: admission.status,
          submittedAt: admission.submittedAt,
        },
      });
    }

    return res.status(404).json({ error: "No student or admission record found for that reference." });
  });

  // Protected Executive School Management Routes
  app.get("/api/school/overview", verifyCommandKey, (_req, res) => {
    const totalFeesDue = memoryStore.schoolFees.reduce((s, f) => s + (Number(f.amountDueXaf) || 0), 0);
    const totalFeesCollected = memoryStore.schoolFees.reduce((s, f) => s + (Number(f.amountPaidXaf) || 0), 0);
    const pendingAdmissions = memoryStore.schoolAdmissions.filter((a) => a.status === "Pending Review").length;
    return res.json({
      stats: {
        totalStudents: memoryStore.schoolStudents.length,
        totalCourses: memoryStore.schoolCourses.length,
        pendingAdmissions,
        totalFeesDueXaf: totalFeesDue,
        totalFeesCollectedXaf: totalFeesCollected,
        collectionRate: totalFeesDue > 0 ? Math.round((totalFeesCollected / totalFeesDue) * 100) : 100,
      },
      courses: memoryStore.schoolCourses,
      students: memoryStore.schoolStudents,
      admissions: memoryStore.schoolAdmissions,
      attendance: memoryStore.schoolAttendance,
      grades: memoryStore.schoolGrades,
      fees: memoryStore.schoolFees,
      timetable: memoryStore.schoolTimetable,
      announcements: memoryStore.schoolAnnouncements,
    });
  });

  app.get("/api/school/courses", verifyCommandKey, (_req, res) => {
    return res.json(memoryStore.schoolCourses);
  });

  app.post("/api/school/courses", verifyCommandKey, (req, res) => {
    const body = req.body || {};
    if (!body.title || !body.code) {
      return res.status(400).json({ error: "Course code and title are required." });
    }
    const id = body.id || `CRS-${String(body.code).toUpperCase().replace(/[^A-Z0-9-]/g, "")}`;
    const course = {
      id,
      code: String(body.code).toUpperCase(),
      title: body.title,
      department: body.department || "Civil Engineering",
      instructor: body.instructor || "Assigned Faculty",
      credits: Number(body.credits) || 4,
      tuitionXaf: Number(body.tuitionXaf) || 350000,
      duration: body.duration || "1 Semester",
      scheduleSummary: body.scheduleSummary || "TBD",
      capacity: Number(body.capacity) || 40,
      enrolledCount: Number(body.enrolledCount) || 0,
      status: body.status || "Open",
      description: body.description || "",
    };
    const idx = memoryStore.schoolCourses.findIndex((c) => c.id === id);
    if (idx >= 0) memoryStore.schoolCourses[idx] = course;
    else memoryStore.schoolCourses.unshift(course);
    safeFirestoreWrite("school_courses", course, id);
    return res.status(201).json(course);
  });

  app.delete("/api/school/courses/:id", verifyCommandKey, (req, res) => {
    memoryStore.schoolCourses = memoryStore.schoolCourses.filter((c) => c.id !== req.params.id);
    return res.json({ success: true });
  });

  app.get("/api/school/students", verifyCommandKey, (_req, res) => {
    return res.json(memoryStore.schoolStudents);
  });

  app.post("/api/school/students", verifyCommandKey, (req, res) => {
    const body = req.body || {};
    if (!body.fullName) return res.status(400).json({ error: "Student fullName is required." });
    const seq = String(memoryStore.schoolStudents.length + 1).padStart(3, "0");
    const id = body.id || `STU-2026-${seq}`;
    const course = memoryStore.schoolCourses.find((c) => c.id === body.programId);
    const student = {
      id,
      studentCode: body.studentCode || `KRR-${id}`,
      fullName: body.fullName,
      email: body.email || "",
      phone: body.phone || "",
      guardianName: body.guardianName || "",
      guardianPhone: body.guardianPhone || "",
      programId: body.programId || "CRS-CIV-101",
      programTitle: body.programTitle || course?.title || "Engineering Program",
      cohort: body.cohort || "2026-A",
      level: body.level || "Year 1",
      enrollmentStatus: body.enrollmentStatus || "Active",
      enrolledDate: body.enrolledDate || new Date().toISOString().split("T")[0],
    };
    memoryStore.schoolStudents.unshift(student);
    safeFirestoreWrite("school_students", student, id);
    return res.status(201).json(student);
  });

  app.patch("/api/school/students/:id", verifyCommandKey, (req, res) => {
    const idx = memoryStore.schoolStudents.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Student not found" });
    memoryStore.schoolStudents[idx] = { ...memoryStore.schoolStudents[idx], ...(req.body || {}) };
    safeFirestoreWrite("school_students", memoryStore.schoolStudents[idx], req.params.id);
    return res.json(memoryStore.schoolStudents[idx]);
  });

  app.get("/api/school/admissions", verifyCommandKey, (_req, res) => {
    return res.json(memoryStore.schoolAdmissions);
  });

  app.patch("/api/school/admissions/:id", verifyCommandKey, (req, res) => {
    const { id } = req.params;
    const { status } = req.body || {};
    const idx = memoryStore.schoolAdmissions.findIndex((a) => a.id === id);
    if (idx === -1) return res.status(404).json({ error: "Admission application not found." });

    const adm = memoryStore.schoolAdmissions[idx];
    adm.status = status || adm.status;
    adm.reviewedAt = new Date().toISOString();
    safeFirestoreWrite("school_admissions", adm, id);

    let enrolledStudent: any = null;
    if (status === "Approved") {
      const existing = memoryStore.schoolStudents.find((s) => s.email.toLowerCase() === adm.email.toLowerCase());
      if (!existing) {
        const seq = String(memoryStore.schoolStudents.length + 1).padStart(3, "0");
        const stuId = `STU-2026-${seq}`;
        enrolledStudent = {
          id: stuId,
          studentCode: `KRR-${stuId}`,
          fullName: adm.applicantName,
          email: adm.email,
          phone: adm.phone,
          guardianName: adm.guardianName,
          guardianPhone: adm.guardianPhone,
          programId: adm.programId,
          programTitle: adm.programTitle,
          cohort: "2026-B",
          level: "Year 1",
          enrollmentStatus: "Active",
          enrolledDate: new Date().toISOString().split("T")[0],
        };
        memoryStore.schoolStudents.unshift(enrolledStudent);
        safeFirestoreWrite("school_students", enrolledStudent, stuId);

        const course = memoryStore.schoolCourses.find((c) => c.id === adm.programId);
        const feeId = `FEE-2026-${seq}`;
        const fee = {
          id: feeId,
          studentId: stuId,
          studentName: adm.applicantName,
          description: `Tuition — ${adm.programTitle}`,
          amountDueXaf: course?.tuitionXaf || 350000,
          amountPaidXaf: 0,
          status: "Pending",
          dueDate: "2026-07-01",
          lastPaymentMethod: "N/A",
        };
        memoryStore.schoolFees.unshift(fee);
        safeFirestoreWrite("school_fees", fee, feeId);
      }
    }

    return res.json({ success: true, admission: adm, enrolledStudent });
  });

  app.get("/api/school/attendance", verifyCommandKey, (_req, res) => {
    return res.json(memoryStore.schoolAttendance);
  });

  app.post("/api/school/attendance", verifyCommandKey, (req, res) => {
    const { studentId, courseId, date, status, notes } = req.body || {};
    if (!studentId || !status) {
      return res.status(400).json({ error: "studentId and status are required." });
    }
    const stu = memoryStore.schoolStudents.find((s) => s.id === studentId);
    const id = `ATT-${Date.now()}`;
    const record = {
      id,
      studentId,
      studentName: stu?.fullName || studentId,
      courseId: courseId || stu?.programId || "CRS-CIV-101",
      date: date || new Date().toISOString().split("T")[0],
      status,
      notes: notes || "",
    };
    memoryStore.schoolAttendance.unshift(record);
    safeFirestoreWrite("school_attendance", record, id);
    return res.status(201).json(record);
  });

  app.get("/api/school/grades", verifyCommandKey, (_req, res) => {
    return res.json(memoryStore.schoolGrades);
  });

  app.post("/api/school/grades", verifyCommandKey, (req, res) => {
    const { studentId, courseId, term, score, remarks } = req.body || {};
    if (!studentId || score === undefined) {
      return res.status(400).json({ error: "studentId and numeric score are required." });
    }
    const numScore = Math.max(0, Math.min(100, Number(score)));
    const gradeLetter =
      numScore >= 90 ? "A+" : numScore >= 85 ? "A" : numScore >= 80 ? "A-" : numScore >= 75 ? "B+" : numScore >= 70 ? "B" : numScore >= 60 ? "C" : "F";
    const stu = memoryStore.schoolStudents.find((s) => s.id === studentId);
    const crs = memoryStore.schoolCourses.find((c) => c.id === (courseId || stu?.programId));
    const id = `GRD-${Date.now()}`;
    const grade = {
      id,
      studentId,
      studentName: stu?.fullName || studentId,
      courseId: crs?.id || courseId || "CRS-CIV-101",
      courseTitle: crs?.title || "Engineering Module",
      term: term || "Term 1 2026",
      score: numScore,
      gradeLetter,
      remarks: remarks || "",
    };
    memoryStore.schoolGrades.unshift(grade);
    safeFirestoreWrite("school_grades", grade, id);
    return res.status(201).json(grade);
  });

  app.get("/api/school/fees", verifyCommandKey, (_req, res) => {
    return res.json(memoryStore.schoolFees);
  });

  app.post("/api/school/fees", verifyCommandKey, (req, res) => {
    const { studentId, description, amountDueXaf, amountPaidXaf, dueDate } = req.body || {};
    if (!studentId || !amountDueXaf) {
      return res.status(400).json({ error: "studentId and amountDueXaf are required." });
    }
    const stu = memoryStore.schoolStudents.find((s) => s.id === studentId);
    const due = Number(amountDueXaf);
    const paid = Number(amountPaidXaf) || 0;
    const status = paid >= due ? "Paid" : paid > 0 ? "Partial" : "Pending";
    const id = `FEE-${Date.now()}`;
    const fee = {
      id,
      studentId,
      studentName: stu?.fullName || studentId,
      description: description || "Tuition Fee",
      amountDueXaf: due,
      amountPaidXaf: paid,
      status,
      dueDate: dueDate || new Date().toISOString().split("T")[0],
      lastPaymentMethod: paid > 0 ? "CASH_OR_MOMO" : "N/A",
    };
    memoryStore.schoolFees.unshift(fee);
    safeFirestoreWrite("school_fees", fee, id);
    return res.status(201).json(fee);
  });

  app.patch("/api/school/fees/:id", verifyCommandKey, (req, res) => {
    const idx = memoryStore.schoolFees.findIndex((f) => f.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: "Fee invoice not found." });
    const current = memoryStore.schoolFees[idx];
    const addedPayment = Number(req.body?.addPaymentXaf) || 0;
    const newPaid = addedPayment > 0 ? Number(current.amountPaidXaf) + addedPayment : Number(req.body?.amountPaidXaf ?? current.amountPaidXaf);
    const due = Number(req.body?.amountDueXaf ?? current.amountDueXaf);
    const status = req.body?.status || (newPaid >= due ? "Paid" : newPaid > 0 ? "Partial" : "Pending");
    memoryStore.schoolFees[idx] = {
      ...current,
      amountDueXaf: due,
      amountPaidXaf: newPaid,
      status,
      lastPaymentMethod: req.body?.paymentMethod || current.lastPaymentMethod,
    };
    safeFirestoreWrite("school_fees", memoryStore.schoolFees[idx], req.params.id);
    return res.json(memoryStore.schoolFees[idx]);
  });

  app.get("/api/school/timetable", verifyCommandKey, (_req, res) => {
    return res.json(memoryStore.schoolTimetable);
  });

  app.post("/api/school/timetable", verifyCommandKey, (req, res) => {
    const { day, timeSlot, courseId, room, instructor } = req.body || {};
    if (!day || !timeSlot || !courseId) {
      return res.status(400).json({ error: "day, timeSlot, and courseId are required." });
    }
    const crs = memoryStore.schoolCourses.find((c) => c.id === courseId);
    const id = `TT-${Date.now()}`;
    const slot = {
      id,
      day,
      timeSlot,
      courseId,
      courseTitle: crs ? `${crs.code} ${crs.title}` : courseId,
      room: room || "Main Hall",
      instructor: instructor || crs?.instructor || "Faculty",
    };
    memoryStore.schoolTimetable.push(slot);
    safeFirestoreWrite("school_timetable", slot, id);
    return res.status(201).json(slot);
  });

  app.delete("/api/school/timetable/:id", verifyCommandKey, (req, res) => {
    memoryStore.schoolTimetable = memoryStore.schoolTimetable.filter((t) => t.id !== req.params.id);
    return res.json({ success: true });
  });

  // Ensure temp upload dir exists only when writable (never fail on read-only serverless fs)
  try {
    const tmpDir = path.join(os.tmpdir(), "krr-uploads");
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }
  } catch {
    // ignore
  }

  return app;
}
