import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Layers, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  Check, 
  MoveUp, 
  MoveDown, 
  Globe, 
  Search, 
  Sliders, 
  Sparkles,
  Save,
  CheckCircle2,
  X,
  FileText,
  Layout,
  Code,
  ArrowRight
} from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { CmsPage, CmsSection, BlockType } from '../../types/cms';

const AVAILABLE_BLOCKS: { type: BlockType; name: string; description: string }[] = [
  { type: 'hero', name: 'Hero Banner', description: 'High-impact headline, subheadline, background imagery, and CTA buttons' },
  { type: 'statistics', name: 'Corporate Metrics & Stats', description: 'Key figures like completed sites, managed capital, safety index' },
  { type: 'services', name: 'Engineering Capabilities', description: 'Interactive grid of civil engineering, structural, and geotechnical services' },
  { type: 'projects', name: 'Featured Projects Showcase', description: 'High-profile infrastructure portfolio with category filtering' },
  { type: 'calculator', name: 'Parametric Cost Calculator', description: 'Instant virtual budget estimator & BOQ take-off module' },
  { type: 'developer-cta', name: 'Developer Platform Banner', description: 'High-tech promotion for KRR Group Paid Calculation APIs & SDKs' },
  { type: 'testimonials', name: 'Client & Partner Endorsements', description: 'Quotes and reviews from government authorities and enterprise partners' },
  { type: 'faq', name: 'Technical FAQ Accordion', description: 'Structural, tender, and procurement advisory questions' },
  { type: 'contact-form', name: 'Interactive Inquiry Form', description: 'Direct contact and project brief submission block' },
  { type: 'rich-text', name: 'Rich Editorial Content', description: 'Custom formatted text, markdown, and engineering specifications' }
];

