import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Calculator, 
  Plus, 
  Trash2, 
  Download, 
  Save, 
  FileSpreadsheet, 
  CheckCircle2, 
  Layers, 
  Building2,
  DollarSign
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useCurrency } from '../../context/CurrencyContext';
import { db } from '../../services/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface BoqItem {
  id: string;
  code: string;
  description: string;
  unit: string;
  quantity: number;
  unitRateXaf: number;
  category: string;
}

const INITIAL_BOQ_ITEMS: BoqItem[] = [
  { id: '1', code: '02.100', description: 'Site Clearing, Demolition & Heavy Topsoil Stripping', unit: 'm²', quantity: 4500, unitRateXaf: 3500, category: 'Demolition & Earthworks' },
  { id: '2', code: '02.220', description: 'Deep Geotechnical Borehole Piling (800mm dia. down to 25m)', unit: 'linear m', quantity: 320, unitRateXaf: 145000, category: 'Substructure & Piling' },
  { id: '3', code: '03.300', description: 'High-Strength Cast-in-Situ Reinforced Concrete (C35/45)', unit: 'm³', quantity: 850, unitRateXaf: 195000, category: 'Superstructure Concrete' },
  { id: '4', code: '03.210', description: 'High-Tensile Deformed Steel Rebar (FeE500)', unit: 'Ton', quantity: 95, unitRateXaf: 850000, category: 'Reinforcement Steel' },
  { id: '5', code: '04.200', description: 'Heavy Cement Hollow Block Masonry (20x20x40cm)', unit: 'm²', quantity: 2800, unitRateXaf: 12500, category: 'Masonry & Enclosures' },
  { id: '6', code: '07.100', description: 'Bituminous Multi-Layer Waterproofing Membrane for Basements', unit: 'm²', quantity: 1200, unitRateXaf: 18000, category: 'Thermal & Moisture' },
  { id: '7', code: '15.400', description: 'Commercial MEP & Heavy HVAC Chilled Water Distribution', unit: 'Lot', quantity: 1, unitRateXaf: 45000000, category: 'Mechanical & Plumbing' },
  { id: '8', code: '16.100', description: 'Primary 3-Phase Low Voltage Electrical Distribution Board & Wiring', unit: 'Lot', quantity: 1, unitRateXaf: 38000000, category: 'Electrical & Automation' },
];

