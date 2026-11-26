import React, { useState } from 'react';
import { Image as ImageIcon, X, Download, Sparkles } from 'lucide-react';
import { BrandStyle, Product } from '../types';
import { api } from '../services/api';

interface BannerModalProps {
  product: Product;
  brand: BrandStyle;
  onClose: () => void;
}

export const BannerModal: React.FC<BannerModalProps> = ({ product, brand, onClose }) => {
  const [type, setType] = useState<'landscape' | 'square' | 'story'>('landscape');
  const [headline, setHeadline] = useState(product.title);
  const [svgContent, setSvgContent] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);

  React.useEffect(() => {
    generateBanner();
  }, [type]);

  const generateBanner = async () => {
    setIsGenerating(true);
    try {
      const svg = await api.generateBanner({ product, brand, type, headline });
      setSvgContent(svg);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!svgContent) return;
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wishluck-banner-${type}-${product.handle}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center">
            <ImageIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Brand Social Banner Generator</h3>
            <p className="text-xs text-slate-400">Auto-generated high-converting ad banners styled in your exact brand palette & typography</p>
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <button
            type="button"
            onClick={() => setType('landscape')}
            className={`p-3 rounded-xl border text-left transition ${
              type === 'landscape' ? 'bg-indigo-600/30 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
            }`}
          >
            <div className="text-xs font-bold">Landscape (1200x630)</div>
            <div className="text-[10px] text-slate-400">Meta / Facebook Ads & OpenGraph</div>
          </button>
          <button
            type="button"
            onClick={() => setType('square')}
            className={`p-3 rounded-xl border text-left transition ${
              type === 'square' ? 'bg-indigo-600/30 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
            }`}
          >
            <div className="text-xs font-bold">Square (1080x1080)</div>
            <div className="text-[10px] text-slate-400">Instagram Feed & WhatsApp Catalog</div>
          </button>
          <button
            type="button"
            onClick={() => setType('story')}
            className={`p-3 rounded-xl border text-left transition ${
              type === 'story' ? 'bg-indigo-600/30 border-indigo-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
            }`}
          >
            <div className="text-xs font-bold">Story Portrait (1080x1920)</div>
            <div className="text-[10px] text-slate-400">Instagram Stories & Reels</div>
          </button>
        </div>

        {/* Live SVG Preview */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex items-center justify-center min-h-[300px] mb-4 overflow-hidden">
          {isGenerating ? (
            <div className="flex flex-col items-center gap-2 text-slate-400 text-xs">
              <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span>Rendering brand SVG...</span>
            </div>
          ) : svgContent ? (
            <div
              dangerouslySetInnerHTML={{ __html: svgContent }}
              className="max-h-[360px] w-full flex items-center justify-center [&>svg]:max-h-[360px] [&>svg]:w-auto [&>svg]:rounded-lg"
            />
          ) : (
            <div className="text-xs text-slate-500">Preview not available</div>
          )}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <div className="text-xs text-slate-400">
            Rendered in vector SVG (lossless scaling for high-res advertising)
          </div>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!svgContent}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20 disabled:opacity-50 transition"
          >
            <Download className="w-4 h-4" />
            <span>Download Vector SVG Banner</span>
          </button>
        </div>
      </div>
    </div>
  );
};
