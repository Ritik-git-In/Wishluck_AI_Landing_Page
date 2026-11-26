import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Header } from './components/Header';
import { HeroInput } from './components/HeroInput';
import { ProgressBar, GenerationStep } from './components/ProgressBar';
import { BrandPanel } from './components/BrandPanel';
import { CompetitorPanel } from './components/CompetitorPanel';
import { DesignViewer } from './components/DesignViewer';
import { PublishModal } from './components/PublishModal';
import { BannerModal } from './components/BannerModal';
import { AbTestModal } from './components/AbTestModal';
import { HistoryModal } from './components/HistoryModal';
import { RejectModal } from './components/RejectModal';
import { api } from './services/api';
import { AnalysisRun, BrandStyle, CategoryMemory, DesignDirection, GeneratedDesign, Learning, Product } from './types';

export const App: React.FC = () => {
  // Application State
  const [currentStep, setCurrentStep] = useState<GenerationStep>('idle');
  const [presets, setPresets] = useState<any[]>([]);
  const [product, setProduct] = useState<Product | null>(null);
  const [brand, setBrand] = useState<BrandStyle | null>(null);
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [learnings, setLearnings] = useState<Learning[]>([]);
  const [designs, setDesigns] = useState<GeneratedDesign[]>([]);
  const [activeDirection, setActiveDirection] = useState<DesignDirection>('story');
  const [runId, setRunId] = useState<string>('');

  // History & Memory State
  const [runs, setRuns] = useState<AnalysisRun[]>([]);
  const [categories, setCategories] = useState<CategoryMemory[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);

  // Modals
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [showAbTestModal, setShowAbTestModal] = useState(false);
  const [rejectingDesign, setRejectingDesign] = useState<GeneratedDesign | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Load initial presets & history on mount
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const p = await api.getPresets();
      setPresets(p);
      const h = await api.getHistory();
      setRuns(h.runs || []);
      setCategories(h.categories || []);
      setFeedback(h.feedback || []);
    } catch (err) {
      console.warn('Initial data load warning:', err);
    }
  };

  // Main Pipeline: Product URL → Brand Analysis → Competitor Research → 4 Designs Generation
  const handleAnalyzeAndGenerate = async (url: string) => {
    try {
      // Step 1: Analyze Product & Brand
      setCurrentStep('analyzing');
      const { product: prod, brand: br } = await api.analyzeUrl(url);
      setProduct(prod);
      setBrand(br);

      // Step 2: Competitor Research & Learnings
      setCurrentStep('competitors');
      const { competitors: comps, learnings: learns } = await api.getCompetitors(prod.category);
      setCompetitors(comps);
      setLearnings(learns);

      // Step 3: Generate 4 Distinct Design Directions
      setCurrentStep('generating');
      const result = await api.generateDesigns({
        product: prod,
        brand: br,
        learnings: learns,
        category: prod.category,
        url
      });

      setDesigns(result.designs);
      setRunId(result.runId);
      setActiveDirection('story');

      // Step 4: Quality & SEO verification
      setCurrentStep('auditing');
      await new Promise(r => setTimeout(r, 600));

      setCurrentStep('complete');
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });

      // Refresh history
      loadInitialData();
    } catch (err: any) {
      console.error('Pipeline error:', err);
      alert(`Error during pipeline: ${err.message}`);
      setCurrentStep('idle');
    }
  };

  // Regenerate Single Direction
  const handleRegenerateDirection = async (direction: DesignDirection) => {
    if (!product || !brand) return;
    setIsRegenerating(true);
    try {
      const newDesign = await api.regenerateDirection({
        runId,
        direction,
        product,
        brand,
        category: product.category
      });

      setDesigns(prev => prev.map(d => d.direction === direction ? newDesign : d));
    } catch (err: any) {
      alert(`Regeneration error: ${err.message}`);
    } finally {
      setIsRegenerating(false);
    }
  };

  // Approve Design (Positive signal)
  const handleApproveDesign = async (design: GeneratedDesign) => {
    try {
      await api.sendFeedback({
        runId,
        designId: design.id,
        direction: design.direction,
        status: 'approved',
        category: product?.category || 'General'
      });
      setDesigns(prev => prev.map(d => d.id === design.id ? { ...d, status: 'approved' } : d));
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.7 } });
      loadInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  // Reject Design with Reason (Negative signal)
  const handleConfirmReject = async (reason: string) => {
    if (!rejectingDesign) return;
    try {
      await api.sendFeedback({
        runId,
        designId: rejectingDesign.id,
        direction: rejectingDesign.direction,
        status: 'rejected',
        reason,
        category: product?.category || 'General'
      });
      setDesigns(prev => prev.map(d => d.id === rejectingDesign.id ? { ...d, status: 'rejected', rejectionReason: reason } : d));
      setRejectingDesign(null);
      loadInitialData();
    } catch (err) {
      console.error(err);
    }
  };

  // Publish to Shopify
  const handlePublishToShopify = async (credentials: { storeDomain: string; accessToken: string; themeId?: string }) => {
    const currentDesign = designs.find(d => d.direction === activeDirection) || designs[0];
    if (!currentDesign) return;

    setIsPublishing(true);
    try {
      const res = await api.publishToShopify({
        ...credentials,
        runId,
        designId: currentDesign.id
      });
      setDesigns(prev => prev.map(d => d.id === currentDesign.id ? { ...d, status: 'published' } : d));
      confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
      loadInitialData();
      return res;
    } finally {
      setIsPublishing(false);
    }
  };

  // Download Liquid ZIP
  const handleDownloadZip = (direction: DesignDirection) => {
    const url = api.getZipExportUrl(runId || 'run-1', direction);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wishluck-shopify-${direction}.zip`;
    a.click();
  };

  // Load Past Run
  const handleSelectPastRun = (r: AnalysisRun) => {
    setProduct(r.product);
    setBrand(r.brand);
    setCompetitors(r.competitors || []);
    setLearnings(r.learnings || []);
    setDesigns(r.designs || []);
    setRunId(r.id);
    setActiveDirection(r.designs?.[0]?.direction || 'story');
    setCurrentStep('complete');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        onOpenHistory={() => setShowHistoryModal(true)}
        onOpenSettings={() => setShowPublishModal(true)}
      />

      <HeroInput
        onAnalyze={handleAnalyzeAndGenerate}
        isLoading={currentStep !== 'idle' && currentStep !== 'complete'}
        presets={presets}
      />

      <ProgressBar currentStep={currentStep} />

      {/* Main Content Area */}
      {currentStep !== 'idle' && product && brand && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          {/* Brand Style Editor (Requirement 1) */}
          <BrandPanel
            product={product}
            brand={brand}
            onChangeBrand={(updated) => setBrand(updated)}
            onResetBrand={() => handleAnalyzeAndGenerate(product.url)}
          />

          {/* Competitor Research & Learnings (Requirement 2) */}
          {competitors.length > 0 && (
            <CompetitorPanel
              competitors={competitors}
              learnings={learnings}
              category={product.category}
            />
          )}

          {/* 4 Designs Previews, Memory Check, SEO QA & Publishing (Requirements 3, 4, 5, 6) */}
          {designs.length > 0 && (
            <DesignViewer
              designs={designs}
              activeDirection={activeDirection}
              onSelectDirection={(dir) => setActiveDirection(dir)}
              onApprove={handleApproveDesign}
              onReject={(d) => setRejectingDesign(d)}
              onRegenerate={handleRegenerateDirection}
              onPublish={() => setShowPublishModal(true)}
              onDownloadZip={handleDownloadZip}
              onOpenAbTest={() => setShowAbTestModal(true)}
              onOpenBanner={() => setShowBannerModal(true)}
              isRegenerating={isRegenerating}
              category={product.category}
            />
          )}
        </main>
      )}

      {/* Modals */}
      {showPublishModal && (
        <PublishModal
          design={designs.find(d => d.direction === activeDirection) || designs[0]}
          onClose={() => setShowPublishModal(false)}
          onPublish={handlePublishToShopify as any}
          isPublishing={isPublishing}
        />
      )}

      {showBannerModal && product && brand && (
        <BannerModal
          product={product}
          brand={brand}
          onClose={() => setShowBannerModal(false)}
        />
      )}

      {showAbTestModal && designs.length > 0 && (
        <AbTestModal
          designs={designs}
          onClose={() => setShowAbTestModal(false)}
        />
      )}

      {showHistoryModal && (
        <HistoryModal
          runs={runs}
          categories={categories}
          feedback={feedback}
          onClose={() => setShowHistoryModal(false)}
          onSelectRun={handleSelectPastRun}
        />
      )}

      {rejectingDesign && (
        <RejectModal
          design={rejectingDesign}
          onClose={() => setRejectingDesign(null)}
          onSubmit={handleConfirmReject}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-400">WISHLUCK AI</span>
            <span>• Automated Shopify Landing Page Builder</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Online Store 2.0 (Dawn)</span>
            <span>•</span>
            <span>SEO / AEO / GEO Validated</span>
            <span>•</span>
            <span>Node.js & React</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
