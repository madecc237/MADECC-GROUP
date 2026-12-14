import { CmsPage, CmsSection, NavigationItem, FooterColumn, MediaAsset, SocialMediaChannel, SeoConfig } from '../types/cms';
import { apiFetch } from '../lib/apiClient';

const DEFAULT_PAGES: CmsPage[] = [
  {
    id: 'page-home',
    title: 'Home',
    slug: 'home',
    description: 'KRR Group Flagship Engineering & Infrastructure Homepage',
    status: 'published',
    isHomePage: true,
    order: 1,
    sections: [
      {
        id: 'sec-hero',
        blockType: 'hero',
        name: 'Main Hero Banner',
        enabled: true,
        order: 1,
        content: {
          headline: 'STRUCTURAL EXECUTION AT SCALE.',
          subheadline: "Central Africa's premier engineering conglomerate for complex civil infrastructure, high-rise developments, and turnkey EPC projects.",
          primaryCtaText: 'Explore Projects',
          primaryCtaLink: '/portfolio',
          secondaryCtaText: 'Request a Quote',
          secondaryCtaLink: '/request-quote',
          backgroundImage: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=2000'
        }
      },
      {
        id: 'sec-stats',
        blockType: 'statistics',
        name: 'Corporate Track Record',
        enabled: true,
        order: 2,
        content: {
          items: [
            { label: 'Sites Completed', value: '450+', icon: 'Building2' },
            { label: 'Active Engineers', value: '142', icon: 'HardHat' },
            { label: 'Capital Managed', value: '2.5B XAF', icon: 'TrendingUp' },
            { label: 'Safety Rating', value: '99.8%', icon: 'ShieldCheck' }
          ]
        }
      },
      {
        id: 'sec-services',
        blockType: 'services',
        name: 'Core Capabilities Grid',
        enabled: true,
        order: 3,
        content: {
          title: 'Specialized Civil Engineering Sectors',
          description: 'From deep structural foundations to parametric cost modeling, we execute with precision.'
        }
      },
      {
        id: 'sec-calculator-cta',
        blockType: 'calculator',
        name: 'Parametric Budget & BOQ Estimator',
        enabled: true,
        order: 4,
        content: {
          title: 'Instant Virtual Budgeting & Estimation',
          subtitle: 'Calculate parametric foundation, superstructure, and finishing costs instantly with verified Yaoundé material rates.'
        }
      },
      {
        id: 'sec-developer-cta',
        blockType: 'developer-cta',
        name: 'Developer API Ecosystem Banner',
        enabled: true,
        order: 5,
        content: {
          title: 'KRR Group Construction Calculation APIs',
          subtitle: 'Integrate automated BOQ generation, concrete volume calculation, and reinforcement takeoff directly into your ERP or apps.',
          ctaText: 'Explore API Platform',
          ctaLink: '/developers'
        }
      }
    ],
    seo: {
      metaTitle: 'KRR Group - Civil Engineering & Infrastructure Cameroon',
      metaDescription: 'Leading civil engineering, heavy infrastructure, and turnkey project development in Yaoundé, Cameroon.',
      canonicalUrl: 'https://krrgroup.online',
      keywords: ['construction Cameroon', 'civil engineering Yaoundé', 'KRR Group', 'BOQ calculation API']
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-services',
    title: 'Services & Sectors',
    slug: 'services',
    description: 'Comprehensive overview of KRR Group engineering capabilities',
    status: 'published',
    order: 2,
    sections: [
      {
        id: 'sec-services-hero',
        blockType: 'hero',
        name: 'Services Hero',
        enabled: true,
        order: 1,
        content: {
          headline: 'ENGINEERING EXCELLENCE & INFRASTRUCTURE',
          subheadline: 'Full-lifecycle turnkey engineering, structural modeling, geotechnical testing, and heavy industrial execution.'
        }
      },
      {
        id: 'sec-services-list',
        blockType: 'services',
        name: 'Services Directory',
        enabled: true,
        order: 2,
        content: {}
      }
    ],
    seo: {
      metaTitle: 'Engineering Services - KRR Group Cameroon',
      metaDescription: 'Civil engineering, structural audits, project management, and heavy equipment logistics in Cameroon.'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'page-developers',
    title: 'Developer Platform',
    slug: 'developers',
    description: 'Paid Developer APIs, SDKs, and Documentation',
    status: 'published',
    order: 3,
    sections: [
      {
        id: 'sec-api-hero',
        blockType: 'hero',
        name: 'Developer Hub Hero',
        enabled: true,
        order: 1,
        content: {
          headline: 'BUILD ON KRR GROUP CALCULATION ENGINES',
          subheadline: 'High-performance civil calculation, BOQ generation, and structural take-off APIs with instant webhooks and SDKs.'
        }
      },
      {
        id: 'sec-api-products',
        blockType: 'api-products',
        name: 'API Products Showcase',
        enabled: true,
        order: 2,
        content: {}
      },
      {
        id: 'sec-api-plans',
        blockType: 'api-plans',
        name: 'Pricing & API Subscriptions',
        enabled: true,
        order: 3,
        content: {}
      }
    ],
    seo: {
      metaTitle: 'KRR Group Developer API Platform - Civil Engineering APIs',
      metaDescription: 'Paid REST APIs for BOQ calculation, structural estimations, and construction data take-offs.'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const DEFAULT_NAVIGATION: NavigationItem[] = [
  { id: 'nav-1', label: 'Home', url: '/', order: 1 },
  { id: 'nav-2', label: 'Services', url: '/services', order: 2 },
  { id: 'nav-3', label: 'Portfolio', url: '/portfolio', order: 3 },
  { id: 'nav-4', label: 'Virtual Budget', url: '/virtual-budget', order: 4 },
  { id: 'nav-5', label: 'Tenders', url: '/tenders', order: 5 },
  { id: 'nav-6', label: 'Insights & Blog', url: '/insights', order: 6 },
  { id: 'nav-7', label: 'Developer APIs', url: '/developers', order: 7, highlight: true },
  { id: 'nav-8', label: 'Contact', url: '/contact', order: 8 }
];

const DEFAULT_FOOTER_COLUMNS: FooterColumn[] = [
  {
    id: 'col-1',
    title: 'Core Sectors',
    links: [
      { label: 'Heavy Civil Engineering', url: '/services' },
      { label: 'Industrial Construction', url: '/services' },
      { label: 'Geotechnical & Audits', url: '/services' },
      { label: 'Turnkey EPC Delivery', url: '/services' }
    ]
  },
  {
    id: 'col-2',
    title: 'Online Tools & Calculations',
    links: [
      { label: 'Virtual Budget Estimator', url: '/virtual-budget' },
      { label: 'BOQ Project Builder', url: '/request-quote' },
      { label: 'Active Tenders & Bidding', url: '/tenders' },
      { label: 'Schedule Consultation', url: '/consultation' }
    ]
  },
  {
    id: 'col-3',
    title: 'Developer Platform',
    links: [
      { label: 'API Overview & Pricing', url: '/developers' },
      { label: 'API Documentation', url: '/developers/docs' },
      { label: 'Developer Console', url: '/developers/dashboard' },
      { label: 'Mobile Money Checkout', url: '/developers/pricing' }
    ]
  },
  {
    id: 'col-4',
    title: 'Compliance & Corporate',
    links: [
      { label: 'ISO 9001:2015 Compliance', url: '/about' },
      { label: 'Careers & Recruitment', url: '/careers' },
      { label: 'Privacy & Terms', url: '/terms' },
      { label: 'Corporate Contacts', url: '/contact' }
    ]
  }
];

export class CmsService {
  private pages: CmsPage[] = [...DEFAULT_PAGES];
  private navigation: NavigationItem[] = [...DEFAULT_NAVIGATION];
  private footerColumns: FooterColumn[] = [...DEFAULT_FOOTER_COLUMNS];
  private mediaAssets: MediaAsset[] = [];

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage() {
    try {
      const savedPages = localStorage.getItem('krr_cms_pages');
      if (savedPages) this.pages = JSON.parse(savedPages);

      const savedNav = localStorage.getItem('krr_cms_nav');
      if (savedNav) this.navigation = JSON.parse(savedNav);

      const savedFooter = localStorage.getItem('krr_cms_footer');
      if (savedFooter) this.footerColumns = JSON.parse(savedFooter);

      const savedMedia = localStorage.getItem('krr_cms_media');
      if (savedMedia) this.mediaAssets = JSON.parse(savedMedia);
    } catch (e) {
      console.warn('CMS localStorage parse notice:', e);
    }
  }

  private persist() {
    try {
      localStorage.setItem('krr_cms_pages', JSON.stringify(this.pages));
      localStorage.setItem('krr_cms_nav', JSON.stringify(this.navigation));
      localStorage.setItem('krr_cms_footer', JSON.stringify(this.footerColumns));
      localStorage.setItem('krr_cms_media', JSON.stringify(this.mediaAssets));
    } catch (e) {
      console.warn('CMS persist notice:', e);
    }
  }

  // --- PAGES ---
  public async getPages(): Promise<CmsPage[]> {
    try {
      const res = await apiFetch('/api/cms/pages');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.pages = data;
          this.persist();
          return data;
        }
      }
    } catch (e) {
      // Fallback to local
    }
    return this.pages;
  }

  public async getPageBySlug(slug: string): Promise<CmsPage | null> {
    const pages = await this.getPages();
    return pages.find(p => p.slug === slug || (slug === '' && p.isHomePage)) || null;
  }

  public async savePage(page: CmsPage, sessionKey?: string): Promise<CmsPage> {
    const index = this.pages.findIndex(p => p.id === page.id);
    const updated = { ...page, updatedAt: new Date().toISOString() };
    if (index >= 0) {
      this.pages[index] = updated;
    } else {
      this.pages.push(updated);
    }
    this.persist();

    // Sync to server backend
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (sessionKey) headers['x-command-key'] = sessionKey;
      await apiFetch('/api/cms/pages', {
        method: 'POST',
        headers,
        body: JSON.stringify(updated)
      });
    } catch (e) {
      // Silent sync
    }

    return updated;
  }

  public async deletePage(pageId: string, sessionKey?: string): Promise<boolean> {
    this.pages = this.pages.filter(p => p.id !== pageId);
    this.persist();
    try {
      const headers: Record<string, string> = {};
      if (sessionKey) headers['x-command-key'] = sessionKey;
      await apiFetch(`/api/cms/pages/${pageId}`, { method: 'DELETE', headers });
    } catch (e) {
      // Silent sync
    }
    return true;
  }

  // --- NAVIGATION ---
  public async getNavigation(): Promise<NavigationItem[]> {
    try {
      const res = await apiFetch('/api/cms/navigation');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.navigation = data;
          this.persist();
        }
      }
    } catch (e) {}
    return [...this.navigation].sort((a, b) => a.order - b.order);
  }

  public async saveNavigation(items: NavigationItem[], sessionKey?: string): Promise<NavigationItem[]> {
    this.navigation = items;
    this.persist();
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (sessionKey) headers['x-command-key'] = sessionKey;
      await apiFetch('/api/cms/navigation', {
        method: 'POST',
        headers,
        body: JSON.stringify({ items })
      });
    } catch (e) {}
    return this.navigation;
  }

  // --- FOOTER ---
  public async getFooterColumns(): Promise<FooterColumn[]> {
    try {
      const res = await apiFetch('/api/cms/footer');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.footerColumns = data;
          this.persist();
        }
      }
    } catch (e) {}
    return this.footerColumns;
  }

  public async saveFooterColumns(columns: FooterColumn[], sessionKey?: string): Promise<FooterColumn[]> {
    this.footerColumns = columns;
    this.persist();
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (sessionKey) headers['x-command-key'] = sessionKey;
      await apiFetch('/api/cms/footer', {
        method: 'POST',
        headers,
        body: JSON.stringify({ columns })
      });
    } catch (e) {}
    return this.footerColumns;
  }

  // --- MEDIA LIBRARY ---
  public async getMediaAssets(): Promise<MediaAsset[]> {
    try {
      const res = await apiFetch('/api/media/library');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          this.mediaAssets = data;
          this.persist();
          return data;
        }
      }
    } catch (e) {}
    return this.mediaAssets;
  }

  public async saveMediaAsset(asset: MediaAsset): Promise<MediaAsset> {
    const idx = this.mediaAssets.findIndex(m => m.id === asset.id);
    if (idx >= 0) {
      this.mediaAssets[idx] = asset;
    } else {
      this.mediaAssets.unshift(asset);
    }
    this.persist();
    return asset;
  }

  public async deleteMediaAsset(assetId: string, sessionKey?: string): Promise<boolean> {
    this.mediaAssets = this.mediaAssets.filter(m => m.id !== assetId);
    this.persist();
    try {
      const headers: Record<string, string> = {};
      if (sessionKey) headers['x-command-key'] = sessionKey;
      await apiFetch(`/api/media/${assetId}`, { method: 'DELETE', headers });
    } catch (e) {}
    return true;
  }
}

export const cmsService = new CmsService();
