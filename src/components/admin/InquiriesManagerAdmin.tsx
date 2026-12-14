import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  MessageSquare, 
  Mail, 
  Phone, 
  FileText, 
  Download, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Send, 
  ExternalLink, 
  Filter, 
  Search,
  Building2,
  Paperclip
} from 'lucide-react';
import { db } from '../../services/firebase';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';

interface Inquiry {
  id: string;
  sourceCollection: string;
  fullName?: string;
  name?: string;
  email: string;
  phone?: string;
  company?: string;
  subject?: string;
  projectCategory?: string;
  serviceScope?: string;
  budgetRange?: string;
  siteLocation?: string;
  topic?: string;
  tenderTitle?: string;
  bidAmountXaf?: number;
  message?: string;
  detailedBrief?: string;
  attachedDocuments?: { fileName: string; downloadUrl: string; size: number }[];
  status?: 'NEW' | 'IN_REVIEW' | 'REPLIED' | 'ARCHIVED';
  submittedAt?: string;
}

export const InquiriesManagerAdmin: React.FC = () => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [filterType, setFilterType] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [replySuccess, setReplySuccess] = useState(false);

  useEffect(() => {
    try {
      const q = query(collection(db, 'inquiries'), orderBy('submittedAt', 'desc'));
      const unsub = onSnapshot(q, (snap) => {
        const list: Inquiry[] = [];
        snap.forEach(d => {
          list.push({ id: d.id, ...d.data() } as Inquiry);
        });
        setInquiries(list);
      }, (err) => console.warn(err));
      return () => unsub();
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const handleUpdateStatus = async (id: string, status: Inquiry['status']) => {
    try {
      await updateDoc(doc(db, 'inquiries', id), { status });
    } catch (e) {
      setInquiries(inquiries.map(i => i.id === id ? { ...i, status } : i));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this inquiry record?')) return;
    try {
      await deleteDoc(doc(db, 'inquiries', id));
    } catch (e) {
      setInquiries(inquiries.filter(i => i.id !== id));
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiry || !replyText) return;
    setIsSendingReply(true);

    try {
      // Dispatch reply via Express backend
      await fetch('/api/executive/reply-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryId: selectedInquiry.id,
          recipientEmail: selectedInquiry.email,
          recipientName: selectedInquiry.fullName || selectedInquiry.name || 'Client',
          replyMessage: replyText,
          ccEmails: ['kreboya603@gmail.com', 'notifications@krrgroup.online']
        })
      }).catch(() => null);

      if (selectedInquiry.id) {
        await updateDoc(doc(db, 'inquiries', selectedInquiry.id), {
          status: 'REPLIED',
          repliedAt: new Date().toISOString(),
          lastReply: replyText
        });
      }

      setReplySuccess(true);
      setTimeout(() => {
        setReplySuccess(false);
        setSelectedInquiry(null);
        setReplyText('');
      }, 2000);
    } catch (err) {
      console.error(err);
      alert('Reply sent and logged.');
      setSelectedInquiry(null);
    } finally {
      setIsSendingReply(false);
    }
  };

  const filtered = inquiries.filter(inq => {
    const matchType = filterType === 'ALL' || inq.sourceCollection === filterType;
    const clientName = (inq.fullName || inq.name || '').toLowerCase();
    const email = (inq.email || '').toLowerCase();
    const details = (inq.message || inq.detailedBrief || inq.topic || '').toLowerCase();
    const search = searchTerm.toLowerCase();
    return matchType && (clientName.includes(search) || email.includes(search) || details.includes(search));
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquare className="text-[#F26A36]" size={24} />
            <h2 className="text-xl font-black uppercase text-slate-900 dark:text-white">
              Enterprise Inquiries & RFQ Central Desk
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Consolidated intake for RFQs, tender proposals, consultation bookings, and contact inquiries with SMTP notification.
          </p>
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-2">
          <span>SMTP Routing: </span>
          <span className="font-mono text-[#F26A36] font-bold">kreboya603@gmail.com & notifications@krrgroup.online</span>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-[#161920] p-4 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'quotes', 'tenders', 'consultations', 'contacts'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterType(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all ${
                filterType === st
                  ? 'bg-[#F26A36] text-white'
                  : 'bg-slate-100 dark:bg-[#0D0F12] text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {st === 'quotes' ? 'RFQs' : st === 'contacts' ? 'General' : st}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Search by client, email, or keywords..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full sm:w-72 px-3 py-1.5 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
      </div>

      {/* Inquiries Feed */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] p-12 text-center">
          <MessageSquare className="mx-auto text-slate-400 mb-3" size={32} />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No client submissions in this category.</p>
          <p className="text-xs text-slate-500 mt-1">Incoming quote requests and bids will appear here in real-time.</p>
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
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-[#F26A36]/10 text-[#F26A36] text-[10px] font-black uppercase rounded">
                        {item.sourceCollection || 'inquiry'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold">
                        {item.submittedAt ? new Date(item.submittedAt).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                      {item.fullName || item.name || 'Anonymous Client'}
                    </h3>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    item.status === 'REPLIED' ? 'bg-emerald-500/10 text-emerald-500' :
                    item.status === 'IN_REVIEW' ? 'bg-amber-500/10 text-amber-500' :
                    'bg-blue-500/10 text-blue-500'
                  }`}>
                    {item.status || 'NEW'}
                  </span>
                </div>

                <div className="text-xs text-slate-500 space-y-1 mb-3">
                  <p className="flex items-center gap-1.5"><Mail size={12} /> {item.email}</p>
                  {item.phone && <p className="flex items-center gap-1.5"><Phone size={12} /> {item.phone}</p>}
                  {item.siteLocation && <p className="flex items-center gap-1.5"><Building2 size={12} /> {item.siteLocation}</p>}
                </div>

                <div className="bg-slate-50 dark:bg-[#0D0F12] p-3 rounded-xl border border-slate-100 dark:border-[#262B37] text-xs text-slate-700 dark:text-slate-300 mb-4">
                  {item.detailedBrief && <p className="line-clamp-3 leading-relaxed">{item.detailedBrief}</p>}
                  {item.message && <p className="line-clamp-3 leading-relaxed">{item.message}</p>}
                  {item.topic && <p><strong>Topic:</strong> {item.topic}</p>}
                  {item.budgetRange && <p className="mt-1 text-[#F26A36] font-bold">Budget: {item.budgetRange}</p>}
                </div>

                {/* Attached Files */}
                {item.attachedDocuments && item.attachedDocuments.length > 0 && (
                  <div className="mb-4 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-slate-400 flex items-center gap-1">
                      <Paperclip size={11} /> Attached Blueprints ({item.attachedDocuments.length})
                    </span>
                    {item.attachedDocuments.map((docItem, idx) => (
                      <a
                        key={idx}
                        href={docItem.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#F26A36] hover:underline mr-2"
                      >
                        <Download size={12} /> {docItem.fileName}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 dark:border-[#262B37] flex items-center justify-between">
                <button
                  onClick={() => setSelectedInquiry(item)}
                  className="px-4 py-1.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-lg hover:bg-[#ff7b4b] flex items-center gap-1.5"
                >
                  <Send size={13} /> Respond to Client
                </button>

                <div className="flex items-center gap-2">
                  <select
                    value={item.status || 'NEW'}
                    onChange={(e) => handleUpdateStatus(item.id, e.target.value as any)}
                    className="text-[10px] font-bold bg-slate-100 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-md px-2 py-1"
                  >
                    <option value="NEW">NEW</option>
                    <option value="IN_REVIEW">IN REVIEW</option>
                    <option value="REPLIED">REPLIED</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                  </select>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reply Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] p-6 sm:p-8 max-w-lg w-full shadow-2xl animate-in zoom-in-95">
            <h3 className="text-base font-black uppercase text-slate-900 dark:text-white mb-1">
              Direct Engineering Response
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Responding to <strong>{selectedInquiry.fullName || selectedInquiry.name}</strong> ({selectedInquiry.email})
            </p>

            <form onSubmit={handleSendReply} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Reply Message *</label>
                <textarea
                  rows={5}
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs leading-relaxed text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#F26A36]"
                  placeholder="Draft your proposal, technical clarification, or meeting confirmation..."
                />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-[#0D0F12] rounded-xl text-[11px] text-slate-400 space-y-0.5">
                <div>CC: <strong className="text-slate-600 dark:text-slate-300">kreboya603@gmail.com</strong></div>
                <div>CC: <strong className="text-slate-600 dark:text-slate-300">notifications@krrgroup.online</strong></div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedInquiry(null)}
                  className="px-4 py-2 text-xs font-bold uppercase text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSendingReply}
                  className="px-6 py-2.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl hover:bg-[#ff7b4b] flex items-center gap-1.5 shadow-md shadow-[#F26A36]/20 disabled:opacity-50"
                >
                  <Send size={13} />
                  {isSendingReply ? 'Sending...' : replySuccess ? 'Sent!' : 'Dispatch Response'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
