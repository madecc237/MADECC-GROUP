import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, User, ArrowRight, ShieldCheck, X, Plus, Edit2, Upload, Trash2, Camera } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { db } from '../services/firebase';
import { uploadMediaFile } from '../services/mediaService';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, doc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { Helmet } from 'react-helmet-async';

const DEFAULT_POSTS = [
  {
    id: "default-1",
    title: "Digital Twins in Central African Construction: Real-Time Structural Mapping",
    category: "Innovation",
    author: "KRR Technical Board",
    date: "May 25, 2026",
    img: "https://images.unsplash.com/photo-1581094751156-4d2621743048?auto=format&fit=crop&q=80&w=800",
    content: "As metropolitan hubs like Yaoundé and Douala undergo unprecedented high-modernity expansions, the structural engineering sector faces critical geological and scale challenges. Traditional static drafting has reached its limit; today, the implementation of Digital Twins powered by Building Information Modeling (BIM) is reorganizing how infrastructure assets are designed, executed, and monitored for multi-decade longevity.\n\nKRR Group stands at the forefront of this digital transition in Cameroon. By constructing precise coordinate-based digital replicas of our skyscrapers (such as the Bastos Residential Complex and the Maritime Executive Tower), our civil and structural engineers simulate active physical stress curves, thermal expansion indexes, and subterranean moisture migrations before heavy machinery ever touches the soil.\n\nDuring the concrete casting phase, specialized sensors embedded directly within the cured foundations feed back vital hydration datasets. These streams map out localized thermal deltas, enabling our digital command center to verify structural hardening and prevent micro-fissure configurations. This digital-twin feedback loop increases structural reliability by 24% and delivers a definitive mathematical baseline for external technical control bureaus (such as Labogen and ministerial aggregates) to inspect site progress safely."
  },
  {
    id: "default-2",
    title: "Adhering to Eurocode 2 in Cameroon: Structural Rebar Mapping Best Practices",
    category: "Sustainability",
    author: "Dr. Marc-Antoine Dembélé",
    date: "April 18, 2026",
    img: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=800",
    content: "Designing reinforced concrete structures in tropical and clay-rich soil environments requires strict compliance with high-tolerance safety margins. While historical projects in Cameroon relied on classical French BAEL models, modern engineering demands the rigorous precision of Eurocode 2 (EN 1992-1-1) for designing structural slabs, load-bearing core columns, and subterranean retaining walls.\n\nAt KRR Group, Eurocode 2 compliance begins with structural rebar mapping and exact concrete coverage allocation. Tropical climates exhibit elevated relative humidity, which accelerates carbonation depths in cured concrete. Without proper coverage, atmospheric moisture can breach the concrete matrix, leading to electrochemical rebar oxidation (corrosion) and eventual structural spalling.\n\nTo mitigate these risks, our senior design team implements a minimum nominal concrete cover (Cnom) of 45mm to 50mm for all underground pile caps and structural grades. Furthermore, we mandate the use of high-yield carbon-steel rebars paired with meticulously calculated stirrup spacing to withstand dynamic seismic shearing. This systematic focus on nominal coverage, compressive strength classes (utilizing standard C30/37 structural mixes), and robust rebar configurations ensures that our buildings possess a minimum hundred-year structural life span, remaining immune to regional climate stress."
  },
  {
    id: "default-3",
    title: "Geotechnical Engineering: Mitigating Subterranean Soil Settling in Yaoundé",
    category: "Safety",
    author: "Eng. Estelle Kamdem",
    date: "March 11, 2026",
    img: "https://images.unsplash.com/photo-1513828583688-c52646db42da?auto=format&fit=crop&q=80&w=800",
    content: "Soil mechanics represent the literal foundation of physical civil engineering. In Yaoundé, the topographical variety of rolling granite hills flanked by clay-dominant lowlands presents substantial challenges for foundation engineers. Saturated clay terrains exhibit extreme volumetric changes—welling during tropical wet seasons and contracting dramatically in dry seasons—resulting in differential structural settling if foundations are improperly designed.\n\nTo secure structures against these shifting subsurface layers, KRR Group employs advanced geotechnical modeling as the primary gatekeeper of site work. Our diagnostic protocol begins with deep core boring to extract geological strata samples up to 35 meters below ground level. Then, dynamic cone penetration tests (DCPT) are run on-site to map subterranean bearing capacities (kPa).\n\nFor high-rise developments located in variable geologies, classical shallow spread footings are entirely bypassed in favor of deep structural foundations. We construct cast-in-place friction piles locked directly into subterranean stable granite bedrock, connected via rigid concrete grade beams. For intermediate heights, multi-axial reinforced raft foundations are laid to distribute overall building gravity uniformly, eliminating the risk of tilted settlement and preserving structural equilibrium for decades."
  }
];

