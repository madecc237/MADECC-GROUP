import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  ChevronLeft, 
  ChevronRight, 
  ShieldCheck, 
  Calculator, 
  FileText, 
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { db } from '../services/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useBrand } from '../context/BrandContext';

export interface HeroSlide {
  id: string;
  type: 'video' | 'image';
  mediaUrl: string;
  posterUrl?: string;
  tagline: string;
  title: string;
  highlightWord: string;
  paragraph: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  statBadge?: string;
}

const DEFAULT_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    type: 'video',
    mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-construction-site-at-sunset-41666-large.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=2000',
    tagline: "CENTRAL AFRICA'S CIVIL ENGINEERING COMMAND",
    title: 'STRUCTURAL EXECUTION AT SCALE',
    highlightWord: 'EXECUTION',
    paragraph: "Central Africa's leading engineering firm for complex infrastructure, industrial towers, deep foundation piling, and high-modernity residential complexes.",
    primaryCtaText: 'Request a Quote',
    primaryCtaLink: '/request-quote',
    secondaryCtaText: 'Virtual Budget',
    secondaryCtaLink: '/virtual-budget',
    statBadge: '99.4% Safety Index • ISO 45001'
  },
  {
    id: 'slide-2',
    type: 'video',
    mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-crane-working-on-a-construction-site-41664-large.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&q=80&w=2000',
    tagline: 'MEGA-INFRASTRUCTURE & FOUNDATION ENGINEERING',
    title: 'DEEP PILING & RETENTION MASTERY',
    highlightWord: 'FOUNDATION',
    paragraph: 'Bored cast-in-situ concrete piles down to 45m, contiguous secant retention walls, and geotechnical ground stabilization for heavy civil towers.',
    primaryCtaText: 'Explore Open Tenders',
    primaryCtaLink: '/tenders',
    secondaryCtaText: 'Book Consultation',
    secondaryCtaLink: '/schedule-consultation',
    statBadge: '450+ Sites Completed in CEMAC'
  },
  {
    id: 'slide-3',
    type: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=2000',
    posterUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=2000',
    tagline: 'SUSTAINABLE SKYSCRAPER ARCHITECTURE',
    title: 'ICONIC COMMERCIAL TOWERS & MEP',
    highlightWord: 'COMMERCIAL',
    paragraph: 'State-of-the-art bioclimatic engineering, post-tensioned slabs, intelligent BMS automation, and wind-tunnel certified glass facades.',
    primaryCtaText: 'Virtual Cost Modeler',
    primaryCtaLink: '/virtual-budget',
    secondaryCtaText: 'Professional FAQ',
    secondaryCtaLink: '/faq',
    statBadge: '2.5B+ FCFA Capital Managed'
  },
  {
    id: 'slide-4',
    type: 'video',
    mediaUrl: 'https://assets.mixkit.co/videos/preview/mixkit-heavy-machinery-on-a-construction-site-41668-large.mp4',
    posterUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&q=80&w=2000',
    tagline: 'TURNKEY EPC & FIDIC CONTRACTS',
    title: 'PRECISION PROCUREMENT & BOQ AUDITS',
    highlightWord: 'PROCUREMENT',
    paragraph: 'Transparent itemized Bill of Quantities, milestone escrow verification, and zero-compromise structural concrete pours.',
    primaryCtaText: 'Schedule Consultation',
    primaryCtaLink: '/schedule-consultation',
    secondaryCtaText: 'Request a Quote',
    secondaryCtaLink: '/request-quote',
    statBadge: '142 Active Site Engineers'
  }
];

