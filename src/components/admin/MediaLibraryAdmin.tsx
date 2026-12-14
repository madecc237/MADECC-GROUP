import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  Image as ImageIcon, 
  FileText, 
  Film, 
  Trash2, 
  Copy, 
  Check, 
  Search, 
  Filter, 
  FolderPlus, 
  ExternalLink,
  X,
  AlertCircle,
  HardDrive,
  Cloud,
  CheckCircle2,
  RefreshCw,
  Folder
} from 'lucide-react';
import { cmsService } from '../../services/cmsService';
import { largeFileUploadService, UploadProgressEvent } from '../../services/largeFileUploadService';
import { MediaAsset } from '../../types/cms';

const FOLDERS = ['All', 'Projects', 'Blueprints', 'Corporate', 'Tenders', 'Blog', 'General'];

export const MediaLibraryAdmin: React.FC<{ sessionKey?: string }> = ({ sessionKey }) => {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [activeProgress, setActiveProgress] = useState<UploadProgressEvent | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [provider, setProvider] = useState<'cloudinary' | 'supabase' | 'firebase'>('cloudinary');
  const [tagsInput, setTagsInput] = useState('');
  const [altTextInput, setAltTextInput] = useState('');
  const [selectedUploadFolder, setSelectedUploadFolder] = useState('Projects');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    const data = await cmsService.getMediaAssets();
    setAssets(data);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = largeFileUploadService.validateFile(file);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    setIsUploading(true);
    const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()) : [];

    try {
      const uploaded = await largeFileUploadService.upload(file, {
        folder: selectedUploadFolder.toLowerCase(),
        provider,
        altText: altTextInput,
        tags,
        onProgress: (prog) => {
          setActiveProgress(prog);
        }
      });

      const newAsset: MediaAsset = {
        id: uploaded.id,
        fileName: uploaded.fileName,
        fileType: file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'document',
        mimeType: uploaded.mimeType,
        size: uploaded.size,
        storageProvider: provider,
        storagePath: uploaded.downloadUrl,
        downloadUrl: uploaded.downloadUrl,
        altText: altTextInput || file.name,
        folder: selectedUploadFolder.toLowerCase(),
        tags,
        uploadedBy: 'Executive Admin',
        createdAt: new Date().toISOString()
      };

      await cmsService.saveMediaAsset(newAsset);
      await loadAssets();
      setIsUploading(false);
      setActiveProgress(null);
      setAltTextInput('');
      setTagsInput('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      console.error('Media upload error:', err);
      setIsUploading(false);
    }
  };

  const handleCancelUpload = () => {
    if (activeProgress?.fileId) {
      largeFileUploadService.cancelUpload(activeProgress.fileId);
      setIsUploading(false);
      setActiveProgress(null);
    }
  };

  const handleCopyUrl = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this media asset?')) {
      await cmsService.deleteMediaAsset(id, sessionKey);
      await loadAssets();
      if (previewAsset?.id === id) setPreviewAsset(null);
    }
  };

  const filteredAssets = assets.filter(asset => {
    const matchesFolder = selectedFolder === 'All' || asset.folder?.toLowerCase() === selectedFolder.toLowerCase();
    const matchesSearch = asset.fileName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (asset.tags && asset.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())));
    return matchesFolder && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#161920] p-6 rounded-2xl border border-[#262B37]">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#F26A36]">
            <Cloud size={14} />
            <span>KRR Cloud Storage Platform</span>
          </div>
          <h2 className="text-xl font-black uppercase text-white mt-1">High-Capacity Media Library (Up to 2GB)</h2>
          <p className="text-xs text-slate-400 mt-1">
            Secure cloud-backed media storage powered by Cloudinary, Supabase & Firebase Storage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-[#F26A36]/20 disabled:opacity-50"
          >
            <Upload size={16} />
            <span>Upload New Asset</span>
          </button>
        </div>
      </div>

      {/* Upload Settings Drawer / Active Progress */}
      {isUploading && activeProgress && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-[#161920] p-6 rounded-2xl border border-[#F26A36]/40 shadow-xl"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#F26A36]/10 text-[#F26A36] flex items-center justify-center font-bold">
                <Upload size={16} className="animate-bounce" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">{activeProgress.fileName}</h4>
                <p className="text-xs text-slate-400">
                  {((activeProgress.loaded) / (1024 * 1024)).toFixed(1)} MB of {((activeProgress.total) / (1024 * 1024)).toFixed(1)} MB • {activeProgress.speedBytesPerSec > 0 ? `${(activeProgress.speedBytesPerSec / (1024 * 1024)).toFixed(1)} MB/s` : 'Processing'}
                </p>
              </div>
            </div>

            <button
              onClick={handleCancelUpload}
              className="text-xs font-bold text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded-lg border border-rose-500/30"
            >
              Cancel Upload
            </button>
          </div>

          <div className="w-full bg-[#0D0F12] rounded-full h-3 overflow-hidden border border-[#262B37]">
            <div
              className="bg-gradient-to-r from-[#F26A36] to-amber-500 h-full transition-all duration-300 rounded-full"
              style={{ width: `${activeProgress.percentage}%` }}
            />
          </div>
          <div className="flex justify-between items-center mt-2 text-xs font-mono text-slate-400">
            <span className="uppercase">{activeProgress.status}</span>
            <span>{activeProgress.percentage}%</span>
          </div>
        </motion.div>
      )}

      {/* Upload Metadata Pre-config Bar */}
      <div className="bg-[#161920] p-4 rounded-xl border border-[#262B37] grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="text-slate-400 font-bold uppercase tracking-wider mb-1 block">Storage Provider</label>
          <select
            value={provider}
            onChange={(e: any) => setProvider(e.target.value)}
            className="w-full bg-[#0D0F12] border border-[#262B37] rounded-lg px-3 py-2 text-white focus:outline-none"
          >
            <option value="cloudinary">Cloudinary Media Cloud</option>
            <option value="supabase">Supabase S3 Buckets</option>
            <option value="firebase">Firebase Storage</option>
          </select>
        </div>

        <div>
          <label className="text-slate-400 font-bold uppercase tracking-wider mb-1 block">Target Folder</label>
          <select
            value={selectedUploadFolder}
            onChange={(e) => setSelectedUploadFolder(e.target.value)}
            className="w-full bg-[#0D0F12] border border-[#262B37] rounded-lg px-3 py-2 text-white focus:outline-none"
          >
            {FOLDERS.filter(f => f !== 'All').map(f => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-slate-400 font-bold uppercase tracking-wider mb-1 block">Alt Text (Accessibility)</label>
          <input
            type="text"
            placeholder="e.g. Executive Tower Foundation"
            value={altTextInput}
            onChange={(e) => setAltTextInput(e.target.value)}
            className="w-full bg-[#0D0F12] border border-[#262B37] rounded-lg px-3 py-2 text-white focus:outline-none"
          />
        </div>

        <div>
          <label className="text-slate-400 font-bold uppercase tracking-wider mb-1 block">Tags (Comma-separated)</label>
          <input
            type="text"
            placeholder="e.g. yaounde, concrete, drone"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            className="w-full bg-[#0D0F12] border border-[#262B37] rounded-lg px-3 py-2 text-white focus:outline-none"
          />
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
          {FOLDERS.map((folder) => (
            <button
              key={folder}
              onClick={() => setSelectedFolder(folder)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                selectedFolder === folder
                  ? 'bg-[#F26A36] text-white'
                  : 'bg-[#161920] text-slate-400 hover:text-white border border-[#262B37]'
              }`}
            >
              {folder}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by file name or tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#161920] border border-[#262B37] rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#F26A36]"
          />
        </div>
      </div>

      {/* Media Grid */}
      {filteredAssets.length === 0 ? (
        <div className="bg-[#161920] p-12 rounded-2xl border border-[#262B37] text-center">
          <ImageIcon size={40} className="mx-auto text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-white">No media assets found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Upload project drone photographs, CAD schematics, tender dossiers, or blog hero banners to manage your cloud media library.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-[#161920] border border-[#262B37] rounded-xl overflow-hidden group hover:border-[#F26A36] transition-all flex flex-col"
            >
              <div 
                onClick={() => setPreviewAsset(asset)}
                className="aspect-video bg-[#0D0F12] relative cursor-pointer overflow-hidden flex items-center justify-center"
              >
                {asset.fileType === 'image' ? (
                  <img
                    src={asset.downloadUrl}
                    alt={asset.altText || asset.fileName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    referrerPolicy="no-referrer"
                  />
                ) : asset.fileType === 'video' ? (
                  <Film size={28} className="text-[#F26A36]" />
                ) : (
                  <FileText size={28} className="text-slate-400" />
                )}
                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-mono text-white">
                  {(asset.size / (1024 * 1024)).toFixed(1)}MB
                </span>
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between">
                <div>
                  <h5 className="text-xs font-bold text-white truncate" title={asset.fileName}>
                    {asset.fileName}
                  </h5>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400 bg-[#0D0F12] px-1.5 py-0.5 rounded">
                      {asset.folder}
                    </span>
                    <span className="text-[10px] font-mono text-[#F26A36]">
                      {asset.storageProvider}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3 pt-2 border-t border-[#262B37]">
                  <button
                    onClick={() => handleCopyUrl(asset.downloadUrl, asset.id)}
                    className="text-slate-400 hover:text-white text-xs flex items-center gap-1"
                    title="Copy CDN Link"
                  >
                    {copiedId === asset.id ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    <span className="text-[10px]">{copiedId === asset.id ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={() => handleDelete(asset.id)}
                    className="text-slate-400 hover:text-rose-400 text-xs"
                    title="Delete Asset"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Asset Preview Modal */}
      <AnimatePresence>
        {previewAsset && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#161920] border border-[#262B37] rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-[#262B37] pb-3">
                <h3 className="text-sm font-bold text-white truncate">{previewAsset.fileName}</h3>
                <button
                  onClick={() => setPreviewAsset(null)}
                  className="text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="rounded-xl overflow-hidden bg-[#0D0F12] max-h-80 flex items-center justify-center">
                {previewAsset.fileType === 'image' ? (
                  <img
                    src={previewAsset.downloadUrl}
                    alt={previewAsset.altText}
                    className="max-h-80 w-auto object-contain"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="p-8 text-center text-slate-400">
                    <FileText size={48} className="mx-auto mb-2 text-slate-500" />
                    <p className="text-xs">Direct Document / Binary File</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-[#0D0F12] p-4 rounded-xl border border-[#262B37]">
                <div>
                  <span className="text-slate-500 block">CDN Download URL:</span>
                  <input
                    readOnly
                    value={previewAsset.downloadUrl}
                    className="w-full bg-transparent text-slate-300 font-mono text-[11px] truncate focus:outline-none"
                  />
                </div>
                <div>
                  <span className="text-slate-500 block">File Size:</span>
                  <span className="text-white font-mono">{(previewAsset.size / (1024 * 1024)).toFixed(2)} MB</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Storage Provider:</span>
                  <span className="text-[#F26A36] uppercase font-bold">{previewAsset.storageProvider}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Folder Category:</span>
                  <span className="text-white capitalize">{previewAsset.folder}</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => handleCopyUrl(previewAsset.downloadUrl, previewAsset.id)}
                  className="px-4 py-2 bg-[#F26A36] hover:bg-[#ff7b47] text-white text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-2"
                >
                  <Copy size={14} />
                  <span>Copy CDN URL</span>
                </button>
                <a
                  href={previewAsset.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 bg-[#262B37] hover:bg-[#323847] text-white text-xs font-bold uppercase tracking-wider rounded-xl flex items-center gap-2"
                >
                  <ExternalLink size={14} />
                  <span>Open Full View</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
