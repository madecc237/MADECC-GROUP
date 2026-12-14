import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, 
  Image as ImageIcon, 
  Video, 
  FileText, 
  FileCode, 
  FileSpreadsheet, 
  Eye, 
  Trash2, 
  RefreshCw, 
  CheckCircle2, 
  ExternalLink, 
  Copy, 
  Check, 
  Maximize2, 
  X, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Download,
  AlertCircle,
  FileCheck,
  Sparkles
} from 'lucide-react';
import { uploadConstructionFile } from '../../services/api';

export interface MediaUploadPreviewProps {
  label?: string;
  sublabel?: string;
  value: string;
  onChange: (url: string, fileMetadata?: { name: string; size: number; type: string }) => void;
  onRemove?: () => void;
  accept?: string;
  allowedTypes?: 'all' | 'image' | 'video' | 'document' | 'media';
  folder?: string;
  aspectRatio?: 'video' | 'square' | 'wide' | 'auto';
  helperText?: string;
  required?: boolean;
}

export const MediaUploadPreview: React.FC<MediaUploadPreviewProps> = ({
  label,
  sublabel,
  value,
  onChange,
  onRemove,
  accept = 'image/*,video/mp4,video/webm,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/msword,application/acad,image/vnd.dwg',
  allowedTypes = 'all',
  folder = 'admin_uploads',
  aspectRatio = 'auto',
  helperText,
  required = false
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [localBlobUrl, setLocalBlobUrl] = useState<string | null>(null);
  const [fileMeta, setFileMeta] = useState<{ name: string; size: number; type: string } | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Determine media type from URL or MIME type
  const activeUrl = localBlobUrl || value;
  const isVideo = activeUrl ? (
    activeUrl.endsWith('.mp4') || 
    activeUrl.endsWith('.webm') || 
    activeUrl.endsWith('.mov') || 
    activeUrl.includes('/videos/') || 
    fileMeta?.type.startsWith('video/') ||
    activeUrl.startsWith('data:video/')
  ) : false;

  const isPdf = activeUrl ? (
    activeUrl.toLowerCase().includes('.pdf') || 
    fileMeta?.type === 'application/pdf'
  ) : false;

  const isCad = activeUrl ? (
    activeUrl.toLowerCase().includes('.dwg') || 
    activeUrl.toLowerCase().includes('.dxf')
  ) : false;

  const isExcel = activeUrl ? (
    activeUrl.toLowerCase().includes('.xls') || 
    activeUrl.toLowerCase().includes('.xlsx') || 
    activeUrl.toLowerCase().includes('.csv')
  ) : false;

  const isImage = activeUrl && !isVideo && !isPdf && !isCad && !isExcel;

  const handleFile = async (file: File) => {
    if (!file) return;
    setUploadError(null);
    setIsUploading(true);
    setUploadProgress(15);

    // Instant local preview
    const blobUrl = URL.createObjectURL(file);
    setLocalBlobUrl(blobUrl);
    setFileMeta({
      name: file.name,
      size: file.size,
      type: file.type
    });

    try {
      setUploadProgress(45);
      const res = await uploadConstructionFile(file, folder);
      setUploadProgress(100);
      
      // Update parent with permanent cloud URL
      onChange(res.downloadUrl, {
        name: file.name,
        size: file.size,
        type: file.type
      });
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 600);
    } catch (err: any) {
      console.error('File Upload Error:', err);
      setUploadError(err.message || 'Upload failed. Please check network connection.');
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleCopyUrl = () => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    if (localBlobUrl) {
      URL.revokeObjectURL(localBlobUrl);
    }
    setLocalBlobUrl(null);
    setFileMeta(null);
    if (onRemove) {
      onRemove();
    } else {
      onChange('');
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getAspectClass = () => {
    if (aspectRatio === 'video') return 'aspect-video';
    if (aspectRatio === 'square') return 'aspect-square';
    if (aspectRatio === 'wide') return 'aspect-[21/9]';
    return 'min-h-[180px] max-h-[320px]';
  };

  return (
    <div className="space-y-3">
      {/* Label and status */}
      {(label || sublabel) && (
        <div className="flex items-center justify-between">
          <div>
            {label && (
              <label className="block text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
                {label} {required && <span className="text-[#F26A36]">*</span>}
              </label>
            )}
            {sublabel && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{sublabel}</p>
            )}
          </div>
          {activeUrl && !isUploading && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 size={12} />
              Asset Verified
            </span>
          )}
        </div>
      )}

      {/* Main Upload / Preview Container */}
      {!activeUrl ? (
        /* Empty Upload Dropzone */
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 bg-slate-50 hover:bg-slate-100/80 dark:bg-[#0D0F12] dark:hover:bg-[#161920] ${
            isDragOver 
              ? 'border-[#F26A36] bg-[#F26A36]/5 scale-[1.01]' 
              : 'border-slate-300 dark:border-[#262B37]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={handleInputChange}
            className="hidden"
          />

          <div className="w-12 h-12 rounded-2xl bg-[#F26A36]/10 text-[#F26A36] flex items-center justify-center shadow-inner">
            {allowedTypes === 'video' ? <Video size={24} /> : allowedTypes === 'document' ? <FileText size={24} /> : <Upload size={24} />}
          </div>

          <div>
            <p className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Click to select or drag & drop file
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Supports HD Images (JPG, PNG, WEBP), 4K Drone Video (MP4, WEBM), CAD (DWG), and PDFs up to 50MB
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#F26A36] bg-[#F26A36]/10 px-3 py-1.5 rounded-lg">
            <Sparkles size={12} />
            Direct Firebase Cloud Storage & Instant Preview
          </div>
        </div>
      ) : (
        /* Active Media Preview Card */
        <div className="relative rounded-2xl border border-slate-200 dark:border-[#262B37] bg-white dark:bg-[#161920] overflow-hidden shadow-lg group">
          {/* Uploading overlay */}
          {isUploading && (
            <div className="absolute inset-0 z-30 bg-slate-900/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-white text-center">
              <RefreshCw size={28} className="animate-spin text-[#F26A36] mb-3" />
              <p className="text-xs font-black uppercase tracking-wider">Syncing Asset to Cloud Storage...</p>
              <div className="w-48 h-2 bg-white/20 rounded-full mt-3 overflow-hidden">
                <div 
                  className="h-full bg-[#F26A36] transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <span className="text-[10px] font-mono text-slate-300 mt-1">{uploadProgress}%</span>
            </div>
          )}

          {/* Media Rendering Area */}
          <div className={`relative w-full ${getAspectClass()} bg-slate-950 flex items-center justify-center overflow-hidden`}>
            {isVideo ? (
              /* Video Player Preview */
              <div className="relative w-full h-full flex items-center justify-center bg-black">
                <video
                  ref={videoRef}
                  src={activeUrl}
                  className="w-full h-full object-contain max-h-[360px]"
                  playsInline
                  loop
                  autoPlay
                  muted={isMuted}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                />
                {/* Floating Video Controls */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between p-2 rounded-xl bg-slate-900/80 backdrop-blur-md text-white border border-white/10 opacity-90 hover:opacity-100 transition-opacity">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!videoRef.current) return;
                        if (isPlaying) {
                          videoRef.current.pause();
                        } else {
                          videoRef.current.play();
                        }
                      }}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-[#F26A36] transition-colors text-white"
                      title={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!videoRef.current) return;
                        videoRef.current.muted = !isMuted;
                        setIsMuted(!isMuted);
                      }}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
                      title={isMuted ? "Unmute" : "Mute"}
                    >
                      {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    </button>
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#F26A36] bg-[#F26A36]/20 px-2 py-0.5 rounded">
                      Video Playback
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
                    title="Fullscreen Preview"
                  >
                    <Maximize2 size={14} />
                  </button>
                </div>
              </div>
            ) : isPdf ? (
              /* PDF Document Preview Card */
              <div className="w-full h-full min-h-[180px] p-6 flex flex-col items-center justify-center text-center bg-slate-900 text-white">
                <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mb-3">
                  <FileText size={32} />
                </div>
                <h4 className="text-xs font-black uppercase tracking-wide max-w-sm truncate text-slate-100">
                  {fileMeta?.name || 'Architectural Specification / BOQ Document.pdf'}
                </h4>
                {fileMeta?.size && (
                  <p className="text-[10px] font-mono text-slate-400 mt-1">
                    {formatFileSize(fileMeta.size)}
                  </p>
                )}
                <div className="flex items-center gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="px-3 py-1.5 rounded-lg bg-[#F26A36] text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 hover:bg-[#ff7b4b] transition-all shadow-md"
                  >
                    <Eye size={13} /> View Embedded PDF
                  </button>
                  <a
                    href={activeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 hover:bg-white/20 transition-colors"
                  >
                    <ExternalLink size={13} /> Open Tab
                  </a>
                </div>
              </div>
            ) : isCad ? (
              /* CAD / DWG Preview Card */
              <div className="w-full h-full min-h-[180px] p-6 flex flex-col items-center justify-center text-center bg-slate-900 text-white">
                <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3">
                  <FileCode size={32} />
                </div>
                <h4 className="text-xs font-black uppercase tracking-wide max-w-sm truncate text-slate-100">
                  {fileMeta?.name || 'AutoCAD Blueprint File (.dwg)'}
                </h4>
                <a
                  href={activeUrl}
                  download
                  className="mt-3 px-3 py-1.5 rounded-lg bg-cyan-500 text-slate-950 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5"
                >
                  <Download size={13} /> Download CAD Dataset
                </a>
              </div>
            ) : (
              /* High-Res Image Preview */
              <div className="relative w-full h-full flex items-center justify-center bg-slate-950/40">
                <img
                  src={activeUrl}
                  alt="Asset Preview"
                  className="w-full h-full object-contain max-h-[320px]"
                />
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="absolute top-3 right-3 p-2 rounded-xl bg-slate-900/80 hover:bg-[#F26A36] text-white backdrop-blur-md transition-colors shadow-lg"
                  title="View Full Resolution"
                >
                  <Maximize2 size={15} />
                </button>
              </div>
            )}
          </div>

          {/* Asset Metadata & Action Footer */}
          <div className="p-3.5 bg-slate-50 dark:bg-[#161920] border-t border-slate-200 dark:border-[#262B37] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0 max-w-full sm:max-w-[60%]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
              <div className="min-w-0 truncate">
                <p className="font-bold text-slate-900 dark:text-slate-100 truncate text-[11px]">
                  {fileMeta?.name || activeUrl.split('/').pop()?.split('?')[0] || 'Active Media Asset'}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                  {fileMeta?.size ? formatFileSize(fileMeta.size) : 'Cloud Hosted Asset'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] text-slate-700 dark:text-slate-300 hover:text-[#F26A36] hover:border-[#F26A36] text-[11px] font-bold flex items-center gap-1 transition-colors"
                title="Copy Public URL"
              >
                {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
                {copied ? 'Copied' : 'URL'}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-[#262B37] text-slate-800 dark:text-slate-200 hover:bg-[#F26A36] hover:text-white text-[11px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors"
              >
                <RefreshCw size={13} />
                Replace
              </button>

              <button
                type="button"
                onClick={handleClear}
                className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500 hover:text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
                title="Remove Asset"
              >
                <Trash2 size={13} />
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept={accept}
                onChange={handleInputChange}
                className="hidden"
              />
            </div>
          </div>
        </div>
      )}

      {/* Optional Direct URL Input Field (Synced with High Contrast) */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setLocalBlobUrl(null);
            onChange(e.target.value);
          }}
          placeholder="Or paste direct CDN / Firebase public URL (https://...)"
          className="flex-1 px-3 py-2 bg-white dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] rounded-lg text-xs font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#F26A36] focus:outline-none"
        />
      </div>

      {helperText && (
        <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">
          {helperText}
        </p>
      )}

      {uploadError && (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs">
          <AlertCircle size={14} className="shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {/* Fullscreen Interactive Lightbox / Document Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/90 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-5xl bg-slate-900 rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-white/10 bg-slate-950 text-white">
                <div className="flex items-center gap-2 truncate">
                  <span className="text-xs font-black uppercase text-[#F26A36] tracking-widest">
                    Asset Preview Inspector
                  </span>
                  <span className="text-xs text-slate-400 font-mono truncate">
                    ({activeUrl})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={activeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors text-xs flex items-center gap-1 font-bold"
                  >
                    <ExternalLink size={14} /> Open Original
                  </a>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-rose-500 text-white transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Content Body */}
              <div className="flex-1 p-4 bg-black flex items-center justify-center overflow-auto min-h-[300px]">
                {isVideo ? (
                  <video
                    src={activeUrl}
                    controls
                    autoPlay
                    className="max-w-full max-h-[75vh] object-contain rounded-lg"
                  />
                ) : isPdf ? (
                  <iframe
                    src={activeUrl}
                    title="PDF Document Preview"
                    className="w-full h-[75vh] border-0 rounded-lg bg-white"
                  />
                ) : (
                  <img
                    src={activeUrl}
                    alt="Full Resolution View"
                    className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-2xl"
                  />
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
