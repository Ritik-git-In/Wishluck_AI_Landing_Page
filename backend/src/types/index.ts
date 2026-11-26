export interface ProductVariant {
  id: string;
  title: string;
  price: number;
  compareAtPrice?: number;
  available: boolean;
  sku?: string;
  options?: Record<string, string>;
}

export interface Product {
  url: string;
  title: string;
  handle: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  currency: string;
  images: string[];
  variants: ProductVariant[];
  specs: Record<string, string>;
  rating?: number;
  reviewCount?: number;
  vendor?: string;
  tags?: string[];
  category: string;
  inStock: boolean;
  rawDetails?: string;
}

export interface BrandStyle {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  buttonColor: string;
  buttonTextColor: string;
  headingFont: string;
  bodyFont: string;
  toneOfVoice: 'fun' | 'premium' | 'minimal' | 'bold' | 'technical' | 'organic';
  cornerRadius: number;
  buttonStyle: 'rounded' | 'pill' | 'sharp';
  spacing: 'compact' | 'comfortable' | 'spacious';
  shopifyFontLibrary?: { heading: string; body: string };
}

export interface CompetitorPage {
  id: string;
  name: string;
  brand: string;
  url: string;
  category: string;
  reasonPicked: string;
  isIndianD2C: boolean;
  sectionOrder: string[];
  headlineStyle: string;
  offerPricingDisplay: string;
  trustElements: string[];
  atcPlacement: string;
  hasFaq: boolean;
  hasUrgency: boolean;
  uniqueFeatures: string[];
  screenshotPreview?: string;
}

export interface Learning {
  id: string;
  statement: string;
  category: string;
  sourcePages: { name: string; url: string }[];
  impact: 'high' | 'medium';
  actionTaken: string;
}

export interface LayoutFingerprint {
  sectionOrder: string[];
  heroType: 'story-split' | 'high-contrast-grid' | 'social-hero' | 'deal-banner';
  colorDominance: 'dark' | 'light' | 'vibrant' | 'minimal';
  atcPosition: 'immediate' | 'floating' | 'two-step' | 'tiered';
  typographyRhythm: 'classic-serif' | 'modern-sans' | 'bold-impact' | 'editorial';
  trustBadgePosition: 'above-atc' | 'below-atc' | 'sticky' | 'footer';
  socialProofStyle: 'ugc-wall' | 'compact-stars' | 'video-strip' | 'editorial-quote';
}

export type DesignDirection = 'story' | 'benefit' | 'social' | 'offer';

export interface AuditCheck {
  name: string;
  category: 'SEO' | 'AEO' | 'GEO';
  passed: boolean;
  message: string;
  details?: string;
}

export interface LighthouseMetrics {
  performance: number;
  seo: number;
  accessibility: number;
  bestPractices: number;
}

export interface SEOAudit {
  overallScore: number;
  seoScore: number;
  aeoScore: number;
  geoScore: number;
  lighthouseMobile: LighthouseMetrics;
  checks: AuditCheck[];
  schemas: {
    productJsonLd: Record<string, any>;
    faqPageJsonLd: Record<string, any>;
  };
}

export interface GeneratedDesign {
  id: string;
  direction: DesignDirection;
  title: string;
  subtitle: string;
  layoutFingerprint: LayoutFingerprint;
  differenceScore: number;
  liquidSections: { filename: string; content: string }[];
  jsonTemplate: { filename: string; content: string };
  previewHtml: string;
  seoAudit: SEOAudit;
  status: 'generated' | 'approved' | 'rejected' | 'published';
  rejectionReason?: string;
  createdAt: string;
}

export interface AnalysisRun {
  id: string;
  productUrl: string;
  product: Product;
  brand: BrandStyle;
  category: string;
  competitors: CompetitorPage[];
  learnings: Learning[];
  designs: GeneratedDesign[];
  createdAt: string;
  updatedAt: string;
}

export interface CategoryMemory {
  category: string;
  totalRuns: number;
  pastFingerprints: LayoutFingerprint[];
  learnings: Learning[];
  winningPatterns: string[];
  rejectedPatterns: { pattern: string; reason: string }[];
}

export interface ShopifyPublishPayload {
  storeDomain: string;
  accessToken: string;
  themeId?: string;
  runId: string;
  designId: string;
}
