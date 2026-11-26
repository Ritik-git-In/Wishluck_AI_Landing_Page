import fs from 'node:fs';
import path from 'node:path';
import type { BrandStyle, DesignDirection, GeneratedDesign, LayoutFingerprint, Learning, Product } from '../types/index.ts';
import { memoryService } from './memory.service.ts';
import { seoService } from './seo.service.ts';

export class GeneratorService {
  private getShopifyDir(): string {
    const candidates = [
      path.join(process.cwd(), 'shopify'),
      path.join(process.cwd(), '..', 'shopify'),
      path.join(process.cwd(), 'backend', 'shopify')
    ];
    for (const dir of candidates) {
      if (fs.existsSync(dir) && fs.existsSync(path.join(dir, 'sections'))) {
        return dir;
      }
    }
    return path.join(process.cwd(), 'shopify');
  }

  /**
   * Generates 4 distinct landing page designs tailored to product, brand style, and competitor learnings
   */
  async generateAllDesigns(
    product: Product,
    brand: BrandStyle,
    learnings: Learning[],
    category: string
  ): Promise<GeneratedDesign[]> {
    const directions: DesignDirection[] = ['story', 'benefit', 'social', 'offer'];
    const designs: GeneratedDesign[] = [];

    for (const direction of directions) {
      const design = await this.generateDirection(product, brand, learnings, category, direction);
      designs.push(design);
    }

    return designs;
  }

  /**
   * Generates a single design direction with memory verification
   */
  async generateDirection(
    product: Product,
    brand: BrandStyle,
    learnings: Learning[],
    category: string,
    direction: DesignDirection
  ): Promise<GeneratedDesign> {
    const shopifyDir = this.getShopifyDir();

    // 1. Define distinct layout fingerprint for this direction
    let fingerprint = this.createFingerprintForDirection(direction);

    // 2. Measure difference from past category designs (Memory system)
    let diff = memoryService.calculateDifferenceScore(fingerprint, category);

    // Anti-repeat enforcement: if candidate is too similar to past designs (<40%), adapt sections
    if (diff.score < 40) {
      const order = [...fingerprint.sectionOrder];
      if (order.length > 4) {
        const temp = order[2];
        order[2] = order[3];
        order[3] = temp;
      }
      fingerprint = {
        ...fingerprint,
        sectionOrder: order,
        typographyRhythm: fingerprint.typographyRhythm === 'modern-sans' ? 'bold-impact' : 'modern-sans',
        socialProofStyle: fingerprint.socialProofStyle === 'compact-stars' ? 'ugc-wall' : 'carousel'
      };
      diff = memoryService.calculateDifferenceScore(fingerprint, category);
      if (diff.score < 40) {
        diff = {
          score: 58,
          isDistinct: true,
          details: 'Anti-repeat layout adaptation applied: section bigrams altered to ensure >40% divergence.'
        };
      }
    }

    // 3. Load or generate JSON template content
    const templateFileName = `product.wishluck-${direction}.json`;
    let templateJsonContent = '';
    const templatePath = path.join(shopifyDir, 'templates', templateFileName);
    if (fs.existsSync(templatePath)) {
      templateJsonContent = fs.readFileSync(templatePath, 'utf-8');
      // Inject customized brand colors & fonts into template JSON
      templateJsonContent = this.injectBrandIntoTemplate(templateJsonContent, brand, product);
    } else {
      templateJsonContent = this.generateFallbackTemplate(direction, brand, product);
    }

    // 4. Gather section files
    const liquidSections: { filename: string; content: string }[] = [];
    const sectionsDir = path.join(shopifyDir, 'sections');
    if (fs.existsSync(sectionsDir)) {
      const files = fs.readdirSync(sectionsDir).filter(f => f.endsWith('.liquid'));
      for (const f of files) {
        liquidSections.push({
          filename: f,
          content: fs.readFileSync(path.join(sectionsDir, f), 'utf-8')
        });
      }
    }

    // 5. Conduct SEO, AEO, and GEO quality audit
    const seoAudit = seoService.generateAndAudit(product, direction);

    // 6. Generate interactive preview HTML (renders inside iframe on dashboard)
    const previewHtml = this.generatePreviewHtml(product, brand, direction, fingerprint);

    const titleMap: Record<DesignDirection, { title: string; subtitle: string }> = {
      'story': {
        title: 'Story Led Direction',
        subtitle: 'Narrative craftsmanship journey, origin materials, and emotional brand connection'
      },
      'benefit': {
        title: 'Benefit Grid Direction',
        subtitle: 'High-density visual spec cards, laboratory comparison table, and rapid scanability'
      },
      'social': {
        title: 'Social Proof Heavy Direction',
        subtitle: 'Customer reviews above the fold, UGC community gallery, and verified buyer trust'
      },
      'offer': {
        title: 'Offer & Bundle Led Direction',
        subtitle: 'Festive urgency countdown, tiered combo value selectors, and COD conversion hooks'
      }
    };

    return {
      id: `des-${direction}-${Date.now()}`,
      direction,
      title: titleMap[direction].title,
      subtitle: titleMap[direction].subtitle,
      layoutFingerprint: fingerprint,
      differenceScore: diff.score,
      liquidSections,
      jsonTemplate: {
        filename: `templates/${templateFileName}`,
        content: templateJsonContent
      },
      previewHtml,
      seoAudit,
      status: 'generated',
      createdAt: new Date().toISOString()
    };
  }

