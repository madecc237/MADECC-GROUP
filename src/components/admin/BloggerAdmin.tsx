import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  PenTool, 
  Plus, 
  Upload, 
  Trash2, 
  Edit3, 
  Eye, 
  Globe, 
  Calendar, 
  User, 
  CheckCircle2, 
  Image as ImageIcon,
  Tag
} from 'lucide-react';
import { db } from '../../services/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { uploadConstructionFile } from '../../services/api';
import { MediaUploadPreview } from './MediaUploadPreview';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  author: string;
  readTime: string;
  publishedAt: string;
  imageUrl: string;
  excerpt: string;
  content: string;
  isPublished: boolean;
}

const INITIAL_POSTS: BlogPost[] = [
  {
    id: 'post-1',
    title: 'Deep Foundation Piling in Tropical Clay Formations of Yaoundé',
    slug: 'deep-foundation-piling-yaounde',
    category: 'Geotechnical Engineering',
    author: 'Jean-Paul Ndi, Chief Structural Engineer',
    readTime: '6 min read',
    publishedAt: '2026-05-15',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1000',
    excerpt: 'Analyzing soil compressibility, bored cast-in-situ piling techniques, and SPT borehole load calculations in Central African high-precipitation zones.',
    content: 'Tropical lateritic clay soils pose unique structural challenges for 20+ story commercial towers. In this technical paper, we break down bored piling down to 25 meters, polymer drilling fluid stabilization, and integrity ultrasonic cross-hole sonic logging (CSL).',
    isPublished: true
  },
  {
    id: 'post-2',
    title: 'Post-Tensioned Slabs vs Traditional Reinforced Concrete in Skyscraper Construction',
    slug: 'post-tensioned-slabs-vs-reinforced-concrete',
    category: 'Structural Innovation',
    author: 'Bonaventure Kalou, Operations Lead',
    readTime: '8 min read',
    publishedAt: '2026-05-02',
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1000',
    excerpt: 'How unbonded post-tensioning tendons reduce slab thickness by 30%, eliminate column clutter, and accelerate construction cycle times to 7 days per floor.',
    content: 'Commercial office tenants demand wide, column-free floor plates. By adopting bonded and unbonded post-tensioning (PT) steel strands, structural engineers can expand spans up to 14 meters without exceeding deflection limits under Eurocode 2.',
    isPublished: true
  }
];

