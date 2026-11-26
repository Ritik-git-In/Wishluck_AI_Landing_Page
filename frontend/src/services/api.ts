import { AnalysisRun, BrandStyle, CategoryMemory, DesignDirection, GeneratedDesign, Learning, Product } from '../types';

const API_BASE = '/api';

export const api = {
  async getPresets(): Promise<any[]> {
    try {
      const res = await fetch(`${API_BASE}/presets`);
      if (res.ok) return await res.json();
    } catch {}
    // Fallback presets if offline
    return [
      { key: 'tshirt', title: '280 GSM Heavyweight Oversized Cotton Tee', category: 'Apparel', price: 999 },
      { key: 'earbuds', title: 'AeroTune 42dB Hybrid ANC Wireless Earbuds', category: 'Electronics', price: 1999 },
      { key: 'serum', title: '10% Vitamin C Radiance Face Serum', category: 'Beauty & Skincare', price: 699 },
      { key: 'shoes', title: 'CloudStep All-Day Merino Wool Casual Sneakers', category: 'Footwear', price: 2499 },
      { key: 'pillow', title: 'ContourPro Orthopedic Cervical Memory Foam Pillow', category: 'Home & Furniture', price: 1499 }
    ];
  },

  async analyzeUrl(url: string): Promise<{ product: Product; brand: BrandStyle }> {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    if (!res.ok) throw new Error('Failed to analyze product URL');
    return await res.json();
  },

  async getCompetitors(category: string, keywords: string[] = []): Promise<{ competitors: any[]; learnings: Learning[] }> {
    const res = await fetch(`${API_BASE}/competitors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, keywords })
    });
    if (!res.ok) throw new Error('Failed to fetch competitors');
    return await res.json();
  },

  async generateDesigns(payload: {
    product: Product;
    brand: BrandStyle;
    learnings: Learning[];
    category: string;
    url?: string;
  }): Promise<{ runId: string; designs: GeneratedDesign[]; categoryMemory: CategoryMemory }> {
    const res = await fetch(`${API_BASE}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to generate landing page designs');
    return await res.json();
  },

  async regenerateDirection(payload: {
    runId: string;
    direction: DesignDirection;
    product: Product;
    brand: BrandStyle;
    category: string;
  }): Promise<GeneratedDesign> {
    const res = await fetch(`${API_BASE}/regenerate-direction`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to regenerate design');
    return await res.json();
  },

  async sendFeedback(payload: {
    runId: string;
    designId: string;
    direction: string;
    status: 'approved' | 'rejected';
    reason?: string;
    category: string;
  }): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  },

  async publishToShopify(payload: {
    storeDomain: string;
    accessToken: string;
    themeId?: string;
    runId: string;
    designId: string;
  }): Promise<{ success: boolean; message: string; previewUrl?: string }> {
    const res = await fetch(`${API_BASE}/publish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await res.json();
  },

  getZipExportUrl(runId: string, direction: string): string {
    return `${API_BASE}/export-zip/${runId}/${direction}`;
  },

  async getHistory(): Promise<{ runs: AnalysisRun[]; categories: CategoryMemory[]; feedback: any[] }> {
    const res = await fetch(`${API_BASE}/history`);
    if (!res.ok) throw new Error('Failed to fetch history');
    return await res.json();
  },

  async generateBanner(payload: {
    product: Product;
    brand: BrandStyle;
    type: 'landscape' | 'square' | 'story';
    headline?: string;
  }): Promise<string> {
    const res = await fetch(`${API_BASE}/banner`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await res.text();
  },

  async createAbTest(testName: string): Promise<any> {
    const res = await fetch(`${API_BASE}/ab-test`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ testName })
    });
    return await res.json();
  }
};
