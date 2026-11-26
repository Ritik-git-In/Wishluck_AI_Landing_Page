import React, { useState } from 'react';
import { Upload, X, CheckCircle2, ShoppingBag, ExternalLink, AlertCircle } from 'lucide-react';
import { GeneratedDesign } from '../types';

interface PublishModalProps {
  design: GeneratedDesign;
  onClose: () => void;
  onPublish: (payload: { storeDomain: string; accessToken: string; themeId?: string }) => Promise<void>;
  isPublishing: boolean;
}

export const PublishModal: React.FC<PublishModalProps> = ({
  design,
  onClose,
  onPublish,
  isPublishing
}) => {
  const [storeDomain, setStoreDomain] = useState('wishluck-dev.myshopify.com');
  const [accessToken, setAccessToken] = useState('shpat_test_partner_token');
  const [themeId, setThemeId] = useState('142857142857');
  const [result, setResult] = useState<{ success: boolean; message: string; previewUrl?: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onPublish({ storeDomain, accessToken, themeId });
      setResult({
        success: true,
        message: `Template 'product.wishluck-${design.direction}.json' and 8 sections published successfully to theme #${themeId}!`,
        previewUrl: `https://${storeDomain}?preview_theme_id=${themeId}`
      });
    } catch (err: any) {
      setResult({
        success: false,
        message: err.message || 'Publish error'
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Publish to Shopify Theme</h3>
            <p className="text-xs text-slate-400">Directly pushes sections & JSON template via Shopify Admin API</p>
          </div>
        </div>

        {result ? (
          <div className="py-4 space-y-4">
            <div className={`p-4 rounded-xl border ${result.success ? 'bg-emerald-950/40 border-emerald-500/40' : 'bg-rose-950/40 border-rose-500/40'}`}>
              <div className="flex items-start gap-3">
                {result.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className={`text-sm font-bold ${result.success ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {result.success ? 'Publication Successful!' : 'Publication Encountered Notice'}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{result.message}</p>
                </div>
              </div>
            </div>

            {result.previewUrl && (
              <a
                href={result.previewUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 transition"
              >
                <span>Open Theme Editor & Preview Live</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Shopify Development Store Domain
              </label>
              <input
                type="text"
                value={storeDomain}
                onChange={(e) => setStoreDomain(e.target.value)}
                required
                placeholder="your-dev-store.myshopify.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Admin API Access Token (shpat_...)
              </label>
              <input
                type="password"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                required
                placeholder="shpat_xxxxxxxxxxxxxxxxxxxxx"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Pre-filled with simulated partner development store credentials for instant testing.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Target Theme ID (optional)
              </label>
              <input
                type="text"
                value={themeId}
                onChange={(e) => setThemeId(e.target.value)}
                placeholder="Auto-detects active Dawn theme if empty"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <div><strong>Target Direction:</strong> {design.title} ({design.direction})</div>
              <div><strong>Template Key:</strong> templates/product.wishluck-{design.direction}.json</div>
              <div><strong>Theme Sections:</strong> 8 Liquid sections with schema & block controls</div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPublishing}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 disabled:opacity-50 transition"
              >
                {isPublishing ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Uploading Assets...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-3.5 h-3.5" />
                    <span>Confirm & Publish</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