export const BloggerAdmin: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_POSTS);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Geotechnical Engineering',
    author: 'KRR Group Engineering Desk',
    readTime: '5 min read',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1000',
    excerpt: '',
    content: '',
    isPublished: true
  });

  useEffect(() => {
    try {
      const q = query(collection(db, 'blog_posts'), orderBy('publishedAt', 'desc'));
      const unsub = onSnapshot(q, (snap) => {
        if (!snap.empty) {
          const list: BlogPost[] = [];
          snap.forEach(d => list.push({ id: d.id, ...d.data() } as BlogPost));
          setPosts(list);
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
      const res = await uploadConstructionFile(file, 'blog_images');
      setForm(prev => ({ ...prev, imageUrl: res.downloadUrl }));
    } catch (err) {
      console.error(err);
      alert('Failed to upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const postData = {
      ...form,
      slug,
      publishedAt: new Date().toISOString().split('T')[0]
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, 'blog_posts', editingId), {
          ...postData,
          updatedAt: serverTimestamp()
        });
        setEditingId(null);
      } else {
        await addDoc(collection(db, 'blog_posts'), {
          ...postData,
          createdAt: serverTimestamp()
        });
      }
      setIsAdding(false);
      setForm({
        title: '',
        category: 'Geotechnical Engineering',
        author: 'KRR Group Engineering Desk',
        readTime: '5 min read',
        imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1000',
        excerpt: '',
        content: '',
        isPublished: true
      });
    } catch (err) {
      console.error(err);
      alert('Failed to save blog post.');
    }
  };

  const handleEdit = (p: BlogPost) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      category: p.category,
      author: p.author,
      readTime: p.readTime,
      imageUrl: p.imageUrl,
      excerpt: p.excerpt,
      content: p.content,
      isPublished: p.isPublished
    });
    setIsAdding(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this article?')) return;
    try {
      await deleteDoc(doc(db, 'blog_posts', id));
      setPosts(posts.filter(p => p.id !== id));
    } catch (e) {
      setPosts(posts.filter(p => p.id !== id));
    }
  };

  const handleTogglePublish = async (id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, 'blog_posts', id), { isPublished: !current });
    } catch (e) {
      setPosts(posts.map(p => p.id === id ? { ...p, isPublished: !current } : p));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37]">
        <div>
          <div className="flex items-center gap-2">
            <PenTool className="text-[#F26A36]" size={24} />
            <h2 className="text-xl font-black uppercase text-slate-900 dark:text-white">
              Engineering Blog & Editorial Studio
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Publish technical civil engineering insights, geotechnical case studies, and construction news.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingId(null);
            setIsAdding(!isAdding);
          }}
          className="px-4 py-2.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl hover:bg-[#ff7b4b] flex items-center gap-1.5 shadow-md shadow-[#F26A36]/20"
        >
          <Plus size={15} /> {isAdding ? 'Cancel' : 'Write New Article'}
        </button>
      </div>

      {/* Write Form */}
      {isAdding && (
        <form onSubmit={handleSavePost} className="bg-white dark:bg-[#161920] p-6 rounded-2xl border border-slate-200 dark:border-[#262B37] space-y-4 animate-in fade-in">
          <h3 className="text-sm font-black uppercase text-slate-900 dark:text-white">
            {editingId ? 'Edit Article' : 'Draft New Engineering Article'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Article Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
                placeholder="e.g. Deep Soil Stabilization Using Lime Columns"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs font-bold text-slate-900 dark:text-white"
              >
                <option value="Geotechnical Engineering">Geotechnical Engineering</option>
                <option value="Structural Innovation">Structural Innovation</option>
                <option value="Civil Infrastructure">Civil Infrastructure</option>
                <option value="FIDIC & Project Management">FIDIC & Project Management</option>
                <option value="Sustainable Green Building">Sustainable Green Building</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Author / Senior Engineer</label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Read Time</label>
              <input
                type="text"
                value={form.readTime}
                onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <MediaUploadPreview
              label="Article Featured Cover Photo / Technical Diagram"
              sublabel="Upload high-res cover image or structural diagram with interactive preview"
              value={form.imageUrl}
              folder="blog_images"
              onChange={(url) => setForm({ ...form, imageUrl: url })}
              onRemove={() => setForm({ ...form, imageUrl: '' })}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Short Excerpt *</label>
            <input
              type="text"
              required
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              placeholder="Brief 1-2 sentence hook for search engines & previews"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Full Article Body *</label>
            <textarea
              rows={6}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-xl text-xs leading-relaxed font-sans text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
              placeholder="Full technical article content..."
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="accent-[#F26A36]"
              />
              Publish to Public Website Blog
            </label>

            <button
              type="submit"
              className="px-6 py-2.5 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl hover:bg-[#ff7b4b]"
            >
              {editingId ? 'Save Edits' : 'Publish Article'}
            </button>
          </div>
        </form>
      )}

      {/* Posts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((p) => (
          <div key={p.id} className="bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] overflow-hidden shadow-sm flex flex-col justify-between">
            <div>
              <div className="relative h-48 overflow-hidden group">
                <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 bg-[#F26A36] text-white text-[10px] font-black uppercase rounded-lg">
                    {p.category}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-2">
                <div className="flex items-center gap-2 text-[11px] text-slate-400 font-bold">
                  <span>{p.publishedAt}</span> • <span>{p.readTime}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">{p.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {p.excerpt}
                </p>
              </div>
            </div>

            <div className="p-5 pt-3 border-t border-slate-100 dark:border-[#262B37] flex items-center justify-between">
              <button
                onClick={() => handleTogglePublish(p.id, p.isPublished)}
                className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-md flex items-center gap-1 ${
                  p.isPublished ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-100 dark:bg-[#0D0F12] text-slate-400'
                }`}
              >
                <Globe size={12} /> {p.isPublished ? 'Live on Blog' : 'Draft'}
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
