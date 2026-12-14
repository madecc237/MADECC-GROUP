import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  Building2, 
  HardHat, 
  Ruler, 
  ShieldCheck, 
  TrendingUp, 
  FileText, 
  Calculator, 
  Calendar, 
  HelpCircle, 
  CheckCircle2, 
  Layers,
  Sparkles,
  PhoneCall,
  DollarSign
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import { HeroSlider } from '../components/HeroSlider';
import { useCurrency } from '../context/CurrencyContext';
import { useBrand } from '../context/BrandContext';

export const LandingPage: React.FC = () => {
  const { t } = useTranslation();
  const { formatCurrency, currency } = useCurrency();
  const { brand } = useBrand();

  return (
    <div className="overflow-hidden bg-slate-50 dark:bg-[#0D0F12] text-slate-900 dark:text-white">
      <Helmet>
        <title>{`${brand.companyName} - ${brand.industryCategory} & Infrastructure ${brand.city}`}</title>
        <meta name="description" content={`${brand.companyName} is ${brand.country}'s premier engineering conglomerate. We specialize in heavy civil engineering, industrial infrastructure, and premium turnkey developments in ${brand.city}, ${brand.country}.`} />
        <meta name="keywords" content={`construction ${brand.country}, civil engineering ${brand.city}, structural audits, ${brand.companyName}, ${brand.shortName}, tenders ${brand.country}, BOQ estimator`} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": brand.companyName,
            "image": brand.logoUrl || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=2000",
            "telephone": brand.phone1,
            "email": brand.primaryEmail,
            "address": {
              "@type": "PostalAddress",
              "streetAddress": brand.hqAddress,
              "addressLocality": brand.city,
              "addressCountry": brand.country
            }
          })}
        </script>
      </Helmet>

      {/* Production-Ready Multi-Slide Hero (Video & Image Carousel) */}
      <HeroSlider />

      {/* Quick Enterprise Tools Bar */}
      <section className="relative z-20 -mt-8 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/request-quote"
            className="p-6 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] shadow-xl hover:border-[#F26A36] transition-all group flex items-start gap-4"
          >
            <div 
              className="p-3 rounded-xl transition-colors"
              style={{ backgroundColor: `${brand.primaryColor}15`, color: brand.primaryColor }}
            >
              <FileText size={22} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-tight text-slate-900 dark:text-white">Request a Quote</h4>
              <p className="text-xs text-slate-500 mt-1">Submit blueprints & RFQ specifications</p>
            </div>
          </Link>

          <Link
            to="/virtual-budget"
            className="p-6 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] shadow-xl hover:border-[#F26A36] transition-all group flex items-start gap-4"
          >
            <div 
              className="p-3 rounded-xl transition-colors"
              style={{ backgroundColor: `${brand.primaryColor}15`, color: brand.primaryColor }}
            >
              <Calculator size={22} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-tight text-slate-900 dark:text-white">Virtual Budget</h4>
              <p className="text-xs text-slate-500 mt-1">Instant parametric cost calculations</p>
            </div>
          </Link>

          <Link
            to="/tenders"
            className="p-6 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] shadow-xl hover:border-[#F26A36] transition-all group flex items-start gap-4"
          >
            <div 
              className="p-3 rounded-xl transition-colors"
              style={{ backgroundColor: `${brand.primaryColor}15`, color: brand.primaryColor }}
            >
              <Layers size={22} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-tight text-slate-900 dark:text-white">Open Tenders</h4>
              <p className="text-xs text-slate-500 mt-1">Subcontractor bidding & RFP dossiers</p>
            </div>
          </Link>

          <Link
            to="/schedule-consultation"
            className="p-6 bg-white dark:bg-[#161920] rounded-2xl border border-slate-200 dark:border-[#262B37] shadow-xl hover:border-[#F26A36] transition-all group flex items-start gap-4"
          >
            <div 
              className="p-3 rounded-xl transition-colors"
              style={{ backgroundColor: `${brand.primaryColor}15`, color: brand.primaryColor }}
            >
              <Calendar size={22} />
            </div>
            <div>
              <h4 className="text-sm font-black uppercase tracking-tight text-slate-900 dark:text-white">Book Consultation</h4>
              <p className="text-xs text-slate-500 mt-1">Live technical strategy with engineers</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Services Highlight */}
      <section className="py-24 bg-slate-50 dark:bg-[#0D0F12]">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div className="max-w-2xl">
              <span className="text-xs font-black uppercase tracking-widest mb-2 block" style={{ color: brand.primaryColor }}>
                Civil Capabilities & Engineering Roster
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tighter">
                COMPREHENSIVE <br /> TECHNICAL CONTROL.
              </h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium max-w-sm">
              From soil borehole analysis to high-rise structural handovers, {brand.companyName} engineers every layer of construction complexity under FIDIC frameworks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                title: 'High-Rise Structural Engineering', 
                desc: 'Deep bored cast-in-situ piling, seismic shear walls, post-tensioned slabs, and steel truss superstructures.', 
                icon: Building2,
                link: '/request-quote'
              },
              { 
                title: 'Civil Works & Road Infrastructure', 
                desc: 'Heavy stormwater box culverts, retention basins, highway paving, and maritime logistics terminals.', 
                icon: HardHat,
                link: '/tenders'
              },
              { 
                title: 'Parametric BOQ & Financial Audit', 
                desc: 'CSI MasterFormat bill of quantities, earned value cost monitoring (EVM), and milestone escrow verifications.', 
                icon: TrendingUp,
                link: '/virtual-budget'
              },
            ].map((service) => (
              <div 
                key={service.title}
                className="p-8 bg-white dark:bg-[#161920] rounded-3xl border border-slate-200 dark:border-[#262B37] shadow-lg flex flex-col justify-between hover:border-[#F26A36]/60 transition-all group"
              >
                <div>
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform"
                    style={{ backgroundColor: `${brand.primaryColor}15`, color: brand.primaryColor }}
                  >
                    <service.icon size={28} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white mb-3 uppercase tracking-tight">{service.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                    {service.desc}
                  </p>
                </div>
                <Link to={service.link} className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5 hover:underline" style={{ color: brand.primaryColor }}>
                  Explore Package <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive FAQ & Tenders Highlights Banner */}
      <section className="py-20 bg-white dark:bg-[#161920] border-y border-slate-200 dark:border-[#262B37]">
        <div className="container mx-auto px-6 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-xs font-black uppercase tracking-widest mb-2 block" style={{ color: brand.primaryColor }}>
                Technical Knowledge Base
              </span>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-slate-900 dark:text-white mb-4">
                Have questions regarding soil testing, BOQ accuracy, or FIDIC contracts?
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-8">
                Explore our comprehensive repository of answers written by certified structural engineers and registered quantity surveyors.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/faq"
                  className="px-6 py-3.5 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:opacity-90 transition-all flex items-center gap-2 shadow-lg"
                  style={{ backgroundColor: brand.primaryColor }}
                >
                  <HelpCircle size={16} />
                  View Professional FAQ
                </Link>
                <Link
                  to="/schedule-consultation"
                  className="px-6 py-3.5 bg-slate-100 dark:bg-[#0D0F12] border border-slate-200 dark:border-[#262B37] text-slate-700 dark:text-slate-200 text-xs font-black uppercase tracking-widest rounded-xl hover:border-[#F26A36] transition-all"
                >
                  Consult an Engineer
                </Link>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-[#0D0F12] rounded-3xl border border-slate-200 dark:border-[#262B37] p-8 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Featured Technical Topics</h4>
              {[
                { q: 'Geotechnical Soil Sampling & SPT testing protocols', tag: 'Structural' },
                { q: 'FIDIC Contract terms, bank guarantees & milestone escrow', tag: 'Legal' },
                { q: 'LEED/BREEAM Green pozzolanic concrete certifications', tag: 'Sustainability' },
                { q: 'Multi-currency invoicing in XAF, USD, EUR, and NGN', tag: 'Finance' }
              ].map((item, idx) => (
                <Link
                  key={idx}
                  to="/faq"
                  className="flex items-center justify-between p-4 bg-white dark:bg-[#161920] rounded-xl border border-slate-200 dark:border-[#262B37] hover:border-[#F26A36] transition-all"
                >
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{item.q}</span>
                  <span 
                    className="text-[10px] font-black px-2 py-0.5 rounded uppercase"
                    style={{ color: brand.primaryColor, backgroundColor: `${brand.primaryColor}15` }}
                  >
                    {item.tag}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Final */}
      <section className="py-24 bg-gradient-to-r from-slate-900 to-[#161920] text-white">
        <div className="container mx-auto px-6 max-w-5xl text-center">
          <span className="text-xs font-black uppercase tracking-widest mb-3 block" style={{ color: brand.primaryColor }}>
            Initiate Your Structural Mandate
          </span>
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">
            Ready to Execute Your Next Mega-Structure?
          </h2>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl mx-auto mb-10 leading-relaxed">
            Contact our Headquarters in {brand.city} or schedule an on-site review with our Chief Structural Engineer.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/request-quote"
              className="w-full sm:w-auto px-8 py-4 text-white font-black uppercase tracking-widest text-xs rounded-xl hover:opacity-90 transition-all shadow-xl flex items-center justify-center gap-2"
              style={{ backgroundColor: brand.primaryColor }}
            >
              Request a Project Quote &rarr;
            </Link>
            <Link
              to="/schedule-consultation"
              className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-black uppercase tracking-widest text-xs rounded-xl border border-white/15 transition-all flex items-center justify-center gap-2"
            >
              Book Engineering Consultation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
