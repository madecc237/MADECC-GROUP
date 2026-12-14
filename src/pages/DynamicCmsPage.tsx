import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowRight, Building2, CheckCircle2, Code, Cpu, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { cmsService } from '../services/cmsService';
import { CmsPage, CmsSection } from '../types/cms';
import { useBrand } from '../context/BrandContext';
import { CostEstimator } from '../components/CostEstimator';
import { DEFAULT_API_PLANS, DEFAULT_API_PRODUCTS } from '../services/apiPlatformService';
import { useCurrency } from '../context/CurrencyContext';

export const DynamicCmsPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const { brand } = useBrand();
  const { formatCurrency } = useCurrency();
  const [page, setPage] = useState<CmsPage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    cmsService.getPageBySlug(slug).then((found) => {
      if (active) {
        setPage(found);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0D0F12] text-white flex items-center justify-center pt-24">
        <div className="animate-pulse text-xs font-mono uppercase tracking-widest text-[#F26A36]">
          Loading CMS Page...
        </div>
      </div>
    );
  }

  if (!page || page.status === 'archived') {
    return (
      <div className="min-h-screen bg-[#0D0F12] text-white flex flex-col items-center justify-center px-6 pt-24 text-center space-y-4">
        <h1 className="text-3xl font-black uppercase">Page Not Found</h1>
        <p className="text-sm text-slate-400 max-w-md">
          The CMS page <span className="font-mono text-[#F26A36]">/{slug}</span> has not been published yet. Create or publish it inside the Executive CMS.
        </p>
        <Link
          to="/"
          className="px-6 py-3 bg-[#F26A36] text-white text-xs font-black uppercase tracking-wider rounded-xl"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const enabledSections = [...(page.sections || [])]
    .filter((s) => s.enabled)
    .sort((a, b) => a.order - b.order);

  const renderSection = (sec: CmsSection) => {
    const c = sec.content || {};
    switch (sec.blockType) {
      case 'hero':
        return (
          <section
            key={sec.id}
            className="relative py-20 px-6 rounded-3xl overflow-hidden bg-[#161920] border border-[#262B37]"
          >
            {c.backgroundImage && (
              <img
                src={c.backgroundImage}
                alt={c.headline || page.title}
                className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
              />
            )}
            <div className="relative z-10 max-w-4xl space-y-5">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F26A36]/10 border border-[#F26A36]/30 text-[#F26A36] text-[11px] font-mono uppercase font-bold">
                <Sparkles size={12} /> {brand.companyName}
              </span>
              <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
                {c.headline || page.title}
              </h1>
              {c.subheadline && (
                <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                  {c.subheadline}
                </p>
              )}
              <div className="flex flex-wrap gap-3 pt-2">
                {c.primaryCtaText && (
                  <Link
                    to={c.primaryCtaLink || '/contact'}
                    className="px-6 py-3 bg-[#F26A36] text-white text-xs font-black uppercase tracking-wider rounded-xl inline-flex items-center gap-2"
                  >
                    <span>{c.primaryCtaText}</span>
                    <ArrowRight size={14} />
                  </Link>
                )}
                {c.secondaryCtaText && (
                  <Link
                    to={c.secondaryCtaLink || '/request-quote'}
                    className="px-6 py-3 bg-[#0D0F12] border border-[#262B37] text-white text-xs font-bold uppercase tracking-wider rounded-xl"
                  >
                    {c.secondaryCtaText}
                  </Link>
                )}
              </div>
            </div>
          </section>
        );

      case 'statistics':
        return (
          <section key={sec.id} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(c.items || [
              { label: 'Projects Delivered', value: '450+' },
              { label: 'Active Engineers', value: '142' },
              { label: 'Capital Managed', value: '2.5B XAF' },
              { label: 'Safety Compliance', value: '99.8%' },
            ]).map((item: any, idx: number) => (
              <div
                key={idx}
                className="p-6 bg-[#161920] rounded-2xl border border-[#262B37] space-y-1"
              >
                <div className="text-2xl sm:text-3xl font-black text-[#F26A36]">{item.value}</div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {item.label}
                </div>
              </div>
            ))}
          </section>
        );

      case 'services':
      case 'projects':
        return (
          <section key={sec.id} className="bg-[#161920] p-8 rounded-3xl border border-[#262B37] space-y-6">
            <div>
              <h2 className="text-2xl font-black uppercase text-white">
                {c.title || sec.name}
              </h2>
              {c.description && <p className="text-xs text-slate-400 mt-1">{c.description}</p>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { title: 'Civil Infrastructure & Bridges', desc: 'Turnkey structural execution, earthworks, and deep piling.' },
                { title: 'Commercial High-Rise & BIM', desc: 'Eurocode-compliant towers, Revit modeling, and MEP systems.' },
                { title: 'Academy & Technical Training', desc: 'Certified civil engineering & CAD education in Yaoundé.' },
              ].map((card, i) => (
                <div key={i} className="p-5 bg-[#0D0F12] rounded-2xl border border-[#262B37] space-y-2">
                  <Building2 size={18} className="text-[#F26A36]" />
                  <h3 className="text-sm font-black uppercase text-white">{card.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>
        );

      case 'calculator':
        return (
          <section key={sec.id} className="bg-[#161920] p-8 rounded-3xl border border-[#262B37] space-y-4">
            <h2 className="text-2xl font-black uppercase text-white">{c.title || 'Parametric Budget Modeler'}</h2>
            {c.subtitle && <p className="text-xs text-slate-400">{c.subtitle}</p>}
            <CostEstimator />
          </section>
        );

      case 'api-products':
        return (
          <section key={sec.id} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEFAULT_API_PRODUCTS.map((p) => (
              <div key={p.id} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase text-[#F26A36]">{p.category}</span>
                  <Code size={14} className="text-slate-400" />
                </div>
                <h3 className="text-base font-black text-white">{p.name}</h3>
                <p className="text-xs text-slate-400">{p.description}</p>
              </div>
            ))}
          </section>
        );

      case 'api-plans':
        return (
          <section key={sec.id} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DEFAULT_API_PLANS.map((plan) => (
              <div key={plan.id} className="bg-[#161920] p-6 rounded-2xl border border-[#262B37] space-y-4">
                <h3 className="text-lg font-black uppercase text-white">{plan.name}</h3>
                <p className="text-2xl font-black text-[#F26A36]">
                  {formatCurrency(plan.price, plan.currency)} <span className="text-xs text-slate-400">/mo</span>
                </p>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {plan.features.map((f, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        );

      case 'developer-cta':
      case 'cta':
        return (
          <section
            key={sec.id}
            className="bg-gradient-to-r from-[#161920] to-[#0D0F12] p-8 rounded-3xl border border-[#F26A36]/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-mono text-[#F26A36] uppercase font-bold">
                <Cpu size={14} /> <span>{sec.name}</span>
              </div>
              <h2 className="text-2xl font-black uppercase text-white">{c.title || 'Start Building With KRR Group'}</h2>
              {c.subtitle && <p className="text-xs text-slate-400">{c.subtitle}</p>}
            </div>
            <Link
              to={c.ctaLink || '/developers'}
              className="px-6 py-3 bg-[#F26A36] text-white text-xs font-black uppercase tracking-wider rounded-xl shrink-0 inline-flex items-center gap-2"
            >
              <span>{c.ctaText || 'Get Started'}</span>
              <ArrowRight size={14} />
            </Link>
          </section>
        );

      case 'image':
        return c.url ? (
          <section key={sec.id} className="rounded-3xl overflow-hidden border border-[#262B37] bg-[#161920]">
            <img src={c.url} alt={c.caption || sec.name} className="w-full max-h-[480px] object-cover" />
            {c.caption && <p className="p-4 text-xs text-slate-400">{c.caption}</p>}
          </section>
        ) : null;

      case 'rich-text':
      case 'heading':
      default:
        return (
          <section key={sec.id} className="bg-[#161920] p-8 rounded-3xl border border-[#262B37] space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#F26A36]">
              <Layers size={14} />
              <span>{sec.name}</span>
            </div>
            {c.headline && <h2 className="text-2xl font-black uppercase text-white">{c.headline}</h2>}
            <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
              {c.body || c.text || c.description || 'Configure this block inside Executive Dashboard → Pages & Sections CMS.'}
            </p>
          </section>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0F12] text-white pt-28 pb-20">
      <Helmet>
        <title>{page.seo?.metaTitle || `${page.title} - ${brand.companyName}`}</title>
        <meta
          name="description"
          content={page.seo?.metaDescription || page.description || brand.slogan}
        />
        {page.seo?.noIndex && <meta name="robots" content="noindex, nofollow" />}
      </Helmet>

      <div className="max-w-6xl mx-auto px-6 space-y-8">
        {enabledSections.length > 0 ? (
          enabledSections.map(renderSection)
        ) : (
          <div className="bg-[#161920] p-10 rounded-3xl border border-[#262B37] text-center space-y-3">
            <ShieldCheck size={32} className="mx-auto text-[#F26A36]" />
            <h1 className="text-2xl font-black uppercase">{page.title}</h1>
            <p className="text-sm text-slate-400">{page.description}</p>
          </div>
        )}
      </div>
    </div>
  );
};
