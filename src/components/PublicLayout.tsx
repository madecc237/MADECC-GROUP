import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { Menu, X, Globe, Moon, Sun, ChevronDown, MapPin, Phone, Mail, Award, ShieldCheck } from 'lucide-react';
import { FloatingActions } from './FloatingActions';
import { CurrencySelector } from '../context/CurrencyContext';
import { CompanyLogo } from './CompanyLogo';
import { useBrand } from '../context/BrandContext';
import { SocialShareBar } from './SocialShareBar';

export const PublicLayout: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { brand } = useBrand();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const saved = localStorage.getItem('krr-theme') || localStorage.getItem('madecc-theme');
    return saved ? saved === 'dark' : true;
  });
  const [scrolled, setScrolled] = React.useState(false);
  const location = useLocation();

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  React.useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('krr-theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('krr-theme', 'light');
    }
  }, [isDarkMode]);

  const navLinks = [
    { name: t('nav.home') || 'Home', path: '/' },
    { name: 'Tenders & RFPs', path: '/tenders' },
    { name: 'Virtual Budget', path: '/virtual-budget' },
    { name: 'Request Quote', path: '/request-quote' },
    { name: 'Consultation', path: '/schedule-consultation' },
    { name: 'FAQ', path: '/faq' },
    { 
      name: t('nav.projects') || 'Projects', 
      path: '/projects', 
      dropdown: [
        { label: 'All Projects', path: '/projects' },
        { label: 'Portfolio Gallery', path: '/portfolio' },
        { label: 'Engineering Services', path: '/services' }
      ] 
    },
    { name: t('nav.blog') || 'Insights', path: '/blog' },
    { 
      name: 'Developers', 
      path: '/developers', 
      dropdown: [
        { label: 'API Ecosystem Overview', path: '/developers' },
        { label: 'API Pricing & Tokens', path: '/developers/pricing' },
        { label: 'REST Documentation', path: '/developers/docs' },
        { label: 'Developer Console', path: '/developers/dashboard' }
      ] 
    },
    { 
      name: 'Academy', 
      path: '/school', 
      dropdown: [
        { label: 'School & Campus Portal', path: '/school' },
        { label: 'Online Admissions', path: '/admissions' },
        { label: 'Student & Parent Lookup', path: '/school#student-portal' }
      ] 
    },
    { name: t('nav.contact') || 'Contact', path: '/contact' },
  ];

  return (
    <div className="min-h-screen bg-white dark:bg-[#0D0F12] transition-colors duration-300">
      <Helmet>
        <title>{`${brand.companyName} | ${brand.industryCategory} - ${brand.city}, ${brand.country}`}</title>
        <meta name="description" content={`${brand.companyName} is a premier ${brand.industryCategory} and infrastructure development enterprise headquartered in ${brand.city}, ${brand.country}.`} />
        <meta name="keywords" content={`${brand.companyName}, ${brand.shortName}, Construction, Civil Engineering, High-Rise Buildings, Infrastructure, ${brand.country}, ${brand.city}, Tenders, BOQ Estimator`} />
        <meta property="og:title" content={`${brand.companyName} | Construction & Engineering Excellence`} />
        <meta property="og:description" content={brand.slogan || `Pioneering infrastructure developments and sustainable construction headquartered in ${brand.city}, ${brand.country}.`} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      {/* Navigation Bar */}
      <nav className={`fixed top-0 w-full z-40 transition-all duration-300 ${scrolled ? 'bg-white/95 dark:bg-[#0D0F12]/95 backdrop-blur-md py-3 shadow-lg border-b border-slate-200/50 dark:border-[#262B37]/50' : 'bg-transparent py-4'}`}>
        <div className="container mx-auto px-6 flex justify-between items-center max-w-7xl">
          <Link to="/" className="flex items-center">
            <CompanyLogo size="md" />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden xl:flex items-center gap-6">
            {navLinks.map((link) => (
              <div key={link.name} className="relative group">
                <Link 
                  to={link.path} 
                  className={`text-xs font-bold uppercase tracking-wider ${location.pathname === link.path ? 'text-[#F26A36]' : 'text-slate-600 dark:text-slate-300'} hover:text-[#F26A36] transition-colors flex items-center gap-1 py-1`}
                  style={location.pathname === link.path ? { color: brand.primaryColor } : {}}
                >
                  {link.name}
                  {link.dropdown && <ChevronDown size={13} className="opacity-50" />}
                </Link>
                {link.dropdown && (
                  <div className="absolute top-full left-0 mt-2 w-52 bg-white dark:bg-[#161920] rounded-2xl shadow-2xl border border-slate-200 dark:border-[#262B37] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-2 group-hover:translate-y-0 p-2 z-50">
                    {link.dropdown.map(item => (
                      <Link key={item.label} to={item.path} className="block px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#0D0F12] hover:text-[#F26A36] rounded-xl transition-all">
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Right Utilities */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Multi-Currency Selector */}
            <CurrencySelector />

            {/* Dark Mode Toggle */}
            <button 
              type="button"
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-[#161920] text-slate-600 dark:text-slate-300 transition-colors border border-transparent hover:border-slate-200 dark:hover:border-[#262B37]"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Language Toggle */}
            <button 
              type="button"
              onClick={() => {
                const currentLang = i18n.resolvedLanguage || i18n.language || 'en';
                const newLang = currentLang.startsWith('en') ? 'fr' : 'en';
                i18n.changeLanguage(newLang);
              }} 
              className="px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-[#161920] text-slate-600 dark:text-slate-300 transition-colors flex items-center gap-1 font-bold text-xs border border-transparent hover:border-slate-200 dark:hover:border-[#262B37]"
              aria-label="Toggle language"
            >
              <Globe size={15} />
              {(i18n.resolvedLanguage || i18n.language || 'EN').split('-')[0].toUpperCase()}
            </button>

            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)} 
              className="xl:hidden p-2 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-[#161920] rounded-xl"
            >
              {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="fixed top-16 left-0 w-full bg-white dark:bg-[#161920] border-b border-slate-200 dark:border-[#262B37] z-30 px-6 py-6 xl:hidden overflow-hidden shadow-2xl"
          >
            <div className="flex flex-col space-y-4">
              {navLinks.map((link) => (
                <div key={link.name}>
                  <Link 
                    to={link.path}
                    onClick={() => setIsMenuOpen(false)}
                    className="block text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 hover:text-[#F26A36]"
                  >
                    {link.name}
                  </Link>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Outlet */}
      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-slate-50 dark:bg-[#161920] py-16 border-t border-slate-200 dark:border-[#262B37]">
        {/* Social Share Callout */}
        <div className="container mx-auto px-6 max-w-7xl mb-12">
          <SocialShareBar />
        </div>

        <div className="container mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-12 max-w-7xl">
          <div className="space-y-4 lg:col-span-2">
            <Link to="/" className="inline-block">
              <CompanyLogo size="lg" />
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium max-w-sm">
              {brand.slogan || `Premier ${brand.industryCategory} conglomerate.`} Headquartered in {brand.city}, {brand.country}. Specializing in high-rise foundations, industrial logistics hubs, and FIDIC-governed turnkey EPC projects.
            </p>

            {/* Registration & Certifications */}
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0D0F12] border border-slate-200 dark:border-slate-800 space-y-2 text-[11px] max-w-sm">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold">
                <ShieldCheck size={14} className="text-[#F26A36]" />
                <span>Accredited & Registered Enterprise</span>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                {brand.registrationNumber && <div>RCCM: <span className="text-slate-800 dark:text-slate-200 font-semibold">{brand.registrationNumber}</span></div>}
                {brand.taxId && <div>NIU: <span className="text-slate-800 dark:text-slate-200 font-semibold">{brand.taxId}</span></div>}
                {brand.licenseNumber && <div className="col-span-2">License: <span className="text-slate-800 dark:text-slate-200 font-semibold">{brand.licenseNumber}</span></div>}
              </div>
              {brand.certifications && (
                <div className="pt-1 border-t border-slate-100 dark:border-slate-800 text-[10px] text-[#F26A36] font-semibold flex items-center gap-1">
                  <Award size={12} /> {brand.certifications}
                </div>
              )}
            </div>

            {/* Corporate Social Links */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {brand.linkedinUrl && (
                <a href={brand.linkedinUrl} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-[#0077b5] hover:text-white text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all text-xs" title="LinkedIn">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                </a>
              )}
              {brand.twitterUrl && (
                <a href={brand.twitterUrl} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all text-xs" title="X / Twitter">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
              )}
              {brand.facebookUrl && (
                <a href={brand.facebookUrl} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-[#1877f2] hover:text-white text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all text-xs" title="Facebook">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.688 5H18V0h-3.808C10.595 0 9 1.582 9 4.615V8z"/></svg>
                </a>
              )}
              {brand.instagramUrl && (
                <a href={brand.instagramUrl} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-[#e4405f] hover:text-white text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all text-xs" title="Instagram">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
              )}
              {brand.youtubeUrl && (
                <a href={brand.youtubeUrl} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-[#ff0000] hover:text-white text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all text-xs" title="YouTube">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </a>
              )}
              {brand.whatsappUrl && (
                <a href={brand.whatsappUrl} target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-600 dark:text-slate-300 flex items-center justify-center transition-all text-xs" title="WhatsApp">
                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-wider mb-4 text-slate-400 dark:text-slate-500">Enterprise Services</h4>
            <ul className="space-y-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">
              <li><Link to="/request-quote" className="hover:text-[#F26A36] transition-colors">Request a Quote</Link></li>
              <li><Link to="/virtual-budget" className="hover:text-[#F26A36] transition-colors">Virtual Budget Modeler</Link></li>
              <li><Link to="/tenders" className="hover:text-[#F26A36] transition-colors">Open Tenders & RFPs</Link></li>
              <li><Link to="/schedule-consultation" className="hover:text-[#F26A36] transition-colors">Schedule Consultation</Link></li>
              <li><Link to="/faq" className="hover:text-[#F26A36] transition-colors">Technical FAQ</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-wider mb-4 text-slate-400 dark:text-slate-500">Corporate & Developers</h4>
            <ul className="space-y-2.5 text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">
              <li><Link to="/about" className="hover:text-[#F26A36] transition-colors">{t('nav.about') || 'About Us'}</Link></li>
              <li><Link to="/portfolio" className="hover:text-[#F26A36] transition-colors">{t('nav.portfolio') || 'Portfolio'}</Link></li>
              <li><Link to="/blog" className="hover:text-[#F26A36] transition-colors">{t('nav.blog') || 'Technical Blog'}</Link></li>
              <li><Link to="/developers" className="hover:text-[#F26A36] text-[#F26A36] transition-colors">Developer Platform & APIs</Link></li>
              <li><Link to="/school" className="hover:text-[#F26A36] transition-colors">School & Academy Portal</Link></li>
              <li><Link to="/admissions" className="hover:text-[#F26A36] transition-colors">Online Admissions</Link></li>
              <li><Link to="/developers/pricing" className="hover:text-[#F26A36] transition-colors">API Pricing & Keys</Link></li>
              <li><Link to="/careers" className="hover:text-[#F26A36] transition-colors">{t('nav.careers') || 'Careers'}</Link></li>
              <li><Link to="/contact" className="hover:text-[#F26A36] transition-colors">{t('nav.contact') || 'Contact Desk'}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black uppercase tracking-wider mb-4 text-slate-400 dark:text-slate-500">Corporate HQ</h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
              <li className="font-bold text-slate-800 dark:text-slate-200 flex items-start gap-1.5">
                <MapPin size={14} className="shrink-0 mt-0.5" style={{ color: brand.primaryColor }} />
                <span>{brand.hqAddress}</span>
              </li>
              <li>{brand.city}, {brand.country}</li>
              <li className="pt-2 font-mono font-bold flex items-center gap-1.5" style={{ color: brand.primaryColor }}>
                <Phone size={13} style={{ color: brand.primaryColor }} />
                <span>{brand.phone1}</span>
              </li>
              {brand.primaryEmail && (
                <li className="font-mono text-[11px] flex items-center gap-1.5" style={{ color: brand.primaryColor }}>
                  <Mail size={12} style={{ color: brand.primaryColor }} />
                  <span>{brand.primaryEmail}</span>
                </li>
              )}
              {brand.secondaryEmail && (
                <li className="font-mono text-[11px] flex items-center gap-1.5" style={{ color: brand.primaryColor }}>
                  <Mail size={12} style={{ color: brand.primaryColor }} />
                  <span>{brand.secondaryEmail}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="container mx-auto px-6 mt-16 pt-8 border-t border-slate-200 dark:border-[#262B37] flex flex-col md:flex-row justify-between items-center gap-4 max-w-7xl">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">
            © {brand.foundedYear}-{new Date().getFullYear()} {brand.companyName}. All Rights Reserved. {brand.city}, {brand.country}.
          </p>
          <div className="flex gap-6 text-[10px] text-slate-400 uppercase font-bold tracking-widest">
            <Link to="/privacy" className="hover:text-[#F26A36] transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#F26A36] transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>

      <FloatingActions />
    </div>
  );
};