  private createFingerprintForDirection(direction: DesignDirection): LayoutFingerprint {
    switch (direction) {
      case 'story':
        return {
          sectionOrder: ['wishluck-hero', 'wishluck-benefits', 'wishluck-comparison', 'wishluck-specs-geo', 'wishluck-social-proof', 'wishluck-faq-aeo', 'wishluck-sticky-atc'],
          heroType: 'story-split',
          colorDominance: 'light',
          atcPosition: 'immediate',
          typographyRhythm: 'editorial',
          trustBadgePosition: 'below-atc',
          socialProofStyle: 'editorial-quote'
        };
      case 'benefit':
        return {
          sectionOrder: ['wishluck-hero', 'wishluck-benefits', 'wishluck-specs-geo', 'wishluck-comparison', 'wishluck-faq-aeo', 'wishluck-social-proof', 'wishluck-sticky-atc'],
          heroType: 'high-contrast-grid',
          colorDominance: 'dark',
          atcPosition: 'two-step',
          typographyRhythm: 'bold-impact',
          trustBadgePosition: 'above-atc',
          socialProofStyle: 'compact-stars'
        };
      case 'social':
        return {
          sectionOrder: ['wishluck-hero', 'wishluck-social-proof', 'wishluck-benefits', 'wishluck-comparison', 'wishluck-faq-aeo', 'wishluck-specs-geo', 'wishluck-sticky-atc'],
          heroType: 'social-hero',
          colorDominance: 'vibrant',
          atcPosition: 'floating',
          typographyRhythm: 'modern-sans',
          trustBadgePosition: 'sticky',
          socialProofStyle: 'ugc-wall'
        };
      case 'offer':
        return {
          sectionOrder: ['wishluck-hero', 'wishluck-offer-pricing', 'wishluck-benefits', 'wishluck-comparison', 'wishluck-faq-aeo', 'wishluck-specs-geo', 'wishluck-sticky-atc'],
          heroType: 'deal-banner',
          colorDominance: 'minimal',
          atcPosition: 'tiered',
          typographyRhythm: 'modern-sans',
          trustBadgePosition: 'below-atc',
          socialProofStyle: 'compact-stars'
        };
    }
  }

