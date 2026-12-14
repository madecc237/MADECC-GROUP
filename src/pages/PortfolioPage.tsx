import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, ArrowRight, X, ShieldCheck, HardHat, Plus, Edit2, Trash2, Camera, AlertCircle } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { db } from '../services/firebase';
import { uploadMediaFile } from '../services/mediaService';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp, deleteDoc } from 'firebase/firestore';

const DEFAULT_PROJECTS = [
  { 
    id: 'default-1', 
    title: 'Maritime Executive Tower', 
    location: 'Yaoundé, Central District', 
    category: 'Commercial', 
    img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800',
    lead: 'Dr. Marc-Antoine Dembélé',
    duration: '22 Months',
    volume: '8,400 m³ C40/50 Concrete',
    steel: '1,200 Tons High-Yield Reinforcement',
    specs: 'A 22-story commercial core utilizing state-of-the-art sliding shutter frameworks and pre-stressed tension tendons. Designed fully under Eurocode 2 (EN 1992-1-1) with dual central elevator shafts serving as primary shear-bearing walls to absorb dynamic wind vectors and geotechnical tremors.'
  },
  { 
    id: 'default-2', 
    title: 'Bastos Residential Complex', 
    location: 'Yaoundé, Bastos', 
    category: 'Residential', 
    img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=800',
    lead: 'Eng. Estelle Kamdem',
    duration: '16 Months',
    volume: '5,800 m³ C30/37 Concrete',
    steel: '720 Tons High-Yield Carbon-Steel',
    specs: 'An ultra-modern compound consisting of 6 separate structural residential blocks. Engineered with dynamic moisture barrier assemblies and high-grade thermal composite core cladding to assure maximum energy-saving parameters and microclimate regulation in tropical weather variables.'
  },
  { 
    id: 'default-3', 
    title: 'Industrial Cold Storage', 
    location: 'Kribi Deep Seaport Gate', 
    category: 'Industrial', 
    img: 'https://images.unsplash.com/photo-1581094751156-4d2621743048?auto=format&fit=crop&q=80&w=800',
    lead: 'Eng. Olivier Nguemo',
    duration: '12 Months',
    volume: '6,200 m³ High-Slump Rafting Concrete',
    steel: '980 Tons Structural Steel I-Beams',
    specs: 'Heavy load-bearing industrial transfer terminal spanning 22,000 square meters. Framed with high-strength structural steel trusses and resting upon friction pile caps sunk 34 meters deep. Incorporates extensive concrete raft slabs coated with thick industrial epoxy composites.'
  },
  { 
    id: 'default-4', 
    title: 'Civic Plaza Overpass', 
    location: 'Douala - Bassa District', 
    category: 'Civil Engineering', 
    img: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&q=80&w=800',
    lead: 'Dr. Marc-Antoine Dembélé',
    duration: '18 Months',
    volume: '9,600 m³ C50/60 Pre-Stressed Concrete',
    steel: '1,550 Tons High-Tensile Rebar Cables',
    specs: 'Four-lane urban traffic expansion overpass. Outfitted with pre-stressed cantilever spans and elastomeric seismic bearing pads. Geotechnical drilling confirmed dense bedrock anchoring, utilizing multi-axial tensioning parameters to ensure absolute structural balance under massive logistics tonnage.'
  },
  { 
    id: 'default-5', 
    title: 'Yaoundé Green Tech Hub', 
    location: 'Yaoundé, University District', 
    category: 'Commercial', 
    img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=800',
    lead: 'Eng. Olivier Nguemo',
    duration: '14 Months',
    volume: '4,100 m³ Eco-Aggregate Concrete',
    steel: '450 Tons Recycled High-Strength Steel',
    specs: 'A three-story green technologies research compound featuring thermoelectrical cooling structures, open natural lighting pathways, and double-skin glass ventilation covers. Designed strictly in coordination with LEED energy compliance guidelines and regional development frameworks.'
  },
  { 
    id: 'default-6', 
    title: 'Mvan Logistics Warehouse', 
    location: 'Yaoundé, Mvan Depot', 
    category: 'Industrial', 
    img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=800',
    lead: 'Eng. Estelle Kamdem',
    duration: '10 Months',
    volume: '3,800 m³ High-Durability C25/30 Concrete',
    steel: '650 Tons Steel Frame Assemblies',
    specs: 'Industrial storage and material staging facility built as a prime logistical hub for regional imports and exports. The flooring system is reinforced with dense double steel lattices and aggregate fillers, certified to withhold up to 60 kN per square meter of continuous heavy machinery weight.'
  }
];