export const BoqEstimatorAdmin: React.FC = () => {
  const { formatCurrency, formatAmount, currency } = useCurrency();
  const [items, setItems] = useState<BoqItem[]>(INITIAL_BOQ_ITEMS);
  const [projectName, setProjectName] = useState('Bastos Twin Commercial Tower (Phase 1)');
  const [clientName, setClientName] = useState('Central Africa Real Estate Holding');
  const [contingencyPercent, setContingencyPercent] = useState(7.5);
  const [contractorMarginPercent, setContractorMarginPercent] = useState(12.0);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // New Item Form
  const [newItem, setNewItem] = useState({
    code: '',
    description: '',
    unit: 'm²',
    quantity: 100,
    unitRateXaf: 15000,
    category: 'General Works'
  });

  const addItem = () => {
    if (!newItem.description) return;
    const item: BoqItem = {
      id: Date.now().toString(),
      code: newItem.code || `0${items.length + 1}.000`,
      description: newItem.description,
      unit: newItem.unit,
      quantity: Number(newItem.quantity),
      unitRateXaf: Number(newItem.unitRateXaf),
      category: newItem.category
    };
    setItems([...items, item]);
    setNewItem({
      code: '',
      description: '',
      unit: 'm²',
      quantity: 100,
      unitRateXaf: 15000,
      category: 'General Works'
    });
  };

  const removeItem = (id: string) => {
    setItems(items.filter(it => it.id !== id));
  };

  const subtotalXaf = items.reduce((sum, it) => sum + (it.quantity * it.unitRateXaf), 0);
  const contingencyXaf = (subtotalXaf * contingencyPercent) / 100;
  const marginXaf = (subtotalXaf * contractorMarginPercent) / 100;
  const totalBoqXaf = subtotalXaf + contingencyXaf + marginXaf;

  const handleSaveToFirestore = async () => {
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'boqs'), {
        projectName,
        clientName,
        items,
        subtotalXaf,
        contingencyPercent,
        contingencyXaf,
        contractorMarginPercent,
        marginXaf,
        totalBoqXaf,
        createdAt: serverTimestamp()
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Failed to save BOQ.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(242, 106, 54);
    doc.text('KRR GROUP - BILL OF QUANTITIES (BOQ)', 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Project: ${projectName}`, 14, 28);
    doc.text(`Client: ${clientName}`, 14, 34);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 40);
    doc.text(`Active Currency: ${currency}`, 14, 46);

    doc.setDrawColor(200, 200, 200);
    doc.line(14, 50, 196, 50);

    let y = 58;
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    doc.text('Code', 14, y);
    doc.text('Description', 35, y);
    doc.text('Qty', 115, y);
    doc.text('Unit', 130, y);
    doc.text('Rate', 145, y);
    doc.text('Total', 175, y);
    y += 4;
    doc.line(14, y, 196, y);
    y += 6;

    doc.setFont('helvetica', 'normal');
    items.forEach((it) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      const itemTotal = it.quantity * it.unitRateXaf;
      doc.text(it.code, 14, y);
      doc.text(it.description.substring(0, 42), 35, y);
      doc.text(it.quantity.toLocaleString(), 115, y);
      doc.text(it.unit, 130, y);
      doc.text(formatAmount(it.unitRateXaf), 145, y);
      doc.text(formatAmount(itemTotal), 175, y);
      y += 7;
    });

    y += 4;
    doc.line(14, y, 196, y);
    y += 8;

    doc.setFont('helvetica', 'bold');
    doc.text(`Subtotal: ${formatCurrency(subtotalXaf)}`, 130, y);
    y += 6;
    doc.text(`Contingency (${contingencyPercent}%): ${formatCurrency(contingencyXaf)}`, 130, y);
    y += 6;
    doc.text(`Contractor Margin (${contractorMarginPercent}%): ${formatCurrency(marginXaf)}`, 130, y);
    y += 8;
    doc.setFontSize(11);
    doc.setTextColor(242, 106, 54);
    doc.text(`GRAND TOTAL BOQ: ${formatCurrency(totalBoqXaf)}`, 110, y);

    doc.save(`BOQ_${projectName.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div>
          <div className="flex items-center gap-2">
            <Calculator className="text-[#F26A36]" size={24} />
            <h2 className="text-xl font-black uppercase text-slate-900 dark:text-white">
              CSI MasterFormat BOQ Estimator
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Standardized Construction Specifications Institute (CSI) multi-currency itemized cost scheduler.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSaveToFirestore}
            disabled={isSaving}
            className="px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold uppercase rounded-xl hover:opacity-90 flex items-center gap-1.5"
          >
            <Save size={14} />
            {isSaving ? 'Saving...' : savedSuccess ? 'Saved to Cloud' : 'Save BOQ'}
          </button>
          <button
            onClick={handleExportPDF}
            className="px-4 py-2.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl hover:bg-[#ff7b4b] flex items-center gap-1.5 shadow-md shadow-[#F26A36]/20"
          >
            <Download size={14} />
            Export Official PDF
          </button>
        </div>
      </div>

      {/* Project Meta Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Project Name</label>
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Client Organization</label>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Contingency Reserve (%)</label>
          <input
            type="number"
            value={contingencyPercent}
            onChange={(e) => setContingencyPercent(Number(e.target.value))}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Contractor Margin (%)</label>
          <input
            type="number"
            value={contractorMarginPercent}
            onChange={(e) => setContractorMarginPercent(Number(e.target.value))}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* BOQ Items Table */}
      <div className="bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-[#262B37] flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400">
            Bill of Quantities Line Items ({items.length})
          </span>
          <span className="text-xs font-mono font-bold text-[#F26A36]">
            Total: {formatCurrency(totalBoqXaf)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-[#0D0F12] text-slate-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">CSI Code</th>
                <th className="py-3 px-4">Description & Scope</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4 text-right">Unit Rate ({currency})</th>
                <th className="py-3 px-4 text-right">Total ({currency})</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#262B37]">
              {items.map((it) => {
                const total = it.quantity * it.unitRateXaf;
                return (
                  <tr key={it.id} className="hover:bg-slate-50/50 dark:hover:bg-[#1c202a]">
                    <td className="py-3 px-4 font-mono font-bold text-slate-500">{it.code}</td>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white max-w-xs">{it.description}</td>
                    <td className="py-3 px-4 text-slate-500">{it.category}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold">{it.quantity.toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-400">{it.unit}</td>
                    <td className="py-3 px-4 text-right font-mono">{formatAmount(it.unitRateXaf)}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-[#F26A36]">{formatAmount(total)}</td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => removeItem(it.id)}
                        className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Add Item Row */}
        <div className="p-4 bg-slate-50 dark:bg-[#0D0F12] border-t border-slate-200 dark:border-[#262B37] grid grid-cols-1 sm:grid-cols-7 gap-2 items-center">
          <input
            type="text"
            placeholder="Code (e.g. 05.100)"
            value={newItem.code}
            onChange={(e) => setNewItem({ ...newItem, code: e.target.value })}
            className="px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          <input
            type="text"
            placeholder="Scope description"
            value={newItem.description}
            onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
            className="sm:col-span-2 px-3 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          <select
            value={newItem.category}
            onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
            className="px-2 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs text-slate-900 dark:text-white"
          >
            <option value="Demolition & Earthworks">Earthworks</option>
            <option value="Substructure & Piling">Piling</option>
            <option value="Superstructure Concrete">Concrete</option>
            <option value="Reinforcement Steel">Steel</option>
            <option value="Masonry & Enclosures">Masonry</option>
            <option value="Mechanical & Plumbing">MEP</option>
            <option value="Electrical & Automation">Electrical</option>
            <option value="Finishes & Facades">Finishes</option>
          </select>
          <input
            type="number"
            placeholder="Qty"
            value={newItem.quantity}
            onChange={(e) => setNewItem({ ...newItem, quantity: Number(e.target.value) })}
            className="px-2 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          <input
            type="number"
            placeholder="Rate (XAF)"
            value={newItem.unitRateXaf}
            onChange={(e) => setNewItem({ ...newItem, unitRateXaf: Number(e.target.value) })}
            className="px-2 py-1.5 bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
          <button
            onClick={addItem}
            className="py-1.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-lg hover:bg-[#ff7b4b] flex items-center justify-center gap-1"
          >
            <Plus size={14} /> Add Line
          </button>
        </div>
      </div>

      {/* Summary Cost Card */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
          <span className="text-[10px] font-black uppercase text-slate-400">Direct Works Subtotal</span>
          <p className="text-lg font-black text-slate-900 dark:text-white mt-1 font-mono">{formatCurrency(subtotalXaf)}</p>
        </div>
        <div className="p-5 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
          <span className="text-[10px] font-black uppercase text-slate-400">Contingency ({contingencyPercent}%)</span>
          <p className="text-lg font-black text-slate-900 dark:text-white mt-1 font-mono">{formatCurrency(contingencyXaf)}</p>
        </div>
        <div className="p-5 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37]">
          <span className="text-[10px] font-black uppercase text-slate-400">Contractor Margin ({contractorMarginPercent}%)</span>
          <p className="text-lg font-black text-slate-900 dark:text-white mt-1 font-mono">{formatCurrency(marginXaf)}</p>
        </div>
        <div className="p-5 bg-gradient-to-br from-[#F26A36] to-[#d85523] text-white rounded-2xl shadow-xl shadow-[#F26A36]/20">
          <span className="text-[10px] font-black uppercase opacity-80">Total Master BOQ</span>
          <p className="text-xl font-black mt-1 font-mono">{formatCurrency(totalBoqXaf)}</p>
        </div>
      </div>
    </div>
  );
};