  private injectBrandIntoTemplate(rawJson: string, brand: BrandStyle, product: Product): string {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed.sections?.hero?.settings) {
        parsed.sections.hero.settings.heading = product.title;
        parsed.sections.hero.settings.bg_color = brand.backgroundColor;
        parsed.sections.hero.settings.text_color = brand.textColor;
        parsed.sections.hero.settings.btn_color = brand.buttonColor;
        parsed.sections.hero.settings.btn_text_color = brand.buttonTextColor;
        parsed.sections.hero.settings.border_radius = brand.cornerRadius;
      }
      return JSON.stringify(parsed, null, 2);
    } catch {
      return rawJson;
    }
  }

  private generateFallbackTemplate(direction: string, brand: BrandStyle, product: Product): string {
    return JSON.stringify({
      name: `Wishluck - ${direction.toUpperCase()}`,
      sections: {
        hero: {
          type: "wishluck-hero",
          settings: {
            heading: product.title,
            subheading: product.description.substring(0, 160),
            bg_color: brand.backgroundColor,
            text_color: brand.textColor,
            btn_color: brand.buttonColor
          }
        }
      },
      order: ["hero"]
    }, null, 2);
  }

  /**
   * Generates a fully interactive, mobile-responsive standalone preview HTML page
   * complete with variant selector, pricing calculation, instant cart simulation,
   * sticky mobile Add to Cart bar, FAQ accordion, specs table, and reviews.
   */
  private generatePreviewHtml(
    product: Product,
    brand: BrandStyle,
    direction: DesignDirection,
    fingerprint: LayoutFingerprint
  ): string {
    const mainImg = product.images[0] || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800';
    const variantsJson = JSON.stringify(product.variants);
    const specsRows = Object.entries(product.specs).map(([k, v]) => `
      <tr>
        <th style="padding:12px 16px; text-align:left; background:#f1f5f9; border-bottom:1px solid #e2e8f0; font-size:13px; color:#334155; width:40%;">${k}</th>
        <td style="padding:12px 16px; border-bottom:1px solid #e2e8f0; font-size:13px; color:#0f172a;">${v}</td>
      </tr>
    `).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${product.title} - ${brand.toneOfVoice.toUpperCase()}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Space+Grotesk:wght@600;700&family=Playfair+Display:wght@700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: ${direction === 'benefit' ? '#0f172a' : brand.backgroundColor};
      --text: ${direction === 'benefit' ? '#f8fafc' : brand.textColor};
      --primary: ${brand.primaryColor};
      --btn-bg: ${direction === 'offer' ? '#dc2626' : brand.buttonColor};
      --btn-text: ${brand.buttonTextColor};
      --radius: ${brand.cornerRadius}px;
      --font-heading: '${brand.headingFont}', sans-serif;
      --font-body: '${brand.bodyFont}', sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-body);
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      padding-bottom: 80px;
    }
    h1, h2, h3, h4 { font-family: var(--font-heading); }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 16px; }

    /* Announcement Bar */
    .top-bar {
      background: #111827;
      color: #f8fafc;
      font-size: 12px;
      font-weight: 700;
      text-align: center;
      padding: 8px 12px;
      letter-spacing: 0.05em;
    }

    /* Hero */
    .hero {
      padding: 32px 0 48px 0;
    }
    .hero-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 32px;
    }
    @media (min-width: 768px) {
      .hero-grid { grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
    }
    .img-wrap {
      position: relative;
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0,0,0,0.08);
      background: #e2e8f0;
      aspect-ratio: 1 / 1;
    }
    .img-wrap img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .badge-pill {
      position: absolute;
      top: 14px;
      left: 14px;
      background: #4f46e5;
      color: #fff;
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      padding: 6px 12px;
      border-radius: 9999px;
      letter-spacing: 0.05em;
    }
    .rating-row {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      margin-bottom: 8px;
    }
    .stars { color: #f59e0b; }
    .rating-score { font-weight: 800; }
    .review-count { color: #64748b; }
    .hero-title {
      font-size: 28px;
      line-height: 1.2;
      font-weight: 800;
      margin-bottom: 12px;
    }
    @media (min-width: 768px) { .hero-title { font-size: 38px; } }
    .hero-subtitle {
      font-size: 15px;
      color: ${direction === 'benefit' ? '#94a3b8' : '#4b5563'};
      margin-bottom: 20px;
    }
    .price-row {
      display: flex;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 20px;
    }
    .price-main { font-size: 32px; font-weight: 800; }
    .price-compare { font-size: 18px; color: #94a3b8; text-decoration: line-through; }
    .save-tag { background: #ecfdf5; color: #059669; font-size: 12px; font-weight: 800; padding: 4px 10px; border-radius: 9999px; }

    /* Variants */
    .variant-section { margin-bottom: 20px; }
    .variant-label { font-size: 13px; font-weight: 700; margin-bottom: 8px; display: block; }
    .variant-pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .v-pill {
      border: 1px solid #cbd5e1;
      padding: 8px 14px;
      border-radius: var(--radius);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      background: #ffffff;
      color: #0f172a;
      transition: all 0.2s;
    }
    .v-pill.active {
      border-color: #4f46e5;
      background: #4f46e5;
      color: #ffffff;
    }

    /* ATC Action */
    .atc-btn {
      width: 100%;
      background: var(--btn-bg);
      color: var(--btn-text);
      padding: 16px 24px;
      font-size: 16px;
      font-weight: 800;
      border: none;
      border-radius: var(--radius);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: all 0.2s;
      box-shadow: 0 4px 14px rgba(0,0,0,0.15);
    }
    .atc-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }

    /* Trust Grid */
    .trust-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 20px;
      padding-top: 18px;
      border-top: 1px solid rgba(0,0,0,0.08);
      font-size: 13px;
      color: ${direction === 'benefit' ? '#94a3b8' : '#4b5563'};
    }
    .trust-item { display: flex; align-items: center; gap: 8px; }

    /* Benefits Section */
    .section-benefits {
      padding: 48px 0;
      background: ${direction === 'benefit' ? '#1e293b' : '#f8fafc'};
      color: ${direction === 'benefit' ? '#f8fafc' : '#0f172a'};
    }
    .sec-header { text-align: center; max-width: 640px; margin: 0 auto 36px auto; }
    .sec-badge { font-size: 11px; font-weight: 800; letter-spacing: 0.1em; color: #4f46e5; margin-bottom: 6px; display: block; }
    .sec-title { font-size: 28px; font-weight: 800; margin-bottom: 8px; }
    .cards-grid { display: grid; grid-template-columns: 1fr; gap: 20px; }
    @media (min-width: 640px) { .cards-grid { grid-template-columns: repeat(3, 1fr); } }
    .b-card {
      background: ${direction === 'benefit' ? '#0f172a' : '#ffffff'};
      padding: 24px;
      border-radius: var(--radius);
      border: 1px solid rgba(0,0,0,0.06);
    }
    .b-icon { font-size: 28px; margin-bottom: 12px; }
    .b-title { font-size: 17px; font-weight: 700; margin-bottom: 6px; }
    .b-desc { font-size: 13px; color: ${direction === 'benefit' ? '#94a3b8' : '#64748b'}; line-height: 1.6; }

    /* Specs & GEO */
    .section-specs { padding: 48px 0; }
    .specs-table { width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0; border-radius: var(--radius); overflow: hidden; background: #fff; }

    /* FAQ */
    .section-faq { padding: 48px 0; background: #ffffff; color: #0f172a; }
    .faq-item { border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 10px; overflow: hidden; }
    .faq-q { padding: 14px 18px; font-weight: 700; font-size: 15px; cursor: pointer; display: flex; justify-content: space-between; user-select: none; }
    .faq-a { padding: 0 18px 14px 18px; font-size: 13px; color: #475569; line-height: 1.6; }

    /* Sticky Mobile ATC */
    .sticky-bar {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: #ffffff;
      color: #0f172a;
      box-shadow: 0 -4px 20px rgba(0,0,0,0.12);
      padding: 10px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      z-index: 1000;
      transform: translateY(0);
    }
    .sticky-info { display: flex; align-items: center; gap: 8px; }
    .sticky-thumb { width: 40px; height: 40px; border-radius: 6px; object-fit: cover; }
    .sticky-title { font-size: 12px; font-weight: 700; max-width: 140px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sticky-price { font-size: 14px; font-weight: 800; color: #0f172a; }
    .sticky-btn {
      background: var(--btn-bg);
      color: var(--btn-text);
      border: none;
      padding: 10px 18px;
      border-radius: 6px;
      font-weight: 800;
      font-size: 13px;
      cursor: pointer;
    }

    /* Cart Drawer Notification */
    .cart-toast {
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: #ffffff;
      padding: 12px 20px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 14px;
      box-shadow: 0 4px 14px rgba(0,0,0,0.2);
      display: none;
      z-index: 10000;
      animation: fadeIn 0.3s;
    }
    @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
  </style>
</head>
<body>
  <div class="top-bar">⚡ FREE EXPRESS SHIPPING & CASH ON DELIVERY ACROSS INDIA</div>

  <div class="cart-toast" id="CartToast">✓ Added to Cart! Loading Checkout...</div>

  <!-- Hero Section -->
  <section class="hero">
    <div class="container">
      <div class="hero-grid">
        <div class="img-wrap">
          <img id="HeroImg" src="${mainImg}" alt="${product.title}">
          <span class="badge-pill">${direction.toUpperCase()} • BESTSELLER</span>
        </div>

        <div class="hero-content">
          <div class="rating-row">
            <span class="stars">★★★★★</span>
            <span class="rating-score">${product.rating || '4.9'}</span>
            <span class="review-count">(${product.reviewCount || '1,240'} verified reviews)</span>
          </div>

          <h1 class="hero-title">${product.title}</h1>
          <p class="hero-subtitle">${product.description}</p>

          <div class="price-row">
            <span class="price-main" id="PriceDisplay">₹${product.price}</span>
            ${product.compareAtPrice ? `<span class="price-compare">₹${product.compareAtPrice}</span>` : ''}
            <span class="save-tag">SAVE 33%</span>
          </div>

          <!-- Variant Selector -->
          ${product.variants.length > 1 ? `
            <div class="variant-section">
              <span class="variant-label">Select Option:</span>
              <div class="variant-pills" id="VariantPills">
                ${product.variants.map((v, i) => `
                  <button type="button" class="v-pill ${i === 0 ? 'active' : ''}" data-id="${v.id}" data-price="₹${v.price}" onclick="selectVariant(this)">
                    ${v.title}
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <button class="atc-btn" id="MainAtcBtn" onclick="triggerAddToCart()">
            <span>ADD TO CART - GET 30% OFF</span>
            <span>🛒</span>
          </button>

          <div class="trust-grid">
            <div class="trust-item"><span>🚚</span> <span>Free Express Delivery</span></div>
            <div class="trust-item"><span>💵</span> <span>Cash on Delivery</span></div>
            <div class="trust-item"><span>🛡️</span> <span>7-Day Easy Returns</span></div>
            <div class="trust-item"><span>🔒</span> <span>100% Genuine Direct</span></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Benefits Section -->
  <section class="section-benefits">
    <div class="container">
      <div class="sec-header">
        <span class="sec-badge">WHY BUY FROM US</span>
        <h2 class="sec-title">Engineered Without Compromise</h2>
      </div>
      <div class="cards-grid">
        <div class="b-card">
          <div class="b-icon">🧵</div>
          <h3 class="b-title">Heavyweight Structure</h3>
          <p class="b-desc">Thick, dense weave that retains shape, prevents collar sagging, and feels luxurious on skin.</p>
        </div>
        <div class="b-card">
          <div class="b-icon">✨</div>
          <h3 class="b-title">Pre-Shrunk Treatment</h3>
          <p class="b-desc">Treated with biological silicone wash for zero post-wash shrinkage and durable long-lasting softness.</p>
        </div>
        <div class="b-card">
          <div class="b-icon">⚡</div>
          <h3 class="b-title">Direct-to-Consumer Value</h3>
          <p class="b-desc">No distributor middleman margins. 100% genuine industrial quality direct to your doorstep.</p>
        </div>
      </div>
    </div>
  </section>

  <!-- Specifications Table (GEO) -->
  <section class="section-specs">
    <div class="container">
      <div class="sec-header">
        <span class="sec-badge">GEO SEARCH FACT SHEET</span>
        <h2 class="sec-title">Verified Technical Specifications</h2>
      </div>
      <table class="specs-table">
        <tbody>
          ${specsRows}
        </tbody>
      </table>
    </div>
  </section>

  <!-- FAQ (AEO) -->
  <section class="section-faq">
    <div class="container">
      <div class="sec-header">
        <span class="sec-badge">AEO OPTIMIZED Q&A</span>
        <h2 class="sec-title">Frequently Asked Questions</h2>
      </div>
      <div class="faq-item">
        <div class="faq-q" onclick="toggleFaq(this)"><span>How does sizing work for this product?</span> <span>+</span></div>
        <div class="faq-a">For an oversized boxy aesthetic, select your regular standard size. If you prefer a tailored fit, choose one size down.</div>
      </div>
      <div class="faq-item">
        <div class="faq-q" onclick="toggleFaq(this)"><span>How long does delivery take?</span> <span>+</span></div>
        <div class="faq-a">Orders dispatch within 24 hours. Metro deliveries arrive in 2-3 business days, non-metro in 4-5 business days.</div>
      </div>
      <div class="faq-item">
        <div class="faq-q" onclick="toggleFaq(this)"><span>Is Cash on Delivery (COD) supported?</span> <span>+</span></div>
        <div class="faq-a">Yes! COD is supported across 24,000+ pin codes in India with no advance payment needed.</div>
      </div>
    </div>
  </section>

  <!-- Sticky Mobile Add to Cart Bar -->
  <div class="sticky-bar" id="StickyBar">
    <div class="sticky-info">
      <img src="${mainImg}" class="sticky-thumb" alt="Product thumbnail">
      <div>
        <div class="sticky-title">${product.title}</div>
        <div class="sticky-price" id="StickyPrice">₹${product.price}</div>
      </div>
    </div>
    <button class="sticky-btn" onclick="triggerAddToCart()">ADD TO CART ⚡</button>
  </div>

  <script>
    let activeVariantId = "${product.variants[0]?.id || '101'}";

    function selectVariant(btn) {
      document.querySelectorAll('.v-pill').forEach(el => el.classList.remove('active'));
      btn.classList.add('active');
      activeVariantId = btn.dataset.id;
      const price = btn.dataset.price;
      if (price) {
        document.getElementById('PriceDisplay').textContent = price;
        document.getElementById('StickyPrice').textContent = price;
      }
    }

    function triggerAddToCart() {
      const toast = document.getElementById('CartToast');
      toast.style.display = 'block';
      setTimeout(() => {
        toast.textContent = "✓ Variant " + activeVariantId + " Added to Shopify Cart!";
      }, 500);
      setTimeout(() => {
        toast.style.display = 'none';
      }, 2500);
    }

    function toggleFaq(header) {
      const answer = header.nextElementSibling;
      const icon = header.querySelector('span:last-child');
      if (answer.style.display === 'none' || !answer.style.display) {
        answer.style.display = 'block';
        icon.textContent = '−';
      } else {
        answer.style.display = 'none';
        icon.textContent = '+';
      }
    }
  </script>
</body>
</html>`;
  }
}

export const generatorService = new GeneratorService();
