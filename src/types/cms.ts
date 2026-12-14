export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  description?: string;
  status: 'draft' | 'published' | 'archived';
  isHomePage?: boolean;
  order: number;
  sections: CmsSection[];
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    canonicalUrl?: string;
    ogImage?: string;
    noIndex?: boolean;
    keywords?: string[];
  };
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export type BlockType = 
  | 'hero'
  | 'heading'
  | 'rich-text'
  | 'image'
  | 'video'
  | 'gallery'
  | 'services'
  | 'projects'
  | 'statistics'
  | 'testimonials'
  | 'faq'
  | 'cta'
  | 'contact-form'
  | 'quote-form'
  | 'calculator'
  | 'article-list'
  | 'social-links'
  | 'map'
  | 'document-list'
  | 'team'
  | 'partners'
  | 'certifications'
  | 'pricing'
  | 'api-products'
  | 'api-plans'
  | 'developer-cta';

export interface CmsSection {
  id: string;
  blockType: BlockType;
  name: string;
  enabled: boolean;
  order: number;
  content: Record<string, any>;
  styling?: {
    backgroundColor?: string;
    textColor?: string;
    paddingY?: 'sm' | 'md' | 'lg' | 'xl';
    containerWidth?: 'standard' | 'wide' | 'full';
    borderRadius?: string;
    customClasses?: string;
  };
}

export interface NavigationItem {
  id: string;
  label: string;
  url: string;
  isExternal?: boolean;
  order: number;
  children?: NavigationItem[];
  highlight?: boolean;
}

export interface FooterColumn {
  id: string;
  title: string;
  links: {
    label: string;
    url: string;
    isExternal?: boolean;
  }[];
}

export interface MediaAsset {
  id: string;
  fileName: string;
  fileType: string;
  mimeType: string;
  size: number;
  storageProvider: 'supabase' | 'cloudinary' | 'firebase' | 'local';
  storagePath: string;
  downloadUrl: string;
  thumbnailUrl?: string;
  altText?: string;
  caption?: string;
  tags?: string[];
  folder: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SocialMediaChannel {
  id: string;
  platform: 'facebook' | 'instagram' | 'whatsapp' | 'tiktok' | 'youtube' | 'linkedin' | 'twitter' | 'pinterest' | 'custom';
  displayName: string;
  url: string;
  iconName?: string;
  enabled: boolean;
  order: number;
}

export interface SeoConfig {
  siteTitle: string;
  siteDescription: string;
  keywords: string[];
  canonicalUrl: string;
  ogImage: string;
  twitterHandle: string;
  googleVerificationToken?: string;
  bingVerificationToken?: string;
  robotsTxtContent?: string;
  sitemapEnabled: boolean;
}
