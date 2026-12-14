import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Calendar, 
  Clock, 
  User, 
  CheckCircle2, 
  XCircle, 
  Mail, 
  Phone, 
  Video, 
  Building2, 
  MapPin, 
  Download, 
  Filter, 
  Plus,
  FileText
} from 'lucide-react';
import { db } from '../../services/firebase';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';

interface Consultation {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  format: string;
  topic: string;
  engineerName: string;
  scheduledDate: string;
  scheduledTime: string;
  siteAddress?: string;
  notes?: string;
  status: 'PENDING_CONFIRMATION' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  submittedAt?: string;
}

export const AppointmentHandlerAdmin: React.FC = () => {
  const [appointments, setAppointments] = useState<Consultation[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const q = query(collection(db, 'consultations'), orderBy('submittedAt', 'desc'));
      const unsub = onSnapshot(q, (snapshot) => {
        const list: Consultation[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as Consultation);
        });
        setAppointments(list);
        setLoading(false);
      }, (err) => {
        console.warn('Fallback appointments snapshot:', err);
        setLoading(false);
      });
      return () => unsub();
    } catch (e) {
      setLoading(false);
    }
  }, []);

  const handleUpdateStatus = async (id: string, newStatus: Consultation['status']) => {
    try {
      await updateDoc(doc(db, 'consultations', id), {
        status: newStatus,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
      alert('Failed to update appointment status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this appointment?')) return;
    try {
      await deleteDoc(doc(db, 'consultations', id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Client Name,Email,Phone,Format,Topic,Engineer,Date,Time,Status\n'];
    const rows = appointments.map(a => 
      `"${a.fullName}","${a.email}","${a.phone}","${a.format}","${a.topic}","${a.engineerName}","${a.scheduledDate}","${a.scheduledTime}","${a.status}"\n`
    );
    const blob = new Blob([headers.concat(rows).join('')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `KRR_Consultations_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const filtered = appointments.filter(a => {
    const matchStatus = filterStatus === 'ALL' || a.status === filterStatus;
    const matchSearch = a.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.topic?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="text-[#F26A36]" size={24} />
            <h2 className="text-xl font-black uppercase text-slate-900 dark:text-white">
              Engineering Appointment Handler
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Review client consultation bookings, confirm senior engineering schedules, and export agendas.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 bg-slate-100 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] text-slate-900 dark:text-white text-xs font-bold uppercase rounded-xl hover:border-[#F26A36] flex items-center gap-1.5"
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-[#161920] p-4 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'PENDING_CONFIRMATION', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                filterStatus === st
                  ? 'bg-[#F26A36] text-white'
                  : 'bg-slate-100 dark:bg-[#0D0F12] text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search client, email or topic..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-64 px-3 py-1.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
      </div>

      {/* Appointment Cards List */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400 animate-pulse">
          Loading client consultation schedules from Firestore...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] p-12 text-center">
          <Calendar className="mx-auto text-slate-400 mb-3" size={32} />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No appointments found matching this filter.</p>
          <p className="text-xs text-slate-500 mt-1">Bookings submitted from the public site will appear here automatically.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.fullName}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Mail size={12} /> {item.email} • <Phone size={12} /> {item.phone}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${
                    item.status === 'CONFIRMED' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                    item.status === 'PENDING_CONFIRMATION' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                    item.status === 'COMPLETED' ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' :
                    'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                  }`}>
                    {item.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="bg-slate-50 dark:bg-[#0D0F12] p-3 rounded-xl border border-slate-100 dark:border-[#262B37] space-y-1.5 text-xs text-slate-700 dark:text-slate-300 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Topic:</span>
                    <strong className="text-[#F26A36]">{item.topic}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Engineer:</span>
                    <span>{item.engineerName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Date & Slot:</span>
                    <span>{item.scheduledDate} ({item.scheduledTime})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Format:</span>
                    <span className="uppercase font-bold">{item.format}</span>
                  </div>
                  {item.siteAddress && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Site Location:</span>
                      <span>{item.siteAddress}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 dark:border-[#262B37] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {item.status === 'PENDING_CONFIRMATION' && (
                    <button
                      onClick={() => handleUpdateStatus(item.id, 'CONFIRMED')}
                      className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700"
                    >
                      Confirm Booking
                    </button>
                  )}
                  {item.status === 'CONFIRMED' && (
                    <button
                      onClick={() => handleUpdateStatus(item.id, 'COMPLETED')}
                      className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700"
                    >
                      Mark Done
                    </button>
                  )}
                  {item.status !== 'CANCELLED' && (
                    <button
                      onClick={() => handleUpdateStatus(item.id, 'CANCELLED')}
                      className="px-3 py-1.5 bg-rose-600/10 text-rose-600 rounded-lg text-xs font-bold hover:bg-rose-600 hover:text-white"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <button
                  onClick={() => handleDelete(item.id)}
                  className="text-slate-400 hover:text-rose-500 text-xs p-1"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
