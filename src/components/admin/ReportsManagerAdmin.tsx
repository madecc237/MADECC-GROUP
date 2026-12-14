import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, 
  Download, 
  Upload, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck,
  Search,
  Filter
} from 'lucide-react';
import { db } from '../../services/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { uploadConstructionFile } from '../../services/api';
import { jsPDF } from 'jspdf';
import { MediaUploadPreview } from './MediaUploadPreview';

interface EngineeringReport {
  id: string;
  title: string;
  reportType: 'Geotechnical Soil Audit' | 'Structural Integrity Log' | 'Site Safety & QA Audit' | 'Monthly Executive Progress' | 'FIDIC Milestone Certification';
  project: string;
  author: string;
  date: string;
  status: 'APPROVED' | 'DRAFT' | 'PENDING_REVIEW';
  summary: string;
  fileUrl?: string;
  fileName?: string;
}

const INITIAL_REPORTS: EngineeringReport[] = [
  {
    id: 'rep-1',
    title: 'Bastos Tower Phase II - Geotechnical Borehole & Piling Load Test',
    reportType: 'Geotechnical Soil Audit',
    project: 'Bastos Twin Commercial Tower',
    author: 'Jean-Paul Ndi (Principal Structural Eng)',
    date: '2026-05-18',
    status: 'APPROVED',
    summary: 'Borehole SPT testing confirms allowable bearing capacity of 450 kN/m² at 18.5m depth. Bored piles successfully load-tested to 150% working load.'
  },
  {
    id: 'rep-2',
    title: 'Yaoundé-Douala Expressway Overpass - Post-Tensioned Concrete Slump & Curing Log',
    reportType: 'Structural Integrity Log',
    project: 'National Highway Paving & Bridges',
    author: 'Bonaventure Kalou (Field Ops Director)',
    date: '2026-05-14',
    status: 'APPROVED',
    summary: '28-day concrete cube compressive test yielded 48.2 MPa (spec: C35/45). Post-tensioning tendon elongation within 3.2% of design calculation.'
  },
  {
    id: 'rep-3',
    title: 'Kribi Maritime Logistics Terminal - ISO 45001 Site Safety & Zero-Harm Audit',
    reportType: 'Site Safety & QA Audit',
    project: 'Kribi Deep Sea Port Logistics Hub',
    author: 'QA/HSE Officer M. Fouda',
    date: '2026-05-10',
    status: 'APPROVED',
    summary: 'Zero lost-time injuries (LTI) recorded over 120,000 man-hours. All heavy tower cranes and rigging lines re-certified by Bureau Veritas.'
  }
];