export const PagesCmsAdmin: React.FC<{ sessionKey?: string }> = ({ sessionKey }) => {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [selectedPage, setSelectedPage] = useState<CmsPage | null>(null);
  const [isEditingPage, setIsEditingPage] = useState(false);
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [editingSection, setEditingSection] = useState<CmsSection | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // New Page Form
  const [isCreatingPage, setIsCreatingPage] = useState(false);
  const [newPageForm, setNewPageForm] = useState({
    title: '',
    slug: '',
    description: '',
    status: 'published' as 'published' | 'draft'
  });

  useEffect(() => {
    loadPages();
  }, []);

  const loadPages = async () => {
    const data = await cmsService.getPages();
    setPages(data);
    if (!selectedPage && data.length > 0) {
      setSelectedPage(data[0]);
    } else if (selectedPage) {
      const updated = data.find(p => p.id === selectedPage.id);
      if (updated) setSelectedPage(updated);
    }
  };

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageForm.title || !newPageForm.slug) return;

    const pageId = `page-${newPageForm.slug.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const newPage: CmsPage = {
      id: pageId,
      title: newPageForm.title,
      slug: newPageForm.slug.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      description: newPageForm.description,
      status: newPageForm.status,
      order: pages.length + 1,
      sections: [
        {
          id: `sec-${Date.now()}`,
          blockType: 'hero',
          name: `${newPageForm.title} Hero`,
          enabled: true,
          order: 1,
          content: {
            headline: newPageForm.title.toUpperCase(),
            subheadline: newPageForm.description || 'Welcome to KRR Group Engineering'
          }
        }
      ],
      seo: {
        metaTitle: `${newPageForm.title} - KRR Group Cameroon`,
        metaDescription: newPageForm.description || 'KRR Group civil engineering and infrastructure.'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await cmsService.savePage(newPage, sessionKey);
    await loadPages();
    setSelectedPage(newPage);
    setIsCreatingPage(false);
    setNewPageForm({ title: '', slug: '', description: '', status: 'published' });
  };

  const handleSaveCurrentPage = async () => {
    if (!selectedPage) return;
    await cmsService.savePage(selectedPage, sessionKey);
    await loadPages();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleDeletePage = async (pageId: string) => {
    if (confirm('Are you sure you want to delete this page? This cannot be undone.')) {
      await cmsService.deletePage(pageId, sessionKey);
      await loadPages();
      if (selectedPage?.id === pageId) {
        setSelectedPage(pages[0] || null);
      }
    }
  };

  const handleAddSection = (blockType: BlockType) => {
    if (!selectedPage) return;
    const blockDef = AVAILABLE_BLOCKS.find(b => b.type === blockType);
    const newSection: CmsSection = {
      id: `sec-${Date.now()}`,
      blockType,
      name: blockDef?.name || 'New Section',
      enabled: true,
      order: selectedPage.sections.length + 1,
      content: {}
    };

    const updated = {
      ...selectedPage,
      sections: [...selectedPage.sections, newSection]
    };
    setSelectedPage(updated);
    setIsAddingSection(false);
    setEditingSection(newSection);
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    if (!selectedPage) return;
    const newSections = [...selectedPage.sections];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSections.length) return;

    const temp = newSections[index];
    newSections[index] = newSections[targetIndex];
    newSections[targetIndex] = temp;

    // re-assign order numbers
    newSections.forEach((s, idx) => (s.order = idx + 1));

    setSelectedPage({ ...selectedPage, sections: newSections });
  };

  const handleToggleSection = (sectionId: string) => {
    if (!selectedPage) return;
    const updated = {
      ...selectedPage,
      sections: selectedPage.sections.map(s => s.id === sectionId ? { ...s, enabled: !s.enabled } : s)
    };
    setSelectedPage(updated);
  };

  const handleDeleteSection = (sectionId: string) => {
    if (!selectedPage) return;
    const updated = {
      ...selectedPage,
      sections: selectedPage.sections.filter(s => s.id !== sectionId)
    };
    setSelectedPage(updated);
    if (editingSection?.id === sectionId) setEditingSection(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F26A36]">
            <Layout size={14} />
            <span>KRR Page Builder & CMS Engine</span>
          </div>
          <h2 className="text-xl font-black uppercase text-white mt-1">Dynamic Pages & Block Sections</h2>
          <p className="text-xs text-slate-400 mt-1">
            Build, edit, reorder, and publish modular landing pages with integrated SEO metadata.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCreatingPage(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#262B37] hover:bg-[#323847] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all"
          >
            <Plus size={16} />
            <span>Create New Page</span>
          </button>
          <button
            onClick={handleSaveCurrentPage}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#F26A36]/20"
          >
            <Save size={16} />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {saveSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center gap-3 text-emerald-400 text-sm font-medium"
        >
          <CheckCircle2 size={18} />
          <span>Page structure and section content saved successfully to database.</span>
        </motion.div>
      )}

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Pages Selector */}
        <div className="bg-[#161920] p-4 rounded-2xl border border-[#262B37] space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Website Pages</h3>
          <div className="space-y-1.5">
            {pages.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPage(p)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                  selectedPage?.id === p.id
                    ? 'bg-[#F26A36] text-white'
                    : 'bg-[#0D0F12] text-slate-300 hover:text-white border border-[#262B37]'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <FileText size={14} />
                  <span className="truncate">{p.title}</span>
                </div>
                <span className="text-[10px] font-mono uppercase opacity-75">/{p.slug}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Selected Page Structure & Section Builder */}
        {selectedPage && (
          <div className="lg:col-span-3 space-y-6">
            {/* Page Metadata Overview */}
            <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
              <div className="flex items-center justify-between border-b border-[#262B37] pb-3">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-black uppercase text-white">{selectedPage.title}</h3>
                  <span className="text-xs font-mono text-[#F26A36] bg-[#0D0F12] px-2.5 py-1 rounded-lg border border-[#262B37]">
                    /{selectedPage.slug}
                  </span>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                    selectedPage.status === 'published' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {selectedPage.status}
                  </span>
                </div>

                {!selectedPage.isHomePage && (
                  <button
                    onClick={() => handleDeletePage(selectedPage.id)}
                    className="text-xs text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1"
                  >
                    <Trash2 size={14} />
                    <span>Delete Page</span>
                  </button>
                )}
              </div>

              {/* SEO & Meta */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="text-slate-400 font-bold uppercase mb-1 block">Meta Title (SEO)</label>
                  <input
                    type="text"
                    value={selectedPage.seo?.metaTitle || ''}
                    onChange={(e) => setSelectedPage({
                      ...selectedPage,
                      seo: { ...selectedPage.seo, metaTitle: e.target.value }
                    })}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
                  />
                </div>
                <div>
                  <label className="text-slate-400 font-bold uppercase mb-1 block">Meta Description</label>
                  <input
                    type="text"
                    value={selectedPage.seo?.metaDescription || ''}
                    onChange={(e) => setSelectedPage({
                      ...selectedPage,
                      seo: { ...selectedPage.seo, metaDescription: e.target.value }
                    })}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#F26A36]"
                  />
                </div>
              </div>
            </div>

            {/* Sections & Blocks List */}
            <div className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
              <div className="flex items-center justify-between border-b border-[#262B37] pb-3">
                <h4 className="text-sm font-black uppercase text-white flex items-center gap-2">
                  <Layers size={16} className="text-[#F26A36]" />
                  Modular Blocks & Sections ({selectedPage.sections.length})
                </h4>
                <button
                  onClick={() => setIsAddingSection(true)}
                  className="px-3 py-1.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase rounded-lg transition-all flex items-center gap-1"
                >
                  <Plus size={14} />
                  <span>Add Section Block</span>
                </button>
              </div>

              <div className="space-y-3">
                {selectedPage.sections.map((section, idx) => (
                  <div
                    key={section.id}
                    className={`p-4 rounded-xl border transition-all flex items-center justify-between ${
                      section.enabled 
                        ? 'bg-[#0D0F12] border-[#262B37]' 
                        : 'bg-[#0D0F12]/50 border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-[#161920] text-slate-400 font-mono text-xs flex items-center justify-center font-bold">
                        {idx + 1}
                      </span>
                      <div>
                        <h5 className="text-xs font-bold text-white flex items-center gap-2">
                          {section.name}
                          <span className="text-[10px] font-mono text-[#F26A36] bg-[#161920] px-1.5 py-0.5 rounded">
                            {section.blockType}
                          </span>
                        </h5>
                        <p className="text-[11px] text-slate-500">
                          {section.enabled ? 'Active on page' : 'Disabled (Hidden)'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleMoveSection(idx, 'up')}
                        disabled={idx === 0}
                        className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                        title="Move Up"
                      >
                        <MoveUp size={14} />
                      </button>
                      <button
                        onClick={() => handleMoveSection(idx, 'down')}
                        disabled={idx === selectedPage.sections.length - 1}
                        className="p-1.5 text-slate-400 hover:text-white disabled:opacity-30"
                        title="Move Down"
                      >
                        <MoveDown size={14} />
                      </button>
                      <button
                        onClick={() => handleToggleSection(section.id)}
                        className={`text-xs px-2.5 py-1 rounded-lg font-bold ${
                          section.enabled ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {section.enabled ? 'Enabled' : 'Hidden'}
                      </button>
                      <button
                        onClick={() => setEditingSection(section)}
                        className="p-1.5 text-slate-400 hover:text-[#F26A36]"
                        title="Edit Section Content"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteSection(section.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-400"
                        title="Delete Section"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Section Modal */}
      <AnimatePresence>
        {isAddingSection && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#161920] border border-[#262B37] rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#262B37] pb-3">
                <h3 className="text-sm font-black uppercase text-white">Choose Block Type</h3>
                <button onClick={() => setIsAddingSection(false)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {AVAILABLE_BLOCKS.map((block) => (
                  <div
                    key={block.type}
                    onClick={() => handleAddSection(block.type)}
                    className="p-4 bg-[#0D0F12] border border-[#262B37] rounded-xl cursor-pointer hover:border-[#F26A36] transition-all group"
                  >
                    <h5 className="text-xs font-bold text-white group-hover:text-[#F26A36]">{block.name}</h5>
                    <p className="text-[11px] text-slate-400 mt-1">{block.description}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Section Content Editor Modal */}
      <AnimatePresence>
        {editingSection && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#161920] border border-[#262B37] rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#262B37] pb-3">
                <h3 className="text-sm font-black uppercase text-white">
                  Edit Block: {editingSection.name} ({editingSection.blockType})
                </h3>
                <button onClick={() => setEditingSection(null)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-400 font-bold uppercase block mb-1">Section Display Name</label>
                  <input
                    type="text"
                    value={editingSection.name}
                    onChange={(e) => setEditingSection({ ...editingSection, name: e.target.value })}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>

                {editingSection.blockType === 'hero' && (
                  <>
                    <div>
                      <label className="text-slate-400 font-bold uppercase block mb-1">Headline Text</label>
                      <input
                        type="text"
                        value={editingSection.content.headline || ''}
                        onChange={(e) => setEditingSection({
                          ...editingSection,
                          content: { ...editingSection.content, headline: e.target.value }
                        })}
                        className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 font-bold uppercase block mb-1">Subheadline / Paragraph</label>
                      <textarea
                        rows={3}
                        value={editingSection.content.subheadline || ''}
                        onChange={(e) => setEditingSection({
                          ...editingSection,
                          content: { ...editingSection.content, subheadline: e.target.value }
                        })}
                        className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {editingSection.blockType === 'rich-text' && (
                  <div>
                    <label className="text-slate-400 font-bold uppercase block mb-1">Body Text / HTML</label>
                    <textarea
                      rows={6}
                      value={editingSection.content.body || ''}
                      onChange={(e) => setEditingSection({
                        ...editingSection,
                        content: { ...editingSection.content, body: e.target.value }
                      })}
                      className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 font-mono text-white focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-[#262B37]">
                <button
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 bg-[#262B37] text-white text-xs font-bold uppercase rounded-xl"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    if (selectedPage && editingSection) {
                      const updated = {
                        ...selectedPage,
                        sections: selectedPage.sections.map(s => s.id === editingSection.id ? editingSection : s)
                      };
                      setSelectedPage(updated);
                      setEditingSection(null);
                    }
                  }}
                  className="px-5 py-2 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl"
                >
                  Apply Block Changes
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Page Modal */}
      <AnimatePresence>
        {isCreatingPage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#161920] border border-[#262B37] rounded-2xl max-w-md w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#262B37] pb-3">
                <h3 className="text-sm font-black uppercase text-white">Create New Page</h3>
                <button onClick={() => setIsCreatingPage(false)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleCreatePage} className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-400 font-bold uppercase block mb-1">Page Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Turnkey Civil EPC"
                    value={newPageForm.title}
                    onChange={(e) => {
                      setNewPageForm({
                        ...newPageForm,
                        title: e.target.value,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-')
                      });
                    }}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold uppercase block mb-1">URL Slug</label>
                  <input
                    type="text"
                    required
                    value={newPageForm.slug}
                    onChange={(e) => setNewPageForm({ ...newPageForm, slug: e.target.value })}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 font-mono text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold uppercase block mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={newPageForm.description}
                    onChange={(e) => setNewPageForm({ ...newPageForm, description: e.target.value })}
                    className="w-full bg-[#0D0F12] border border-[#262B37] rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreatingPage(false)}
                    className="px-4 py-2 bg-[#262B37] text-white text-xs font-bold uppercase rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#F26A36] text-white text-xs font-bold uppercase rounded-xl"
                  >
                    Create Page
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