export const PortfolioPage: React.FC = () => {
  const [projectsList, setProjectsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  
  // Admin Mode states
  const [isAdmin, setIsAdmin] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<any>({
    title: '', location: '', category: 'Commercial', img: '',
    lead: '', duration: '', volume: '', steel: '', specs: ''
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Status & Telemetry
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'published' | 'error'>('idle');
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    // Check local session
    const sessionKey = localStorage.getItem('krr_session_key') || localStorage.getItem('madecc_session_key');
    if (sessionKey) {
      setIsAdmin(true);
    }

    // Bind real-time snapshot listener
    const q = query(collection(db, 'projectUpdates'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProjectsList(data.length > 0 ? data : DEFAULT_PROJECTS);
      setLoading(false);
    }, (error) => {
      console.error('Failed to stream projectUpdates:', error);
      setProjectsList(DEFAULT_PROJECTS);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadingImage(true);
      setSaveError(null);
      try {
        const downloadUrl = await uploadMediaFile(file, file.name, 'Content Editor (PortfolioPage)');
        setImagePreview(downloadUrl);
        setEditForm((prev: any) => ({ ...prev, img: downloadUrl }));
      } catch (err: any) {
        console.error('Storage upload failed:', err);
        setSaveError(`Upload fail: ${err.message || err}`);
        alert(`Storage upload failure: ${err.message || err}`);
      } finally {
        setUploadingImage(false);
      }
    }
  };

  const handleSaveProject = async () => {
    if (!editForm.title || !editForm.location || !editForm.category || !editForm.specs) {
      return alert('Missing fields: please fulfill structural specifications.');
    }

    setSaveStatus('saving');
    setSaveError(null);

    try {
      const payload = {
        title: editForm.title,
        location: editForm.location,
        category: editForm.category,
        img: editForm.img || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800',
        lead: editForm.lead || 'KRR Inspector',
        duration: editForm.duration || 'Flexible',
        volume: editForm.volume || 'N/A',
        steel: editForm.steel || 'N/A',
        specs: editForm.specs,
        updatedAt: serverTimestamp(),
      };

      if (editForm.id && !editForm.id.startsWith('default-')) {
        await updateDoc(doc(db, 'projectUpdates', editForm.id), payload);
      } else {
        await addDoc(collection(db, 'projectUpdates'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      setSaveStatus('published');
      setIsEditing(false);
      setEditForm({
        title: '', location: '', category: 'Commercial', img: '',
        lead: '', duration: '', volume: '', steel: '', specs: ''
      });
      setImagePreview(null);
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err: any) {
      console.error('Firestore write failed:', err);
      setSaveStatus('error');
      setSaveError(`Firestore failure: ${err.message || err}`);
      alert(`Firestore publication failed: ${err.message || err}`);
    }
  };

  const handleDeleteProject = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (id.startsWith('default-')) {
      return alert('Notice: Preloaded assets can not be purged.');
    }

    if (window.confirm('Purge this project specification record permanently from database?')) {
      try {
        await deleteDoc(doc(db, 'projectUpdates', id));
      } catch (err: any) {
        console.error('Delete failed:', err);
        alert(`Deletion failure: ${err.message || err}`);
      }
    }
  };

  const startNewProject = () => {
    setEditForm({
      title: '', location: '', category: 'Commercial', img: '',
      lead: '', duration: '', volume: '', steel: '', specs: ''
    });
    setImagePreview(null);
    setSaveError(null);
    setSaveStatus('idle');
    setIsEditing(true);
  };

  const startEditProject = (p: any, e: React.MouseEvent) => {
    e.stopPropagation();
    if (p.id.startsWith('default-')) {
      return alert('Notice: Default projects are read-only templates. Start a new custom project instead.');
    }
    setEditForm(p);
    setImagePreview(p.img);
    setSaveError(null);
    setSaveStatus('idle');
    setIsEditing(true);
  };

  return (
    <div className="pt-32 pb-20">
      <Helmet>
        <title>Our Portfolio & Projects - KRR Group Construction Conglomerate</title>
        <meta name="description" content="Explore KRR Group's heavy-duty industrial towers, commercial plazas, overpasses, and regional logistics depots. Our projects stand as civil engineering marvels in Cameroon." />
        <meta name="keywords" content="construction projects cameroon, portfolio heavy civil, commercial logistics towers, civil infrastructures projects" />
        <link rel="canonical" href="https://krrgroup.online/portfolio" />
      </Helmet>

      {/* Detail Modal Overlay */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/85 backdrop-blur-md overflow-y-auto"
            onClick={() => setSelectedProject(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-white dark:bg-[#161920] border border-slate-200 dark:border-[#F26A36]/30 rounded-[2.5rem] p-8 md:p-12 max-w-3xl w-full space-y-8 shadow-2xl relative text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <button 
                onClick={() => setSelectedProject(null)}
                className="absolute top-6 right-6 text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
              
              <div className="space-y-4">
                <span className="px-3 py-1 bg-[#F26A36] text-white text-[9px] font-black uppercase tracking-widest rounded inline-block">
                  {selectedProject.category}
                </span>
                <h3 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">
                  {selectedProject.title}
                </h3>
                <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase">
                  <MapPin size={12} className="text-[#F26A36]" />
                  {selectedProject.location}
                </div>
              </div>

              <div className="w-full h-64 rounded-2xl overflow-hidden border border-slate-200 dark:border-[#262B37]">
                <img src={selectedProject.img} alt={selectedProject.title} className="w-full h-full object-cover" />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 bg-slate-50 dark:bg-[#0D0F12] rounded-2xl border border-slate-100 dark:border-white/5">
                <div>
                  <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Project Lead</span>
                  <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{selectedProject.lead}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Duration</span>
                  <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{selectedProject.duration}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Material Volume</span>
                  <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{selectedProject.volume}</span>
                </div>
                <div>
                  <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest">Structural Steel</span>
                  <span className="text-xs font-black text-slate-900 dark:text-white uppercase">{selectedProject.steel}</span>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase dark:text-white border-b border-slate-200 dark:border-white/10 pb-2">Technical Summary & Structural Standards</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium uppercase tracking-tight leading-relaxed">
                  {selectedProject.specs}
                </p>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setSelectedProject(null)}
                  className="flex-1 py-4 bg-[#F26A36] text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] transition-all"
                >
                  Close Specification Suite
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Creator Dialog */}
      <AnimatePresence>
        {isEditing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[201] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#11141B] border border-[#262B37] rounded-[2.5rem] p-8 md:p-12 max-w-2xl w-full space-y-6 text-left"
            >
              <div className="flex justify-between items-center border-b border-[#262B37] pb-4">
                <h2 className="text-2xl font-black uppercase text-white tracking-tighter">
                  {editForm.id ? 'Modify Project Spec' : 'Launch Project Spec'}
                </h2>
                <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-white"><X size={24} /></button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500">Project Headline</label>
                  <input 
                    type="text" 
                    value={editForm.title}
                    onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-3 text-xs text-white focus:border-[#F26A36] focus:outline-none"
                    placeholder="E.g., Bastos Residential Complex"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500">Location MapPin</label>
                  <input 
                    type="text" 
                    value={editForm.location}
                    onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-3 text-xs text-white focus:border-[#F26A36] focus:outline-none"
                    placeholder="E.g., Yaoundé, Bastos"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500">Category Tag</label>
                  <select 
                    value={editForm.category}
                    onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-3 text-xs text-white focus:border-[#F26A36] focus:outline-none"
                  >
                    <option>Commercial</option>
                    <option>Residential</option>
                    <option>Industrial</option>
                    <option>Civil Engineering</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500">Project Manager / Lead</label>
                  <input 
                    type="text" 
                    value={editForm.lead}
                    onChange={(e) => setEditForm({...editForm, lead: e.target.value})}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-3 text-xs text-white focus:border-[#F26A36] focus:outline-none"
                    placeholder="E.g., Eng. Estelle Kamdem"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500">Milestone Duration</label>
                  <input 
                    type="text" 
                    value={editForm.duration}
                    onChange={(e) => setEditForm({...editForm, duration: e.target.value})}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-3 text-xs text-white focus:border-[#F26A36] focus:outline-none"
                    placeholder="E.g., 22 Months"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500">Concrete Volume Capacity</label>
                  <input 
                    type="text" 
                    value={editForm.volume}
                    onChange={(e) => setEditForm({...editForm, volume: e.target.value})}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-3 text-xs text-white focus:border-[#F26A36] focus:outline-none"
                    placeholder="E.g., 8,400 m³"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500">Steel Load tonnage</label>
                  <input 
                    type="text" 
                    value={editForm.steel}
                    onChange={(e) => setEditForm({...editForm, steel: e.target.value})}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-3 text-xs text-white focus:border-[#F26A36] focus:outline-none"
                    placeholder="E.g., 1,200 Tons"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-500 flex justify-between">
                    Rendering Visual
                    {imagePreview && (
                      <button onClick={() => { setImagePreview(null); setEditForm({...editForm, img: ''}); }} className="text-[#F26A36] hover:underline">Purge</button>
                    )}
                  </label>
                  <div 
                    onClick={() => !uploadingImage && fileInputRef.current?.click()}
                    className="h-[46px] border border-dashed border-[#262B37] rounded-xl flex items-center justify-center cursor-pointer hover:border-[#F26A36]/50 transition-all relative overflow-hidden"
                  >
                    {uploadingImage ? (
                      <span className="text-[8px] font-black uppercase text-[#F26A36] tracking-widest animate-pulse">Uploading...</span>
                    ) : imagePreview ? (
                      <span className="text-[8px] font-black uppercase text-emerald-500">✓ Upload Completed</span>
                    ) : (
                      <span className="text-[8px] font-black uppercase text-slate-500">Select File</span>
                    )}
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleImageChange} 
                      className="hidden" 
                      accept="image/*" 
                      disabled={uploadingImage}
                    />
                  </div>
                </div>
              </div>

              {saveError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-xl font-bold uppercase tracking-tight flex items-center gap-2">
                  <AlertCircle size={14} /> {saveError}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-500">Technical summary & Structural standards</label>
                <textarea 
                  rows={4}
                  value={editForm.specs}
                  onChange={(e) => setEditForm({...editForm, specs: e.target.value})}
                  className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-3 text-xs text-white focus:border-[#F26A36] focus:outline-none"
                  placeholder="E.g., Designed fully under Eurocode 2 with sliding shutter frameworks..."
                />
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={handleSaveProject}
                  disabled={uploadingImage || saveStatus === 'saving'}
                  className="flex-1 py-4 bg-[#F26A36] text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-[#ff7b4b] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saveStatus === 'saving' ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Saving Project...
                    </>
                  ) : saveStatus === 'published' ? (
                    '✓ Published Successfully'
                  ) : (
                    'Commit Project to Directory'
                  )}
                </button>
                <button 
                  onClick={() => setIsEditing(false)}
                  disabled={saveStatus === 'saving'}
                  className="px-8 py-4 bg-white/5 text-white text-[10px] font-black uppercase tracking-widest rounded-xl border border-[#262B37] hover:bg-white/10"
                >
                  Abort
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Title Section */}
      <section className="container mx-auto px-6 mb-20 relative">
        <div className="flex justify-between items-end flex-wrap gap-4">
          <div>
            <motion.h2 
              initial={{ opacity: 0, letterSpacing: '0.5em' }}
              whileInView={{ opacity: 1, letterSpacing: '0.2em' }}
              viewport={{ once: true }}
              className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F26A36] mb-4"
            >
              Case Studies
            </motion.h2>
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 dark:text-white leading-[0.9] mb-4 uppercase"
            >
              PROJECTS OF <br />
              <span className="text-[#F26A36]">SIGNIFICANCE.</span>
            </motion.h1>
          </div>
          
          {isAdmin && (
            <motion.button 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={startNewProject}
              className="py-4 px-6 bg-[#F26A36] text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-[#ff7b4b] transition-all flex items-center gap-2 cursor-pointer shadow-xl shadow-[#F26A36]/15"
            >
              <Plus size={14} /> Launch Project Spec
            </motion.button>
          )}
        </div>
      </section>

      {/* Grid of Projects */}
      <section className="container mx-auto px-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 min-h-[300px] space-y-4">
            <div className="w-10 h-10 border-4 border-[#F26A36] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-black uppercase text-slate-500 tracking-widest animate-pulse">Retrieved Centralized Archive...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {projectsList.map((p, i) => (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(i * 0.1, 0.4) }}
                key={p.id}
                className="group cursor-pointer relative"
                onClick={() => setSelectedProject(p)}
              >
                {/* Admin quick buttons overlaid on image */}
                {isAdmin && (
                  <div className="absolute top-4 right-4 z-50 flex gap-2">
                    <button 
                      onClick={(e) => startEditProject(p, e)}
                      disabled={p.id.startsWith('default-')}
                      className="p-2.5 bg-black/70 backdrop-blur-md rounded-xl text-yellow-500 hover:bg-[#F26A36] hover:text-white transition-all border border-yellow-500/25 disabled:opacity-30 disabled:hover:bg-black/70 disabled:hover:text-yellow-500"
                      title={p.id.startsWith('default-') ? "Preloaded template is read-only" : "Modify spec"}
                    >
                      <Edit2 size={12} />
                    </button>
                    <button 
                      onClick={(e) => handleDeleteProject(p.id, e)}
                      disabled={p.id.startsWith('default-')}
                      className="p-2.5 bg-black/70 backdrop-blur-md rounded-xl text-red-500 hover:bg-red-600 hover:text-white transition-all border border-red-500/25 disabled:opacity-30 disabled:hover:bg-black/70 disabled:hover:text-red-500"
                      title={p.id.startsWith('default-') ? "Preloaded template is read-only" : "Purge spec"}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}

                <div className="relative h-[500px] rounded-3xl overflow-hidden mb-6 border border-slate-100 dark:border-white/5">
                  <img 
                    src={p.img} 
                    alt={p.title} 
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6">
                    <span className="px-3 py-1 bg-[#F26A36] text-white text-[9px] font-black uppercase tracking-widest rounded mb-3 inline-block">
                      {p.category}
                    </span>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">{p.title}</h3>
                    <div className="flex items-center gap-2 text-slate-300 text-[10px] font-bold uppercase mt-2">
                      <MapPin size={12} className="text-[#F26A36]" />
                      {p.location}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center px-4">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none flex items-center gap-2">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    Structural Audit Passed
                  </p>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setSelectedProject(p); }}
                    className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#F26A36] hover:gap-4 transition-all"
                  >
                    Full Specs <ArrowRight size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
