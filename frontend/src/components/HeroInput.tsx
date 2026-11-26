import React, { useState } from 'react';
import { Search, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

interface HeroInputProps {
  onAnalyze: (url: string) => void;
  isLoading: boolean;
  presets: any[];
}

export const HeroInput: React.FC<HeroInputProps> = ({ onAnalyze, isLoading, presets }) => {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onAnalyze(url.trim());
    }
  };

  const handleSelectPreset = (key: string) => {
    setUrl(key);
    onAnalyze(key);
  };

  return (
    <div className="relative py-8 sm:py-12 border-b border-slate-800/80 bg-gradient-to-b from-slate-900/40 via-slate-950 to-slate-950">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Competitor Intelligence • 4 Design Directions • Shopify OS 2.0</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
          Turn Any Product Link Into <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
            3-4 High-Converting Shopify Landing Pages
          </span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto mb-8">
          Studies your brand styling, crawls top Indian D2C competitors, learns what converts, enforces layout memory variety, and builds Dawn-compatible Liquid sections with AEO/GEO schemas.
        </p>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto mb-6">
          <div className="flex items-center bg-slate-900/90 border-2 border-slate-700/80 focus-within:border-indigo-500 rounded-2xl p-1.5 shadow-2xl shadow-indigo-950/40 transition-all">
            <div className="pl-3 text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Paste any Shopify product URL (e.g. https://brand.com/products/item)..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isLoading}
              className="w-full bg-transparent px-3 py-2 text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isLoading || !url.trim()}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-sm shadow-md shadow-indigo-600/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all shrink-0"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <span>Generate</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Quick Test Presets (Assignment Requirement: Test 5 Products Across Categories) */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Or test 1-click presets from 5 D2C categories:
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {[
              { key: 'tshirt', label: '👕 Snitch Heavyweight Tee (Apparel)', cat: 'Apparel' },
              { key: 'earbuds', label: '🎧 boAt ANC Earbuds (Electronics)', cat: 'Electronics' },
              { key: 'serum', label: '✨ Minimalist Vitamin C (Skincare)', cat: 'Skincare' },
              { key: 'shoes', label: '👟 Neeman\'s Merino Wool (Footwear)', cat: 'Footwear' },
              { key: 'pillow', label: '🛏️ Wakefit Ortho Pillow (Home)', cat: 'Home' }
            ].map(item => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleSelectPreset(item.key)}
                disabled={isLoading}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-300 hover:text-white transition-all flex items-center gap-1.5"
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
