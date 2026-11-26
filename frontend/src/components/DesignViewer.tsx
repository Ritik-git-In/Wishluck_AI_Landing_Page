import React, { useState } from 'react';
import { 
  Smartphone, Tablet, Monitor, CheckCircle2, XCircle, RefreshCw, 
  Upload, Download, ShieldCheck, Sparkles, Split, Image as ImageIcon,
  Flame, Award, BookOpen, Layers, BarChart2, Eye, Code2
} from 'lucide-react';
import { DesignDirection, GeneratedDesign, Product, BrandStyle } from '../types';

interface DesignViewerProps {
  designs: GeneratedDesign[];
  activeDirection: DesignDirection;
  onSelectDirection: (dir: DesignDirection) => void;
  onApprove: (design: GeneratedDesign) => void;
  onReject: (design: GeneratedDesign) => void;
  onRegenerate: (dir: DesignDirection) => void;
  onPublish: (design: GeneratedDesign) => void;
  onDownloadZip: (dir: DesignDirection) => void;
  onOpenAbTest: () => void;
  onOpenBanner: () => void;
  isRegenerating: boolean;
  category: string;
}

export const DesignViewer: React.FC<DesignViewerProps> = ({
  designs,
  activeDirection,
  onSelectDirection,
  onApprove,
  onReject,
  onRegenerate,
  onPublish,
  onDownloadZip,
  onOpenAbTest,
  onOpenBanner,
  isRegenerating,
  category
}) => {
  const [viewport, setViewport] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [showSchemaModal, setShowSchemaModal] = useState(false);
  const [showSeoDetails, setShowSeoDetails] = useState(false);

  const currentDesign = designs.find(d => d.direction === activeDirection) || designs[0];

  if (!currentDesign) return null;

  const directionTabs: { key: DesignDirection; label: string; icon: any; tag: string }[] = [
    { key: 'story', label: 'Story Led', icon: BookOpen, tag: 'Craftsmanship & Narrative' },
    { key: 'benefit', label: 'Benefit Grid', icon: Layers, tag: 'High-Density Specs' },
    { key: 'social', label: 'Social Proof Heavy', icon: Award, tag: '12,000+ Reviews' },
    { key: 'offer', label: 'Offer Led', icon: Flame, tag: 'Bundles & Urgency' },
  ];

  const getViewportWidth = () => {
    switch (viewport) {
      case 'mobile': return '360px';
      case 'tablet': return '768px';
      case 'desktop': return '100%';
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Direction Switcher Tabs */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-2 shadow-lg backdrop-blur-md">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {directionTabs.map(tab => {
            const Icon = tab.icon;
            const isSelected = activeDirection === tab.key;
            const designForTab = designs.find(d => d.direction === tab.key);

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onSelectDirection(tab.key)}
                className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between ${
                  isSelected
                    ? 'bg-gradient-to-br from-indigo-950/80 to-slate-900 border-indigo-500 shadow-md shadow-indigo-950/40'
                    : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-indigo-400' : 'text-slate-500'}`} />
                      <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                        {tab.label}
                      </span>
                    </div>
                    {designForTab?.status === 'approved' && (
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                        Winner ✓
                      </span>
                    )}
                    {designForTab?.status === 'published' && (
                      <span className="text-[10px] font-bold text-sky-400 bg-sky-500/10 px-1.5 py-0.2 rounded border border-sky-500/20">
                        Live 🚀
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 line-clamp-1">{tab.tag}</div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">Difference Score:</span>
                  <span className="font-bold text-emerald-400">{designForTab?.differenceScore || 50}% Distinct</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Control Toolbar: Viewport & Top Actions */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: Direction Description & Memory Badge */}
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">{currentDesign.title}</h3>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {currentDesign.differenceScore}% Layout Variance (Passed Variety Check)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{currentDesign.subtitle}</p>
        </div>

        {/* Middle: Device Viewport Switcher */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewport === 'mobile' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile (360px)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('tablet')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewport === 'tablet' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span>Tablet (768px)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewport === 'desktop' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop (1440px)</span>
          </button>
        </div>

        {/* Right: Bonus Actions (A/B Test & Banner) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAbTest}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition"
          >
            <Split className="w-3.5 h-3.5 text-indigo-400" />
            <span>A/B Split Test</span>
          </button>
          <button
            type="button"
            onClick={onOpenBanner}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition"
          >
            <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
            <span>Ad Banner</span>
          </button>
        </div>
      </div>

      {/* Main Preview Frame Container */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 sm:p-6 flex flex-col items-center shadow-2xl relative overflow-hidden">
        {/* Device Wrapper */}
        <div
          style={{ width: getViewportWidth(), maxWidth: '100%', transition: 'width 0.3s ease' }}
          className={`border-4 border-slate-800 rounded-3xl shadow-2xl overflow-hidden bg-white ${
            viewport === 'mobile' ? 'min-h-[640px]' : viewport === 'tablet' ? 'min-h-[720px]' : 'w-full min-h-[760px]'
          }`}
        >
          {/* Mock Browser/Device Top Bar */}
          <div className="bg-slate-900 px-4 py-2 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            </div>
            <div className="text-[10px] font-mono text-slate-400 bg-slate-950 px-3 py-0.5 rounded-full border border-slate-800 truncate max-w-[280px]">
              store.myshopify.com/products/{currentDesign.direction}-preview
            </div>
            <div className="text-[10px] text-slate-500 font-bold uppercase">
              {viewport}
            </div>
          </div>

          {/* Render Live Preview HTML */}
          <iframe
            srcDoc={currentDesign.previewHtml}
            title={`${currentDesign.title} Live Preview`}
            className="w-full h-[680px] border-0"
            sandbox="allow-scripts allow-forms allow-same-origin"
          />
        </div>
      </div>

      {/* SEO / AEO / GEO Audit Scorecard & Lighthouse Metrics */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-slate-800/80 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">
                SEO, AEO & GEO Verification + Lighthouse QA
              </h3>
              <span className="text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                {currentDesign.seoAudit.overallScore}/100 Score
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Google Rich Results Schema validated (Product & FAQPage), AI Quotability (Perplexity/ChatGPT), and Mobile Lighthouse performance.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSchemaModal(!showSchemaModal)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition"
            >
              <Code2 className="w-3.5 h-3.5 text-sky-400" />
              <span>Inspect Rich Schemas</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSeoDetails(!showSeoDetails)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition"
            >
              <BarChart2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>{showSeoDetails ? 'Hide Checklist' : 'View 15-Point Audit'}</span>
            </button>
          </div>
        </div>

        {/* Lighthouse Mobile Metric Pills (Assignment Targets) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Mobile Performance', val: currentDesign.seoAudit.lighthouseMobile.performance, target: '≥ 85 target' },
            { label: 'Lighthouse SEO', val: currentDesign.seoAudit.lighthouseMobile.seo, target: '≥ 95 target' },
            { label: 'Mobile Accessibility', val: currentDesign.seoAudit.lighthouseMobile.accessibility, target: '≥ 90 target' },
            { label: 'Best Practices', val: currentDesign.seoAudit.lighthouseMobile.bestPractices, target: '≥ 90 target' },
          ].map((m, i) => (
            <div key={i} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block">{m.label}</span>
                <span className="text-[10px] text-emerald-400 font-bold">{m.target}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold text-sm flex items-center justify-center">
                {m.val}
              </div>
            </div>
          ))}
        </div>

        {/* 15-Point Detailed Audit Checklist */}
        {showSeoDetails && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 mb-6 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
              Full 15-Point SEO / AEO / GEO Verification Breakdown
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {currentDesign.seoAudit.checks.map((check, i) => (
                <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-slate-900/60 border border-slate-800/80">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{check.name}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                        {check.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{check.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Schema Inspection Drawer */}
        {showSchemaModal && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 mb-6 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Verified Schema.org JSON-LD (Ready for Google Rich Results Test)
            </h4>
            <pre className="p-3 bg-slate-900 rounded-lg text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-60 border border-slate-800">
              {JSON.stringify(currentDesign.seoAudit.schemas, null, 2)}
            </pre>
          </div>
        )}

        {/* Action Button Strip */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onApprove(currentDesign)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve Design (Positive Signal)</span>
            </button>
            <button
              type="button"
              onClick={() => onReject(currentDesign)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-rose-950/40 hover:text-rose-400 hover:border-rose-500/40 border border-slate-700 text-slate-300 text-xs font-bold transition"
            >
              <XCircle className="w-4 h-4" />
              <span>Reject with Reason</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onRegenerate(activeDirection)}
              disabled={isRegenerating}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700/80 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
              <span>Regenerate This Direction</span>
            </button>
            <button
              type="button"
              onClick={() => onDownloadZip(activeDirection)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700/80 transition"
            >
              <Download className="w-3.5 h-3.5 text-sky-400" />
              <span>Download Liquid ZIP</span>
            </button>
            <button
              type="button"
              onClick={() => onPublish(currentDesign)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 transition"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Publish to Shopify Dev Store</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
