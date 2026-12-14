import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  Plus, 
  Upload, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  Globe, 
  MapPin, 
  Calendar, 
  DollarSign,
  Layers,
  Image as ImageIcon
} from 'lucide-react';
import { db } from '../../services/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { uploadConstructionFile } from '../../services/api';
import { useCurrency } from '../../context/CurrencyContext';
import { MediaUploadPreview } from './MediaUploadPreview';

interface ProjectRecord {
  id: string;
  name: string;
  category: string;
  location: string;
  budgetXaf: number;
  progressPercent: number;
  status: 'Planning' | 'Substructure Piling' | 'Superstructure' | 'MEP Fitting' | 'Completed Handover';
  imageUrl: string;
  client: string;
  completionQuarter: string;
  description: string;
  isPublishedToPortfolio: boolean;
}

const INITIAL_PROJECTS: ProjectRecord[] = [
  {
    id: 'proj-1',
    name: 'Bastos Twin Commercial Skyscraper',
    category: 'Commercial High-Rise',
    location: 'Yaoundé Bastos, Cameroon',
    budgetXaf: 1250000000,
    progressPercent: 68,
    status: 'Superstructure',
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1000',
    client: 'Bastos Real Estate Holding',
    completionQuarter: 'Q4 2026',
    description: '28-story mixed-use commercial tower featuring deep piling, post-tensioned slabs, and double-glazed curtain walls.',
    isPublishedToPortfolio: true
  },
  {
    id: 'proj-2',
    name: 'Kribi Deep Sea Port Logistics Hub Phase II',
    category: 'Civil Infrastructure',
    location: 'Kribi Maritime Corridor, Cameroon',
    budgetXaf: 2800000000,
    progressPercent: 92,
    status: 'MEP Fitting',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1000',
    client: 'National Port Authority',
    completionQuarter: 'Q3 2026',
    description: 'Heavy industrial cargo container yard with heavy-duty concrete pavement, stormwater canals, and bonded warehouses.',
    isPublishedToPortfolio: true
  },
  {
    id: 'proj-3',
    name: 'Bonapriso Luxury Executive Villas',
    category: 'Residential Luxury',
    location: 'Douala Bonapriso, Cameroon',
    budgetXaf: 650000000,
    progressPercent: 45,
    status: 'Superstructure',
    imageUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1000',
    client: 'Private Investment Consortium',
    completionQuarter: 'Q1 2027',
    description: 'Bespoke contemporary residential enclave featuring infinity pools, seismic reinforced concrete frame, and smart home automation.',
    isPublishedToPortfolio: true
  }
];

