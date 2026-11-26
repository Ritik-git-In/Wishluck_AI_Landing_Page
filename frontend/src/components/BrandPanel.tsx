import React from 'react';
import { Palette, Type, Sliders, CheckCircle2, RotateCcw } from 'lucide-react';
import { BrandStyle, Product } from '../types';

interface BrandPanelProps {
  product: Product;
  brand: BrandStyle;
  onChangeBrand: (updated: BrandStyle) => void;
  onResetBrand?: () => void;
}

export const BrandPanel: React.FC<BrandPanelProps> = ({
  product,
  brand,
  onChangeBrand,
  onResetBrand
}) => {
  const shopifyFonts = [
    'Plus Jakarta Sans',
    'Space Grotesk',
    'Inter',
    'Playfair Display',
    'Montserrat',
    'Assistant',
    'Oswald',
    'Merriweather'
  ];

  const handleColorChange = (key: keyof BrandStyle, val: string) => {
    onChangeBrand({ ...brand, [key]: val });
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-slate-800/80 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white tracking-tight">
              Brand Style & Palette Analysis
            </h2>
            <span className="text-[11px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">
              Editable Before Generation
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Colors, computed fonts mapped to Shopify font library, and tone extracted from site CSS & metadata.
          </p>
        </div>

        {onResetBrand && (
          <button
            type="button"
            onClick={onResetBrand}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 transition"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Defaults</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Column 1: Color Palette */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Palette className="w-4 h-4 text-indigo-400" />
            <span>Hex Color Palette</span>
          </div>

          <div className="space-y-3">
            {[
              { key: 'primaryColor', label: 'Primary Brand Color', desc: 'Accents & badges' },
              { key: 'buttonColor', label: 'Add to Cart Button', desc: 'High-contrast conversion' },
              { key: 'backgroundColor', label: 'Background Color', desc: 'Main section container' },
              { key: 'textColor', label: 'Text & Headings Color', desc: 'Primary typography' },
            ].map(item => {
              const val = (brand as any)[item.key] || '#000000';
              return (
                <div key={item.key} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={val}
                      onChange={(e) => handleColorChange(item.key as keyof BrandStyle, e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0 p-0"
                    />
                    <div>
                      <div className="text-xs font-semibold text-white">{item.label}</div>
                      <div className="text-[11px] text-slate-500">{item.desc}</div>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => handleColorChange(item.key as keyof BrandStyle, e.target.value)}
                    className="w-20 bg-slate-900 border border-slate-700/80 rounded-md px-2 py-1 text-xs font-mono text-slate-300 uppercase text-center"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 2: Typography (Shopify Font Library Mapped) */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Type className="w-4 h-4 text-sky-400" />
            <span>Shopify Font Library Mapping</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Heading Font (Mapped from Computed Styles)
              </label>
              <select
                value={brand.headingFont}
                onChange={(e) => onChangeBrand({ ...brand, headingFont: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                {shopifyFonts.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Body Font (Mapped to Free OS 2.0 Web Fonts)
              </label>
              <select
                value={brand.bodyFont}
                onChange={(e) => onChangeBrand({ ...brand, bodyFont: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                {shopifyFonts.map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>

            <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80 text-[11px] text-slate-400">
              <span className="text-emerald-400 font-semibold">✓ Zero CLS Layout Guarantee:</span> Fonts are matched to native Shopify Dawn theme font presets to prevent layout shift and maximize mobile speed.
            </div>
          </div>
        </div>

        {/* Column 3: Brand Tone & Geometry */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>Brand Tone & Geometry</span>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Tone of Voice
              </label>
              <select
                value={brand.toneOfVoice}
                onChange={(e) => onChangeBrand({ ...brand, toneOfVoice: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 capitalize"
              >
                {['bold', 'premium', 'minimal', 'fun', 'technical', 'organic'].map(tone => (
                  <option key={tone} value={tone}>{tone} Voice</option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  Corner Radius: {brand.cornerRadius}px
                </label>
                <span className="text-[11px] text-slate-500">
                  {brand.cornerRadius <= 4 ? 'Sharp' : brand.cornerRadius <= 14 ? 'Rounded' : 'Pill'}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="2"
                value={brand.cornerRadius}
                onChange={(e) => onChangeBrand({ ...brand, cornerRadius: parseInt(e.target.value, 10) })}
                className="w-full accent-indigo-500 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Button Geometry
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['rounded', 'pill', 'sharp'] as const).map(style => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => onChangeBrand({ ...brand, buttonStyle: style })}
                    className={`py-1.5 text-xs font-semibold rounded-lg capitalize border transition ${
                      brand.buttonStyle === style
                        ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
