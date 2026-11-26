export interface Request {
  body?: any;
  params?: any;
  query?: any;
}
export interface Response {
  status(code: number): Response;
  json(data: any): void;
  setHeader(name: string, val: string | number): void;
  send(data: any): void;
}
import { db } from '../database/db.ts';
import { bannerService } from '../services/banner.service.ts';
import { competitorService } from '../services/competitor.service.ts';
import { generatorService } from '../services/generator.service.ts';
import { memoryService } from '../services/memory.service.ts';
import { scraperService } from '../services/scraper.service.ts';
import { shopifyService } from '../services/shopify.service.ts';
import type { AnalysisRun, BrandStyle, DesignDirection, Product } from '../types/index.ts';

export class ApiController {
  // 1. Analyze product URL & extract brand styles
  static async analyzeUrl(req: Request, res: Response): Promise<void> {
    try {
      const { url } = req.body;
      if (!url) {
        res.status(400).json({ error: 'Product URL is required.' });
        return;
      }
      const data = await scraperService.analyzeProductUrl(url);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to analyze product URL.' });
    }
  }

  // 2. Sample Presets for 1-Click Evaluation
  static getPresets(req: Request, res: Response): void {
    res.json(scraperService.getPresetsList());
  }

  // 3. Competitor Research & Learnings
  static async getCompetitors(req: Request, res: Response): Promise<void> {
    try {
      const { category, keywords } = req.body;
      const data = await competitorService.findCompetitors(category || 'Apparel', keywords || []);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch competitors.' });
    }
  }

  // 4. Generate 3 to 4 Landing Page Designs
  static async generateDesigns(req: Request, res: Response): Promise<void> {
    try {
      const { product, brand, learnings, category, url } = req.body;
      if (!product || !brand) {
        res.status(400).json({ error: 'Product details and brand configuration are required.' });
        return;
      }

      const activeCategory = category || product.category || 'Apparel';
      const designs = await generatorService.generateAllDesigns(product, brand, learnings || [], activeCategory);

      const runId = `run-${Date.now()}`;
      const run: AnalysisRun = {
        id: runId,
        productUrl: url || product.url,
        product,
        brand,
        category: activeCategory,
        competitors: [],
        learnings: learnings || [],
        designs,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      db.saveRun(run);

      res.json({
        runId,
        designs,
        categoryMemory: db.getCategoryMemory(activeCategory)
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to generate designs.' });
    }
  }

  // 5. Regenerate Single Direction
  static async regenerateDirection(req: Request, res: Response): Promise<void> {
    try {
      const { runId, direction, product, brand, category } = req.body;
      const activeCategory = category || product?.category || 'Apparel';

      const design = await generatorService.generateDirection(
        product,
        brand,
        [],
        activeCategory,
        direction as DesignDirection
      );

      // Update in DB if runId exists
      if (runId) {
        const run = db.getRun(runId);
        if (run) {
          const idx = run.designs.findIndex(d => d.direction === direction);
          if (idx !== -1) run.designs[idx] = design;
          else run.designs.push(design);
          db.saveRun(run);
        }
      }

      res.json(design);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to regenerate direction.' });
    }
  }

  // 6. Record Feedback (Approve / Reject signals for Memory)
  static recordFeedback(req: Request, res: Response): void {
    try {
      const { runId, designId, direction, status, reason, category } = req.body;
      db.recordFeedback({
        id: `fb-${Date.now()}`,
        runId,
        designId,
        direction,
        status,
        reason,
        category: category || 'General',
        timestamp: new Date().toISOString()
      });
      res.json({ success: true, message: `Feedback signal recorded: ${status}` });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to record feedback.' });
    }
  }

  // 7. Publish to Shopify Theme
  static async publishToShopify(req: Request, res: Response): Promise<void> {
    try {
      const result = await shopifyService.publishToShopify(req.body);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to publish to Shopify.' });
    }
  }

  // 8. Download Sections as ZIP
  static async exportZip(req: Request, res: Response): Promise<void> {
    try {
      const { runId, direction } = req.params;
      const zipBuffer = await shopifyService.generateZipArchive(runId, direction);

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="wishluck-shopify-${direction || 'sections'}.zip"`);
      res.setHeader('Content-Length', zipBuffer.length);
      res.send(zipBuffer);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to export ZIP.' });
    }
  }

  // 9. Past Runs History & Learnings
  static getHistory(req: Request, res: Response): void {
    res.json({
      runs: db.getAllRuns(),
      categories: db.getAllCategories(),
      feedback: db.getFeedbackHistory()
    });
  }

  // 10. Generate Brand SVG Banner (Bonus)
  static generateBanner(req: Request, res: Response): void {
    try {
      const { product, brand, type, headline } = req.body;
      const svg = bannerService.generateBanner(product, brand, type || 'landscape', headline);
      res.setHeader('Content-Type', 'image/svg+xml');
      res.send(svg);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to generate banner.' });
    }
  }

  // 11. Generate A/B Split Test Code (Bonus)
  static generateAbTest(req: Request, res: Response): void {
    try {
      const { testName } = req.body;
      const name = testName || 'wishluck_ab_exp';
      const liquidSnippet = `{% comment %} Wishluck A/B Test Routing {% endcomment %}\n{% section 'wishluck-ab-test' %}`;
      res.json({
        testId: name,
        liquidSnippet,
        explanation: 'Injects cookie-based 50/50 split routing between Direction A and Direction B with automated impression and ATC conversion tracking.'
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create A/B test.' });
    }
  }
}
