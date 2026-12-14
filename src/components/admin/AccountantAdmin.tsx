import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Receipt, 
  FileText, 
  Plus, 
  Download, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  CreditCard,
  Building2,
  Calendar
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useCurrency } from '../../context/CurrencyContext';
import { db } from '../../services/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';

interface Invoice {
  id: string;
  invoiceNo: string;
  client: string;
  project: string;
  amountXaf: number;
  taxVatXaf: number;
  totalXaf: number;
  date: string;
  dueDate: string;
  status: 'PAID' | 'PENDING' | 'OVERDUE';
}

interface ExpenseReceipt {
  id: string;
  receiptNo: string;
  vendor: string;
  category: string;
  project: string;
  amountXaf: number;
  date: string;
  status: 'RECONCILED' | 'PENDING_AUDIT';
}

const INITIAL_INVOICES: Invoice[] = [
  { id: 'inv-1', invoiceNo: 'INV-2026-081', client: 'Bastos Real Estate Corp', project: 'Bastos Twin Towers Phase 1', amountXaf: 85000000, taxVatXaf: 16362500, totalXaf: 101362500, date: '2026-05-10', dueDate: '2026-06-10', status: 'PAID' },
  { id: 'inv-2', invoiceNo: 'INV-2026-082', client: 'Ministry of Public Works', project: 'Highway Overpass Section 4', amountXaf: 145000000, taxVatXaf: 27912500, totalXaf: 172912500, date: '2026-05-14', dueDate: '2026-06-25', status: 'PENDING' },
  { id: 'inv-3', invoiceNo: 'INV-2026-083', client: 'Kribi Maritime Authority', project: 'Heavy Terminal Piling Package', amountXaf: 62000000, taxVatXaf: 11935000, totalXaf: 73935000, date: '2026-05-18', dueDate: '2026-06-18', status: 'PENDING' },
];

const INITIAL_RECEIPTS: ExpenseReceipt[] = [
  { id: 'rec-1', receiptNo: 'EXP-901', vendor: 'CIMENCAM Cement Factory', category: 'Raw Materials & Cement', project: 'Bastos Twin Towers', amountXaf: 24500000, date: '2026-05-12', status: 'RECONCILED' },
  { id: 'rec-2', receiptNo: 'EXP-902', vendor: 'PROMETAL Steel Rebar Ltd', category: 'High-Tensile Steel', project: 'Highway Overpass', amountXaf: 38200000, date: '2026-05-15', status: 'RECONCILED' },
  { id: 'rec-3', receiptNo: 'EXP-903', vendor: 'Liebherr Heavy Equipment Rental', category: 'Tower Crane Lease', project: 'Bastos Twin Towers', amountXaf: 9800000, date: '2026-05-16', status: 'PENDING_AUDIT' },
];

