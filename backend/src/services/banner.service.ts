import type { BrandStyle, Product } from '../types/index.ts';

export class BannerService {
  /**
   * Generates high-converting promotional SVG banner in brand styling
   */
  generateBanner(
    product: Product,
    brand: BrandStyle,
    type: 'landscape' | 'square' | 'story' = 'landscape',
    headline?: string
  ): string {
    const width = type === 'landscape' ? 1200 : type === 'story' ? 1080 : 1080;
    const height = type === 'landscape' ? 630 : type === 'story' ? 1920 : 1080;

    const mainColor = brand.primaryColor || '#0f172a';
    const accentColor = '#3b82f6';
    const textHeadline = headline || product.title;
    const imageUrl = product.images[0] || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800';

    return `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${mainColor}" />
      <stop offset="100%" stop-color="#020617" />
    </linearGradient>
    <clipPath id="circleClip">
      <circle cx="${width * 0.75}" cy="${height * 0.5}" r="${height * 0.4}" />
    </clipPath>
  </defs>

  <!-- Background -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)" />

  <!-- Ambient Glow Shapes -->
  <circle cx="200" cy="150" r="280" fill="${accentColor}" opacity="0.15" filter="blur(60px)" />
  <circle cx="${width - 150}" cy="${height - 150}" r="320" fill="${accentColor}" opacity="0.2" filter="blur(80px)" />

  <!-- Product Image Clip -->
  <image href="${imageUrl}" x="${width * 0.45}" y="${height * 0.1}" width="${height * 0.8}" height="${height * 0.8}" preserveAspectRatio="xMidYMid slice" clip-path="url(#circleClip)" />
  <circle cx="${width * 0.75}" cy="${height * 0.5}" r="${height * 0.4}" fill="none" stroke="${accentColor}" stroke-width="4" opacity="0.4" />

  <!-- Content Group -->
  <g transform="translate(${type === 'story' ? 80 : 100}, ${type === 'story' ? 400 : 160})">
    <!-- Category / Badge -->
    <rect x="0" y="0" width="180" height="36" rx="18" fill="${accentColor}" />
    <text x="90" y="23" font-family="${brand.headingFont}, sans-serif" font-size="13" font-weight="800" fill="#ffffff" text-anchor="middle" letter-spacing="1.5">LIMITED EDITION</text>

    <!-- Product Title -->
    <text x="0" y="90" font-family="${brand.headingFont}, sans-serif" font-size="${type === 'story' ? 56 : 46}" font-weight="800" fill="#ffffff">
      ${this.escapeXml(textHeadline.substring(0, 36))}
    </text>
    <text x="0" y="${type === 'story' ? 160 : 145}" font-family="${brand.headingFont}, sans-serif" font-size="${type === 'story' ? 56 : 46}" font-weight="800" fill="#ffffff">
      ${this.escapeXml(textHeadline.substring(36, 75))}
    </text>

    <!-- Price Section -->
    <g transform="translate(0, ${type === 'story' ? 240 : 210})">
      <text x="0" y="36" font-family="${brand.bodyFont}, sans-serif" font-size="44" font-weight="900" fill="#38bdf8">₹${product.price}</text>
      ${product.compareAtPrice ? `<text x="180" y="32" font-family="${brand.bodyFont}, sans-serif" font-size="24" font-weight="600" fill="#94a3b8" text-decoration="line-through">₹${product.compareAtPrice}</text>` : ''}
      <rect x="${product.compareAtPrice ? 310 : 180}" y="4" width="120" height="34" rx="17" fill="#10b981" />
      <text x="${product.compareAtPrice ? 370 : 240}" y="26" font-family="${brand.bodyFont}, sans-serif" font-size="14" font-weight="800" fill="#ffffff" text-anchor="middle">SAVE 30%</text>
    </g>

    <!-- Trust Badges -->
    <g transform="translate(0, ${type === 'story' ? 360 : 300})">
      <text x="0" y="0" font-family="${brand.bodyFont}, sans-serif" font-size="16" fill="#cbd5e1">✓ Free Express Delivery</text>
      <text x="240" y="0" font-family="${brand.bodyFont}, sans-serif" font-size="16" fill="#cbd5e1">✓ Cash on Delivery</text>
      <text x="460" y="0" font-family="${brand.bodyFont}, sans-serif" font-size="16" fill="#cbd5e1">✓ 7-Day Returns</text>
    </g>

    <!-- CTA Button -->
    <g transform="translate(0, ${type === 'story' ? 440 : 360})">
      <rect x="0" y="0" width="300" height="60" rx="${brand.cornerRadius}" fill="#ffffff" />
      <text x="150" y="38" font-family="${brand.bodyFont}, sans-serif" font-size="18" font-weight="800" fill="${mainColor}" text-anchor="middle">
        CLAIM OFFER NOW →
      </text>
    </g>
  </g>
</svg>
`.trim();
  }

  private escapeXml(unsafe: string): string {
    return (unsafe || '').replace(/[<>&'"]/g, c => {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
        default: return c;
      }
    });
  }
}

export const bannerService = new BannerService();
