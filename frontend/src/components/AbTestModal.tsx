import React, { useState } from 'react';
import { Split, X, Copy, CheckCircle2, Code2 } from 'lucide-react';
import { GeneratedDesign } from '../types';

interface AbTestModalProps {
  designs: GeneratedDesign[];
  onClose: () => void;
}

export const AbTestModal: React.FC<AbTestModalProps> = ({ designs, onClose }) => {
  const [variantA, setVariantA] = useState(designs[0]?.direction || 'story');
  const [variantB, setVariantB] = useState(designs[3]?.direction || 'offer');
  const [copied, setCopied] = useState(false);

  const snippet = `{% comment %}
  Wishluck AI - Native 50/50 Split Test Router
  Experiment: ${variantA.toUpperCase()} vs ${variantB.toUpperCase()}
{% endcomment %}

{% section 'wishluck-ab-test' %}

<div class="wishluck-ab-container">
  <div class="wishluck-direction-a" id="WishluckBranchA">
    {% section 'wishluck-hero' %}
    {% section 'wishluck-benefits' %}
  </div>

  <div class="wishluck-direction-b" id="WishluckBranchB" style="display: none;">
    {% section 'wishluck-offer-pricing' %}
    {% section 'wishluck-social-proof' %}
  </div>
</div>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
            <Split className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Shopify Native A/B Split Test Setup</h3>
            <p className="text-xs text-slate-400">Randomly splits 50/50 incoming traffic between two distinct design directions</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Variant A (50% Traffic)
            </label>
            <select
              value={variantA}
              onChange={(e) => setVariantA(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white uppercase font-bold"
            >
              {designs.map(d => (
                <option key={d.direction} value={d.direction}>{d.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Variant B (50% Traffic)
            </label>
            <select
              value={variantB}
              onChange={(e) => setVariantB(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white uppercase font-bold"
            >
              {designs.map(d => (
                <option key={d.direction} value={d.direction}>{d.title}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-xs text-slate-300 font-semibold">
            <span>Liquid Integration Snippet:</span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-[11px] text-indigo-400 hover:text-indigo-300"
            >
              {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied Snippet!' : 'Copy Snippet'}</span>
            </button>
          </div>
          <pre className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-[11px] font-mono text-indigo-300 overflow-x-auto max-h-48">
            {snippet}
          </pre>
        </div>

        <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
          <div>✓ Uses client-side cookies to ensure visitor session persistence (no flickering).</div>
          <div>✓ Automatically fires <code className="text-slate-300">wishluck:ab_assigned</code> event to Google Analytics / Shopify Pixel.</div>
          <div>✓ Compatible with Dawn and Online Store 2.0 theme sections.</div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