export const HeroSlider: React.FC = () => {
  const { t } = useTranslation();
  const { brand } = useBrand();
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_SLIDES);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  // Fetch custom CMS slides from Firestore if provisioned
  useEffect(() => {
    let isMounted = true;
    const fetchSlides = async () => {
      try {
        const snapshot = await getDoc(doc(db, 'siteContent', 'hero_slides'));
        if (isMounted && snapshot.exists()) {
          const data = snapshot.data();
          if (data.slides && Array.isArray(data.slides) && data.slides.length > 0) {
            setSlides(data.slides);
          }
        }
      } catch (err) {
        console.warn('Using default hero slides:', err);
      }
    };
    fetchSlides();
    return () => {
      isMounted = false;
    };
  }, []);

  // Slide duration and progress ticker (7 seconds per slide)
  const SLIDE_DURATION = 7000;
  const TICK_INTERVAL = 100;

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setCurrentSlideIndex((curr) => (curr + 1) % slides.length);
          return 0;
        }
        return prev + (TICK_INTERVAL / SLIDE_DURATION) * 100;
      });
    }, TICK_INTERVAL);

    return () => clearInterval(interval);
  }, [isPlaying, slides.length, currentSlideIndex]);

  const handleNext = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
    setProgress(0);
  };

  const handleSelectSlide = (idx: number) => {
    setCurrentSlideIndex(idx);
    setProgress(0);
  };

  const currentSlide = slides[currentSlideIndex] || slides[0];

  return (
    <section className="relative min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden bg-[#0D0F12] text-white select-none">
      {/* Background Media Carousel */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {currentSlide.type === 'video' ? (
              <video
                ref={(el) => (videoRefs.current[currentSlideIndex] = el)}
                autoPlay
                muted={isMuted}
                loop
                playsInline
                poster={currentSlide.posterUrl}
                className="w-full h-full object-cover opacity-50 brightness-75 contrast-125"
              >
                <source src={currentSlide.mediaUrl} type="video/mp4" />
              </video>
            ) : (
              <img
                src={currentSlide.mediaUrl}
                alt={currentSlide.title}
                className="w-full h-full object-cover opacity-50 brightness-75 contrast-125"
              />
            )}

            {/* Engineering Grid Texture Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#F26A36_1px,transparent_1px),linear-gradient(to_bottom,#F26A36_1px,transparent_1px)] bg-[size:80px_80px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,#000_100%,transparent_100%)] opacity-15" />
            
            {/* Cinematic Gradient Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F12] via-[#0D0F12]/60 to-[#0D0F12]/80" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D0F12] via-[#0D0F12]/40 to-transparent" />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main Content Area */}
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id + '-content'}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6 }}
            >
              {/* Badge */}
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <div 
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-widest backdrop-blur-md"
                  style={{ backgroundColor: `${brand.primaryColor}25`, color: brand.primaryColor, borderColor: `${brand.primaryColor}50` }}
                >
                  <ShieldCheck size={14} />
                  {currentSlide.tagline}
                </div>
                {currentSlide.statBadge && (
                  <span className="hidden sm:inline-block text-[11px] font-bold text-slate-400 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                    {currentSlide.statBadge}
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter uppercase leading-[0.92] mb-6 drop-shadow-sm">
                {currentSlide?.title && currentSlide?.highlightWord && currentSlide.title.includes(currentSlide.highlightWord) ? (
                  <>
                    {currentSlide.title.split(currentSlide.highlightWord)[0]}
                    <span 
                      className="underline underline-offset-8"
                      style={{ color: brand.primaryColor, textDecorationColor: `${brand.primaryColor}60` }}
                    >
                      {currentSlide.highlightWord}
                    </span>
                    {currentSlide.title.split(currentSlide.highlightWord)[1]}
                  </>
                ) : (
                  currentSlide?.title || ''
                )}
              </h1>

              {/* Paragraph */}
              <p className="text-base sm:text-lg md:text-xl text-slate-300 font-normal max-w-2xl mb-8 leading-relaxed">
                {currentSlide.paragraph}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={currentSlide.primaryCtaLink}
                  className="px-8 py-4 text-white font-black uppercase tracking-widest text-xs sm:text-sm rounded-xl shadow-xl hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  style={{ backgroundColor: brand.primaryColor }}
                >
                  {currentSlide.primaryCtaText}
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to={currentSlide.secondaryCtaLink}
                  className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-black uppercase tracking-widest text-xs sm:text-sm rounded-xl backdrop-blur-md border border-white/15 transition-all flex items-center justify-center gap-2"
                >
                  {currentSlide.secondaryCtaText}
                </Link>

                <Link
                  to="/portfolio"
                  className="px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
                >
                  View Case Studies &rarr;
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Slide Navigation & Controls (Bottom Right / Bottom Center) */}
      <div className="absolute bottom-8 right-6 left-6 z-20 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Slide Progress Indicators */}
        <div className="flex items-center gap-3">
          {slides.map((slide, idx) => {
            const isActive = idx === currentSlideIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => handleSelectSlide(idx)}
                className="group relative flex flex-col items-start focus:outline-none"
              >
                <div className="w-12 sm:w-16 h-1.5 bg-white/20 rounded-full overflow-hidden">
                  {isActive && (
                    <div
                      className="h-full bg-[#F26A36] rounded-full transition-all duration-100 ease-linear"
                      style={{ width: `${progress}%` }}
                    />
                  )}
                </div>
                <span className={`text-[10px] font-black uppercase tracking-wider mt-1 transition-colors ${
                  isActive ? 'text-[#F26A36]' : 'text-slate-500 group-hover:text-slate-300'
                }`}>
                  0{idx + 1}
                </span>
              </button>
            );
          })}
        </div>

        {/* Media & Playback Controls */}
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-white/10">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 text-slate-300 hover:text-white transition-colors"
            title={isPlaying ? 'Pause Slideshow' : 'Play Slideshow'}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>

          {currentSlide.type === 'video' && (
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 text-slate-300 hover:text-white transition-colors"
              title={isMuted ? 'Unmute Video' : 'Mute Video'}
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          )}

          <div className="w-[1px] h-4 bg-white/20 mx-1" />

          <button
            type="button"
            onClick={handlePrev}
            className="p-2 text-slate-300 hover:text-white transition-colors"
            title="Previous Slide"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="p-2 text-slate-300 hover:text-white transition-colors"
            title="Next Slide"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
};