export const ProjectsManagerAdmin: React.FC = () => {
  const { formatCurrency, formatAmount, currency } = useCurrency();
  const [projects, setProjects] = useState<ProjectRecord[]>(INITIAL_PROJECTS);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'Commercial High-Rise',
    location: 'Yaoundé, Cameroon',
    budgetXaf: 500000000,
    progressPercent: 10,
    status: 'Superstructure' as ProjectRecord['status'],
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1000',
    client: '',
    completionQuarter: 'Q4 2026',
    description: '',
    isPublishedToPortfolio: true
  });

  useEffect(() => {
    try {
      const q = query(collection(db, 'projects'), orderBy('createdAt', 'desc'));
      const unsub = onSnapshot(q, (snap) => {
        if (!snap.empty) {
          const list: ProjectRecord[] = [];
          snap.forEach(d => list.push({ id: d.id, ...d.data() } as ProjectRecord));
          setProjects(list);
        }
      }, (err) => console.warn(err));
      return () => unsub();
    } catch (e) {
      console.warn(e);
    }
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const res = await uploadConstructionFile(file, 'projects');
      setForm(prev => ({ ...prev, imageUrl: res.downloadUrl }));
    } catch (err) {
      console.error(err);
      alert('Failed to upload project photo.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, 'projects', editingId), {
          ...form,
          updatedAt: serverTimestamp()
        });
        setEditingId(null);
      } else {
        await addDoc(collection(db, 'projects'), {
          ...form,
          createdAt: serverTimestamp()
        });
      }
      setIsAdding(false);
      setForm({
        name: '',
        category: 'Commercial High-Rise',
        location: 'Yaoundé, Cameroon',
        budgetXaf: 500000000,
        progressPercent: 10,
        status: 'Superstructure',
        imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1000',
        client: '',
        completionQuarter: 'Q4 2026',
        description: '',
        isPublishedToPortfolio: true
      });
    } catch (err) {
      console.error(err);
      alert('Failed to save project.');
    }
  };

  const handleEdit = (p: ProjectRecord) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      category: p.category,
      location: p.location,
      budgetXaf: p.budgetXaf,
      progressPercent: p.progressPercent,
      status: p.status,
      imageUrl: p.imageUrl,
      client: p.client,
      completionQuarter: p.completionQuarter,
      description: p.description,
      isPublishedToPortfolio: p.isPublishedToPortfolio
    });
    setIsAdding(true);
  };

  const handleUpdateProgress = async (id: string, newProg: number) => {
    try {
      await updateDoc(doc(db, 'projects', id), { progressPercent: newProg });
    } catch (e) {
      setProjects(projects.map(p => p.id === id ? { ...p, progressPercent: newProg } : p));
    }
  };

  const handleTogglePublish = async (id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, 'projects', id), { isPublishedToPortfolio: !current });
    } catch (e) {
      setProjects(projects.map(p => p.id === id ? { ...p, isPublishedToPortfolio: !current } : p));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project?')) return;
    try {
      await deleteDoc(doc(db, 'projects', id));
      setProjects(projects.filter(p => p.id !== id));
    } catch (e) {
      setProjects(projects.filter(p => p.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="text-[#F26A36]" size={24} />
            <h2 className="text-xl font-black uppercase text-slate-900 dark:text-white">
              Projects Manager & Live Portfolio Publisher
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Publish site photos, update progress gauges, and manage civil project portfolios.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingId(null);
            setIsAdding(!isAdding);
          }}
          className="px-4 py-2.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl hover:bg-[#ff7b4b] flex items-center gap-1.5 shadow-md shadow-[#F26A36]/20"
        >
          <Plus size={15} /> {isAdding ? 'Cancel' : 'Create New Project'}
        </button>
      </div>

      {/* Add / Edit Form */}
      {isAdding && (
        <form onSubmit={handleSaveProject} className="bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37] space-y-4 animate-in fade-in">
          <h3 className="text-sm font-black uppercase text-slate-900 dark:text-white">
            {editingId ? 'Edit Project Profile' : 'Initiate New Project Mandate'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Project Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="Commercial High-Rise">Commercial High-Rise</option>
                <option value="Civil Infrastructure">Civil Infrastructure</option>
                <option value="Residential Luxury">Residential Luxury</option>
                <option value="Industrial Logistics">Industrial Logistics</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Location & City *</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Total Budget (XAF)</label>
              <input
                type="number"
                value={form.budgetXaf}
                onChange={(e) => setForm({ ...form, budgetXaf: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Status Phase</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="Planning">Planning</option>
                <option value="Substructure Piling">Substructure Piling</option>
                <option value="Superstructure">Superstructure</option>
                <option value="MEP Fitting">MEP Fitting</option>
                <option value="Completed Handover">Completed Handover</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Progress ({form.progressPercent}%)</label>
              <input
                type="range"
                min="0"
                max="100"
                value={form.progressPercent}
                onChange={(e) => setForm({ ...form, progressPercent: Number(e.target.value) })}
                className="w-full mt-2 accent-[#F26A36]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Client Entity</label>
              <input
                type="text"
                value={form.client}
                onChange={(e) => setForm({ ...form, client: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <MediaUploadPreview
              label="Project Showcase Media Asset (Photo / Drone Video / CAD)"
              sublabel="Upload high-res site photography or 4K structural video with instant interactive preview"
              value={form.imageUrl}
              folder="projects"
              onChange={(url) => setForm({ ...form, imageUrl: url })}
              onRemove={() => setForm({ ...form, imageUrl: '' })}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Engineering Description & Highlights</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublishedToPortfolio}
                onChange={(e) => setForm({ ...form, isPublishedToPortfolio: e.target.checked })}
                className="accent-[#F26A36]"
              />
              Publish to Public Website Portfolio & Projects Showcase
            </label>

            <button
              type="submit"
              className="px-6 py-2.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl hover:bg-[#ff7b4b]"
            >
              {editingId ? 'Save Modifications' : 'Create & Register Project'}
            </button>
          </div>
        </form>
      )}

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((p) => (
          <div key={p.id} className="bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] overflow-hidden shadow-sm flex flex-col justify-between">
            <div>
              <div className="relative h-44 overflow-hidden group">
                <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 right-3 flex gap-2">
                  <span className="px-2.5 py-1 bg-black/70 backdrop-blur-md text-white text-[10px] font-black uppercase rounded-lg">
                    {p.status}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3">
                  <span className="px-2 py-0.5 bg-[#F26A36] text-white text-[10px] font-bold uppercase rounded">
                    {p.category}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">{p.name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin size={13} className="text-[#F26A36]" /> {p.location}
                </p>

                {/* Progress bar */}
                <div>
                  <div className="flex justify-between text-[11px] font-bold mb-1">
                    <span className="text-slate-400">Milestone Progress</span>
                    <span className="text-[#F26A36] font-mono">{p.progressPercent}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-[#0D0F12] rounded-full overflow-hidden">
                    <div className="h-full bg-[#F26A36] rounded-full" style={{ width: `${p.progressPercent}%` }} />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-400">Capital Value:</span>
                  <strong className="text-slate-900 dark:text-white font-mono">{formatCurrency(p.budgetXaf)}</strong>
                </div>
              </div>
            </div>

            <div className="p-5 pt-3 border-t border-slate-100 dark:border-[#262B37] flex items-center justify-between">
              <button
                onClick={() => handleTogglePublish(p.id, p.isPublishedToPortfolio)}
                className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-md flex items-center gap-1 ${
                  p.isPublishedToPortfolio ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-100 dark:bg-[#0D0F12] text-slate-400'
                }`}
              >
                <Globe size={12} /> {p.isPublishedToPortfolio ? 'Live on Web' : 'Draft'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(p)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
                >
                  <Edit3 size={15} />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