export const ReportsManagerAdmin: React.FC = () => {
  const [reports, setReports] = useState<EngineeringReport[]>(INITIAL_REPORTS);
  const [filterType, setFilterType] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [newReport, setNewReport] = useState({
    title: '',
    reportType: 'Structural Integrity Log' as EngineeringReport['reportType'],
    project: 'Bastos Twin Commercial Tower',
    author: 'Chief Engineering Desk',
    status: 'APPROVED' as EngineeringReport['status'],
    summary: '',
    fileUrl: '',
    fileName: ''
  });

  useEffect(() => {
    try {
      const q = query(collection(db, 'reports'), orderBy('createdAt', 'desc'));
      const unsub = onSnapshot(q, (snap) => {
        if (!snap.empty) {
          const list: EngineeringReport[] = [];
          snap.forEach(d => list.push({ id: d.id, ...d.data() } as EngineeringReport));
          setReports(list);
        }
      }, (err) => console.warn('Using local initial reports:', err));
      return () => unsub();
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadConstructionFile(file, 'reports');
      setNewReport(prev => ({ ...prev, fileUrl: res.downloadUrl, fileName: res.fileName }));
    } catch (err) {
      console.error(err);
      alert('Failed to upload report file.');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const item = {
        ...newReport,
        date: new Date().toISOString().split('T')[0],
        createdAt: serverTimestamp()
      };
      await addDoc(collection(db, 'reports'), item);
      setIsAdding(false);
      setNewReport({
        title: '',
        reportType: 'Structural Integrity Log',
        project: 'Bastos Twin Commercial Tower',
        author: 'Chief Engineering Desk',
        status: 'APPROVED',
        summary: '',
        fileUrl: '',
        fileName: ''
      });
    } catch (err) {
      console.error(err);
      alert('Failed to create report.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this engineering report?')) return;
    try {
      await deleteDoc(doc(db, 'reports', id));
      setReports(reports.filter(r => r.id !== id));
    } catch (e) {
      setReports(reports.filter(r => r.id !== id));
    }
  };

  const handleExportPDF = (rep: EngineeringReport) => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(242, 106, 54);
    doc.text('KRR GROUP - TECHNICAL ENGINEERING REPORT', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Type: ${rep.reportType}`, 14, 28);
    doc.text(`Project: ${rep.project}`, 14, 34);
    doc.text(`Author / Officer: ${rep.author}`, 14, 40);
    doc.text(`Date of Audit: ${rep.date}`, 14, 46);
    doc.text(`Status: ${rep.status}`, 14, 52);

    doc.setDrawColor(200, 200, 200);
    doc.line(14, 56, 196, 56);

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(rep.title, 14, 66);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const splitSummary = doc.splitTextToSize(rep.summary, 180);
    doc.text(splitSummary, 14, 76);

    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.text('Certified by KRR Group Engineering HQ, Mbankolo, Yaoundé, Cameroon • FIDIC Standard', 14, 280);

    doc.save(`Report_${rep.id}.pdf`);
  };

  const filtered = reports.filter(r => {
    const matchType = filterType === 'ALL' || r.reportType === filterType;
    const matchSearch = r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.project.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.summary.toLowerCase().includes(searchTerm.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="text-[#F26A36]" size={24} />
            <h2 className="text-xl font-black uppercase text-slate-900 dark:text-white">
              Engineering & Geotechnical Reports Manager
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Structural audit dossiers, soil borehole certifications, and milestone QA logs.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-4 py-2.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl hover:bg-[#ff7b4b] flex items-center gap-1.5 shadow-md shadow-[#F26A36]/20"
        >
          <Plus size={15} /> {isAdding ? 'Cancel Form' : 'Generate New Report'}
        </button>
      </div>

      {/* New Report Form */}
      {isAdding && (
        <form onSubmit={handleCreateReport} className="bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37] space-y-4 animate-in fade-in">
          <h3 className="text-sm font-black uppercase text-slate-900 dark:text-white">File New Technical Report</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Report Title *</label>
              <input
                type="text"
                required
                value={newReport.title}
                onChange={(e) => setNewReport({ ...newReport, title: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="e.g. Pile Load Test Bastos"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Report Classification</label>
              <select
                value={newReport.reportType}
                onChange={(e) => setNewReport({ ...newReport, reportType: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="Geotechnical Soil Audit">Geotechnical Soil Audit</option>
                <option value="Structural Integrity Log">Structural Integrity Log</option>
                <option value="Site Safety & QA Audit">Site Safety & QA Audit</option>
                <option value="Monthly Executive Progress">Monthly Executive Progress</option>
                <option value="FIDIC Milestone Certification">FIDIC Milestone Certification</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Affiliated Project</label>
              <input
                type="text"
                value={newReport.project}
                onChange={(e) => setNewReport({ ...newReport, project: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Executive Summary & Observations *</label>
            <textarea
              rows={3}
              required
              value={newReport.summary}
              onChange={(e) => setNewReport({ ...newReport, summary: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              placeholder="State test findings, concrete compressive strength, load deflection values..."
            />
          </div>

          <div>
            <MediaUploadPreview
              label="Attach Technical PDF Dossier / Engineering Certification / Data Sheet"
              sublabel="Upload PDF or documentation file with instant preview and download verification"
              value={newReport.fileUrl || ''}
              folder="reports"
              accept=".pdf,.doc,.docx,.xlsx,image/*"
              aspectRatio="wide"
              onChange={(url, name) => setNewReport({ ...newReport, fileUrl: url, fileName: name })}
              onRemove={() => setNewReport({ ...newReport, fileUrl: '', fileName: '' })}
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl hover:bg-[#ff7b4b] shadow-lg shadow-[#F26A36]/20"
            >
              Save Report to Registry
            </button>
          </div>
        </form>
      )}

      {/* Reports Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((r) => (
          <div key={r.id} className="bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37] flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-[10px] font-black uppercase text-[#F26A36] bg-[#F26A36]/10 px-2 py-0.5 rounded">
                  {r.reportType}
                </span>
                <span className="text-[10px] font-bold text-slate-400">{r.date}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">{r.title}</h3>
              <p className="text-xs font-medium text-slate-500 mb-3">{r.project} • {r.author}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed mb-4">
                {r.summary}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[#262B37] flex items-center justify-between">
              <button
                onClick={() => handleExportPDF(r)}
                className="text-xs font-bold text-[#F26A36] hover:underline flex items-center gap-1"
              >
                <Download size={13} /> Export PDF
              </button>
              <button
                onClick={() => handleDelete(r.id)}
                className="text-slate-400 hover:text-rose-500 text-xs"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