export const AccountantAdmin: React.FC = () => {
  const { formatCurrency, formatAmount, currency } = useCurrency();
  const [tab, setTab] = useState<'invoices' | 'expenses'>('invoices');
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [receipts, setReceipts] = useState<ExpenseReceipt[]>(INITIAL_RECEIPTS);

  // New Invoice State
  const [isAddingInvoice, setIsAddingInvoice] = useState(false);
  const [newInv, setNewInv] = useState({
    invoiceNo: `INV-2026-08${INITIAL_INVOICES.length + 1}`,
    client: '',
    project: 'Bastos Twin Commercial Tower',
    amountXaf: 25000000,
    dueDate: ''
  });

  // New Expense State
  const [isAddingExpense, setIsAddingExpense] = useState(false);
  const [newExp, setNewExp] = useState({
    receiptNo: `EXP-${900 + INITIAL_RECEIPTS.length + 1}`,
    vendor: '',
    category: 'Raw Materials & Concrete',
    project: 'Bastos Twin Commercial Tower',
    amountXaf: 5000000
  });

  useEffect(() => {
    try {
      const qInv = query(collection(db, 'invoices'), orderBy('date', 'desc'));
      const unsubInv = onSnapshot(qInv, (snap) => {
        if (!snap.empty) {
          const list: Invoice[] = [];
          snap.forEach(d => list.push({ id: d.id, ...d.data() } as Invoice));
          setInvoices(list);
        }
      }, (err) => console.warn(err));

      const qRec = query(collection(db, 'receipts'), orderBy('date', 'desc'));
      const unsubRec = onSnapshot(qRec, (snap) => {
        if (!snap.empty) {
          const list: ExpenseReceipt[] = [];
          snap.forEach(d => list.push({ id: d.id, ...d.data() } as ExpenseReceipt));
          setReceipts(list);
        }
      }, (err) => console.warn(err));

      return () => {
        unsubInv();
        unsubRec();
      };
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const totalInvoicedXaf = invoices.reduce((s, i) => s + i.totalXaf, 0);
  const totalCollectedXaf = invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + i.totalXaf, 0);
  const totalExpensesXaf = receipts.reduce((s, r) => s + r.amountXaf, 0);
  const netOperatingMarginXaf = totalCollectedXaf - totalExpensesXaf;

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const subtotal = Number(newInv.amountXaf);
    const vat = subtotal * 0.1925; // 19.25% CEMAC VAT
    const total = subtotal + vat;
    const invData: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNo: newInv.invoiceNo,
      client: newInv.client,
      project: newInv.project,
      amountXaf: subtotal,
      taxVatXaf: vat,
      totalXaf: total,
      date: new Date().toISOString().split('T')[0],
      dueDate: newInv.dueDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      status: 'PENDING'
    };

    try {
      await addDoc(collection(db, 'invoices'), invData);
      setInvoices([invData, ...invoices]);
      setIsAddingInvoice(false);
      setNewInv({
        invoiceNo: `INV-2026-08${invoices.length + 2}`,
        client: '',
        project: 'Bastos Twin Commercial Tower',
        amountXaf: 25000000,
        dueDate: ''
      });
    } catch (err) {
      console.error(err);
      setInvoices([invData, ...invoices]);
      setIsAddingInvoice(false);
    }
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const expData: ExpenseReceipt = {
      id: `rec-${Date.now()}`,
      receiptNo: newExp.receiptNo,
      vendor: newExp.vendor,
      category: newExp.category,
      project: newExp.project,
      amountXaf: Number(newExp.amountXaf),
      date: new Date().toISOString().split('T')[0],
      status: 'PENDING_AUDIT'
    };

    try {
      await addDoc(collection(db, 'receipts'), expData);
      setReceipts([expData, ...receipts]);
      setIsAddingExpense(false);
    } catch (err) {
      setReceipts([expData, ...receipts]);
      setIsAddingExpense(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: Invoice['status']) => {
    try {
      await updateDoc(doc(db, 'invoices', id), { status });
    } catch (e) {
      setInvoices(invoices.map(i => i.id === id ? { ...i, status } : i));
    }
  };

  const handleExportInvoicePDF = (inv: Invoice) => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(242, 106, 54);
    doc.text('KRR GROUP - COMMERCIAL INVOICE', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Invoice Ref: ${inv.invoiceNo}`, 14, 28);
    doc.text(`Date of Issue: ${inv.date}`, 14, 34);
    doc.text(`Due Date: ${inv.dueDate}`, 14, 40);
    doc.text(`Status: ${inv.status}`, 14, 46);

    doc.line(14, 50, 196, 50);

    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(`Billed To: ${inv.client}`, 14, 60);
    doc.text(`Project: ${inv.project}`, 14, 66);

    doc.line(14, 72, 196, 72);

    doc.text('Description', 14, 80);
    doc.text(`Amount (${currency})`, 150, 80);

    doc.setFont('helvetica', 'normal');
    doc.text(`Contractual Milestone Billing for ${inv.project}`, 14, 90);
    doc.text(formatAmount(inv.amountXaf), 150, 90);

    doc.line(14, 100, 196, 100);

    doc.setFont('helvetica', 'bold');
    doc.text(`Subtotal Net: ${formatCurrency(inv.amountXaf)}`, 130, 110);
    doc.text(`VAT (19.25%): ${formatCurrency(inv.taxVatXaf)}`, 130, 118);
    doc.setFontSize(13);
    doc.setTextColor(242, 106, 54);
    doc.text(`TOTAL DUE: ${formatCurrency(inv.totalXaf)}`, 125, 128);

    doc.save(`${inv.invoiceNo}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div>
          <div className="flex items-center gap-2">
            <Receipt className="text-[#F26A36]" size={24} />
            <h2 className="text-xl font-black uppercase text-slate-900 dark:text-white">
              Executive Accounting & Invoicing Ledger
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Reconcile client progress milestone billings, CEMAC 19.25% VAT, and subcontractor expense receipts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('invoices')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
              tab === 'invoices' ? 'bg-[#F26A36] text-white' : 'bg-slate-100 dark:bg-[#0D0F12] text-slate-600 dark:text-slate-400'
            }`}
          >
            Milestone Invoices
          </button>
          <button
            onClick={() => setTab('expenses')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${
              tab === 'expenses' ? 'bg-[#F26A36] text-white' : 'bg-slate-100 dark:bg-[#0D0F12] text-slate-600 dark:text-slate-400'
            }`}
          >
            Vendor Expenses
          </button>
        </div>
      </div>

      {/* Financial Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
          <span className="text-[10px] font-black uppercase text-slate-400">Total Invoiced (Gross)</span>
          <p className="text-xl font-black text-slate-900 dark:text-white mt-1 font-mono">{formatCurrency(totalInvoicedXaf)}</p>
        </div>
        <div className="p-5 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
          <span className="text-[10px] font-black uppercase text-slate-400">Total Collected (Cash)</span>
          <p className="text-xl font-black text-emerald-500 mt-1 font-mono">{formatCurrency(totalCollectedXaf)}</p>
        </div>
        <div className="p-5 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
          <span className="text-[10px] font-black uppercase text-slate-400">Vendor Outflows</span>
          <p className="text-xl font-black text-rose-500 mt-1 font-mono">{formatCurrency(totalExpensesXaf)}</p>
        </div>
        <div className="p-5 bg-gradient-to-br from-[#F26A36] to-[#d85523] text-white rounded-2xl shadow-xl shadow-[#F26A36]/20">
          <span className="text-[10px] font-black uppercase opacity-80">Net Realized Balance</span>
          <p className="text-xl font-black mt-1 font-mono">{formatCurrency(netOperatingMarginXaf)}</p>
        </div>
      </div>

      {/* Invoices Tab */}
      {tab === 'invoices' && (
        <div className="bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-[#262B37] flex items-center justify-between">
            <span className="text-xs font-black uppercase text-slate-400">Commercial Milestone Invoices ({invoices.length})</span>
            <button
              onClick={() => setIsAddingInvoice(!isAddingInvoice)}
              className="px-3 py-1.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-lg hover:bg-[#ff7b4b] flex items-center gap-1"
            >
              <Plus size={13} /> Issue Invoice
            </button>
          </div>

          {isAddingInvoice && (
            <form onSubmit={handleCreateInvoice} className="p-4 bg-slate-50 dark:bg-[#0D0F12] border-b border-slate-200 dark:border-[#262B37] grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Invoice Number</label>
                <input
                  type="text"
                  required
                  value={newInv.invoiceNo}
                  onChange={(e) => setNewInv({ ...newInv, invoiceNo: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Client Entity</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bastos Corp"
                  value={newInv.client}
                  onChange={(e) => setNewInv({ ...newInv, client: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Project Affiliation</label>
                <input
                  type="text"
                  required
                  value={newInv.project}
                  onChange={(e) => setNewInv({ ...newInv, project: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Net Amount (XAF)</label>
                <input
                  type="number"
                  required
                  value={newInv.amountXaf}
                  onChange={(e) => setNewInv({ ...newInv, amountXaf: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
              <button
                type="submit"
                className="py-1.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-lg hover:bg-[#ff7b4b]"
              >
                Create & Post
              </button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#0D0F12] text-slate-400 font-bold uppercase">
                <tr>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Client</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4 text-right">Net Amount</th>
                  <th className="py-3 px-4 text-right">VAT (19.25%)</th>
                  <th className="py-3 px-4 text-right">Total ({currency})</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#262B37]">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/50 dark:hover:bg-[#1c202a]">
                    <td className="py-3 px-4 font-mono font-bold text-[#F26A36]">{inv.invoiceNo}</td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{inv.client}</td>
                    <td className="py-3 px-4 text-slate-500">{inv.project}</td>
                    <td className="py-3 px-4 text-right font-mono">{formatAmount(inv.amountXaf)}</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-400">{formatAmount(inv.taxVatXaf)}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">{formatAmount(inv.totalXaf)}</td>
                    <td className="py-3 px-4">
                      <select
                        value={inv.status}
                        onChange={(e) => handleUpdateStatus(inv.id, e.target.value as any)}
                        className={`text-[10px] font-black uppercase px-2 py-1 rounded-md ${
                          inv.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                        }`}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PAID">PAID</option>
                        <option value="OVERDUE">OVERDUE</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => handleExportInvoicePDF(inv)}
                        className="p-1 text-slate-400 hover:text-[#F26A36] transition-colors"
                        title="Download Invoice PDF"
                      >
                        <Download size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Expenses Tab */}
      {tab === 'expenses' && (
        <div className="bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-[#262B37] flex items-center justify-between">
            <span className="text-xs font-black uppercase text-slate-400">Vendor & Material Expense Receipts ({receipts.length})</span>
            <button
              onClick={() => setIsAddingExpense(!isAddingExpense)}
              className="px-3 py-1.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-lg hover:bg-[#ff7b4b] flex items-center gap-1"
            >
              <Plus size={13} /> Log Expense
            </button>
          </div>

          {isAddingExpense && (
            <form onSubmit={handleCreateExpense} className="p-4 bg-slate-50 dark:bg-[#0D0F12] border-b border-slate-200 dark:border-[#262B37] grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Receipt Ref</label>
                <input
                  type="text"
                  required
                  value={newExp.receiptNo}
                  onChange={(e) => setNewExp({ ...newExp, receiptNo: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Vendor Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CIMENCAM"
                  value={newExp.vendor}
                  onChange={(e) => setNewExp({ ...newExp, vendor: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Category</label>
                <select
                  value={newExp.category}
                  onChange={(e) => setNewExp({ ...newExp, category: e.target.value })}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs text-slate-900 dark:text-white"
                >
                  <option value="Raw Materials & Concrete">Raw Materials & Concrete</option>
                  <option value="High-Tensile Steel">High-Tensile Steel</option>
                  <option value="Heavy Equipment Rental">Heavy Equipment Rental</option>
                  <option value="Subcontractor Labor">Subcontractor Labor</option>
                  <option value="Fuel & Site Logistics">Fuel & Site Logistics</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Amount (XAF)</label>
                <input
                  type="number"
                  required
                  value={newExp.amountXaf}
                  onChange={(e) => setNewExp({ ...newExp, amountXaf: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>
              <button
                type="submit"
                className="py-1.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-lg hover:bg-[#ff7b4b]"
              >
                Log Outflow
              </button>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#0D0F12] text-slate-400 font-bold uppercase">
                <tr>
                  <th className="py-3 px-4">Receipt Ref</th>
                  <th className="py-3 px-4">Vendor</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Project</th>
                  <th className="py-3 px-4 text-right">Amount ({currency})</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#262B37]">
                {receipts.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/50 dark:hover:bg-[#1c202a]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-500">{rec.receiptNo}</td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">{rec.vendor}</td>
                    <td className="py-3 px-4 text-slate-500">{rec.category}</td>
                    <td className="py-3 px-4 text-slate-400">{rec.project}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-rose-500">{formatAmount(rec.amountXaf)}</td>
                    <td className="py-3 px-4">
                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                        rec.status === 'RECONCILED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                      }`}>
                        {rec.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