export const BlogPage: React.FC = () => {
  const { t } = useTranslation();
  const [posts, setPosts] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedPost, setSelectedPost] = React.useState<any | null>(null);
  const [subscribed, setSubscribed] = React.useState(false);
  const [email, setEmail] = React.useState('');
  
  // Admin Mode states
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [isEditing, setIsEditing] = React.useState(false);
  const [editForm, setEditForm] = React.useState<any>({ title: '', content: '', author: '', category: 'Innovation', img: '' });
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Loading & uploading states
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [saveStatus, setSaveStatus] = React.useState<'idle' | 'saving' | 'published' | 'error'>('idle');
  const [saveError, setSaveError] = React.useState<string | null>(null);

  React.useEffect(() => {
    // Check if user is authorized via session storage or similar
    const hasKey = localStorage.getItem('krr_session_key') || localStorage.getItem('madecc_session_key');
    if (hasKey) setIsAdmin(true);

    const q = query(collection(db, 'civilInsights'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPosts(postsData.length > 0 ? postsData : DEFAULT_POSTS);
      setLoading(false);
    }, (error) => {
      console.error("Failed to stream civilInsights: ", error);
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
        const downloadUrl = await uploadMediaFile(file, file.name, 'Content Editor (BlogPage)');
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

  const savePost = async () => {
    if (!editForm.title || !editForm.content) return alert('Protocol Error: Incomplete manifest.');
    
    setSaveStatus('saving');
    setSaveError(null);
    try {
      const payload = {
        title: editForm.title,
        content: editForm.content,
        author: editForm.author || 'KRR Executive Board',
        category: editForm.category || 'Innovation',
        img: editForm.img || '',
        seoTags: editForm.title.toLowerCase().replace(/\s+/g, '-'),
        updatedAt: serverTimestamp(),
      };

      if (editForm.id) {
        await updateDoc(doc(db, 'civilInsights', editForm.id), payload);
      } else {
        await addDoc(collection(db, 'civilInsights'), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      setSaveStatus('published');
      setIsEditing(false);
      setEditForm({ title: '', content: '', author: '', category: 'Innovation', img: '' });
      setImagePreview(null);
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err: any) {
      console.error('Firestore write failed:', err);
      setSaveStatus('error');
      setSaveError(`Firestore failure: ${err.message || err}`);
      alert(`Firestore publication failed: ${err.message || err}`);
    }
  };

  const deletePost = async (id: string) => {
    if (window.confirm('Are you sure you want to purge this record from public access?')) {
      try {
        await deleteDoc(doc(db, 'civilInsights', id));
      } catch (err: any) {
        console.error('Purge failed:', err);
        alert(`Deletion failure: ${err.message || err}`);
      }
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 5000);
      setEmail('');
    }
  };

  return (
    <div className="pt-32 pb-20 relative">
      <Helmet>
        <title>KRR Group Construction Blog - Built Intelligence & Civil Engineering Insights</title>
        <meta name="description" content="Stay updated with the latest trends in civil engineering, digital twins, architectural simulation, and BIM workflows across Africa. Articles curated by KRR Group's technical operations boards." />
        <meta name="keywords" content="construction blogging, engineering innovations cameroon, digital twins infrastructure, bim models africa" />
        <link rel="canonical" href="https://krrgroup.online/blog" />
      </Helmet>
      <AnimatePresence>
        {isEditing && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#161920] border border-[#F26A36]/30 rounded-[2.5rem] p-8 max-w-3xl w-full space-y-6 shadow-2xl my-8"
            >
               <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black uppercase tracking-tighter text-white">
                    {editForm.id ? 'Modify Public Intel' : 'New Knowledge Node'}
                  </h3>
                  <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-white"><X size={24} /></button>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-500">Node Headline</label>
                      <input 
                        type="text" 
                        value={editForm.title}
                        onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                        className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-4 text-sm text-white focus:border-[#F26A36] focus:outline-none"
                        placeholder="Future-Proofing..."
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-500">Analysis Categorization</label>
                      <select 
                        value={editForm.category}
                        onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                        className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-4 text-sm text-white focus:border-[#F26A36] focus:outline-none"
                      >
                        <option>Innovation</option>
                        <option>Sustainability</option>
                        <option>Safety</option>
                        <option>Internal</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-500 flex justify-between">
                      Visual Signature (Thumbnail)
                      {imagePreview && <button onClick={() => { setImagePreview(null); setEditForm({...editForm, img: ''}); }} className="text-[#F26A36] hover:underline">Purge Image</button>}
                    </label>
                    <div 
                      onClick={() => !uploadingImage && fileInputRef.current?.click()}
                      className="h-[124px] border-2 border-dashed border-[#262B37] rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-[#F26A36]/50 transition-all relative overflow-hidden group"
                    >
                      {uploadingImage ? (
                        <div className="flex flex-col items-center justify-center space-y-2">
                          <div className="w-6 h-6 border-2 border-[#F26A36] border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-[8px] font-black uppercase text-[#F26A36] tracking-widest animate-pulse">Uploading to Storage...</span>
                        </div>
                      ) : imagePreview || editForm.img ? (
                        <img src={imagePreview || editForm.img} alt="Preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <>
                          <Camera size={24} className="text-slate-700 mb-2" />
                          <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">Transmit Imagery</span>
                        </>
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
                 <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-xs rounded-xl font-bold uppercase tracking-tight">
                   {saveError}
                 </div>
               )}

               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-500">Technical Briefing (Content)</label>
                  <textarea 
                    rows={8}
                    value={editForm.content}
                    onChange={(e) => setEditForm({...editForm, content: e.target.value})}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl p-4 text-sm text-white font-mono focus:border-[#F26A36] focus:outline-none"
                    placeholder="Deep analysis goes here..."
                  ></textarea>
               </div>

               <div className="flex gap-4">
                  <button 
                    onClick={savePost}
                    disabled={uploadingImage || saveStatus === 'saving'}
                    className="flex-1 py-4 bg-[#F26A36] text-white text-[10px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-[#F26A36]/20 transition-all hover:scale-[1.02] disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {saveStatus === 'saving' ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Saving to Chain...
                      </>
                    ) : saveStatus === 'published' ? (
                      '✓ Published Successfully'
                    ) : (
                      'Commit to Public Chain'
                    )}
                  </button>
                  <button 
                    onClick={() => setIsEditing(false)}
                    disabled={saveStatus === 'saving'}
                    className="px-8 py-4 bg-white/5 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl border border-[#262B37] hover:bg-white/10"
                  >
                    Abort
                  </button>
               </div>
            </motion.div>
          </motion.div>
        )}

        {selectedPost && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#161920] border border-[#F26A36]/30 rounded-[2.5rem] p-10 max-w-2xl w-full text-center space-y-6 shadow-2xl relative overflow-hidden"
            >
              <button 
                onClick={() => setSelectedPost(null)}
                className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>
              <div className="w-20 h-20 bg-[#F26A36]/10 rounded-full flex items-center justify-center mx-auto text-[#F26A36]">
                <ShieldCheck size={40} />
              </div>
              <div className="space-y-4">
                <h3 className="text-3xl font-black uppercase tracking-tighter text-white">
                  {selectedPost.title}
                </h3>
                <div className="flex justify-center gap-4 text-[10px] font-black uppercase text-slate-500 tracking-widest">
                  <span>{selectedPost.createdAt?.toDate ? selectedPost.createdAt.toDate().toLocaleDateString() : selectedPost.date || 'Live Transmission'}</span>
                  <span>{selectedPost.author}</span>
                </div>
                
                {selectedPost.img && (
                  <div className="w-full h-48 rounded-2xl overflow-hidden border border-[#262B37]">
                    <img src={selectedPost.img} alt="" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="h-px w-20 bg-[#F26A36]/30 mx-auto" />
                <div className="text-slate-400 font-medium text-sm leading-relaxed text-left max-h-[300px] overflow-y-auto pr-4 custom-scrollbar">
                  {selectedPost.content ? (
                    <p className="whitespace-pre-wrap">{selectedPost.content}</p>
                  ) : (
                    <p>
                      This technical briefing is currently under classification. Our structural signature requires deep dives into {selectedPost.category?.toLowerCase() || 'engineering'} methodologies that are proprietary to KRR GROUP. 
                      <br /><br />
                      To request the full 45-page PDF audit including stress-test data and BIM models, please coordinate with our communications triage at <span className="text-[#F26A36]">kreboya603@gmail.com / notifications@krrgroup.online</span> with reference "AUDIT-{selectedPost.id}-2026".
                    </p>
                  )}
                </div>
              </div>
              <button 
                onClick={() => setSelectedPost(null)}
                className="w-full py-4 bg-[#F26A36] text-white text-[10px] font-black uppercase tracking-widest rounded-2xl"
              >
                Acknowledge Data
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="container mx-auto px-6 mb-20 flex justify-between items-end">
        <div>
          <motion.h2 
            initial={{ opacity: 0, letterSpacing: '0.5em' }}
            whileInView={{ opacity: 1, letterSpacing: '0.2em' }}
            viewport={{ once: true }}
            className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F26A36] mb-4"
          >
            {t('blog.subtitle')}
          </motion.h2>
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-5xl md:text-7xl font-black tracking-tighter text-slate-900 dark:text-white leading-[0.9] mb-8 uppercase"
          >
            {t('blog.title')}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-500 dark:text-slate-400 font-bold uppercase tracking-tight max-w-xl"
          >
            {t('blog.description')}
          </motion.p>
        </div>

        {isAdmin && (
          <motion.button 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => {
              setEditForm({ title: '', content: '', author: '', category: 'Innovation', img: '' });
              setImagePreview(null);
              setIsEditing(true);
            }}
            className="px-8 py-4 bg-white dark:bg-[#161920] border border-[#F26A36]/30 text-[#F26A36] text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl hover:bg-[#F26A36] hover:text-white transition-all flex items-center gap-3"
          >
            <Plus size={16} /> Init New Feed
          </motion.button>
        )}
      </section>

      <section className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {posts.map((post, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={post.id}
            className="group cursor-pointer relative"
          >
            {isAdmin && (
              <div className="absolute top-4 right-4 z-10 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button 
                  onClick={(e) => { e.stopPropagation(); setEditForm(post); setImagePreview(post.img); setIsEditing(true); }}
                  className="p-3 bg-black/60 backdrop-blur-md rounded-xl text-white hover:text-[#F26A36] transition-colors shadow-xl"
                 >
                    <Edit2 size={16} />
                 </button>
                 <button 
                  onClick={(e) => { e.stopPropagation(); deletePost(post.id); }}
                  className="p-3 bg-red-600/60 backdrop-blur-md rounded-xl text-white hover:bg-red-600 transition-colors shadow-xl"
                 >
                    <Trash2 size={16} />
                 </button>
              </div>
            )}
            <div onClick={() => setSelectedPost(post)}>
              <div className="h-64 rounded-3xl overflow-hidden mb-6 relative">
                <img 
                  src={post.img || 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=800'} 
                  alt={post.title} 
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-white/90 dark:bg-[#0D0F12]/90 backdrop-blur-md rounded-lg text-[9px] font-black uppercase text-[#F26A36] tracking-widest">{post.category}</span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-4 text-[9px] font-black uppercase text-slate-400 tracking-widest">
                    <div className="flex items-center gap-1"><Calendar size={12} /> {post.createdAt?.toDate ? post.createdAt.toDate().toLocaleDateString() : post.date || 'Live'}</div>
                    <div className="flex items-center gap-1"><User size={12} /> {post.author}</div>
                </div>
                <h3 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter group-hover:text-[#F26A36] transition-colors leading-[1.1]">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium uppercase tracking-tight leading-relaxed line-clamp-3">
                  {post.content}
                </p>
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedPost(post); }}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[#F26A36] hover:gap-4 transition-all pt-2"
                >
                  {t('blog.readMore')} <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
        {loading && <div className="col-span-full py-20 text-center text-[10px] font-black uppercase tracking-[0.4em] animate-pulse">Syncing with Mainframe...</div>}
      </section>

      {/* Newsletter / AdSense Friendly Block */}
      <section className="mt-32 border-t border-slate-100 dark:border-[#262B37] py-24">
        <div className="container mx-auto px-6 bg-slate-50 dark:bg-[#161920] rounded-[3rem] p-12 md:p-24 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <h3 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">
              {t('blog.weeklyBrief')}
            </h3>
            <p className="text-slate-500 font-medium uppercase tracking-tight italic">
              {t('blog.subscribeDesc')}
            </p>
          </div>
          <div className="w-full md:w-auto">
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-4">
               <input 
                 type="email" 
                 value={email}
                 onChange={(e) => setEmail(e.target.value)}
                 required
                 placeholder="ENGINEER@KRRGROUP.COM" 
                 className="px-8 py-5 bg-white dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-2xl text-xs font-black uppercase tracking-widest focus:outline-none focus:border-[#F26A36]" 
               />
               <button 
                type="submit"
                className="px-10 py-5 bg-[#F26A36] text-white font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-[#F26A36]/20 hover:scale-105 active:scale-95 transition-all"
               >
                 {subscribed ? t('blog.subscribed') : t('blog.subscribe')}
               </button>
            </form>
            {subscribed && (
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-[10px] font-black text-[#F26A36] uppercase tracking-widest"
              >
                {t('blog.accessGranted')}
              </motion.p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
