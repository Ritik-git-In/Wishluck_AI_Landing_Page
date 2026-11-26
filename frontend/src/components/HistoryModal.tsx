import React, { useState } from 'react';
import { History, X, CheckCircle2, XCircle, ArrowUpRight, Database } from 'lucide-react';
import { AnalysisRun, CategoryMemory } from '../types';

interface HistoryModalProps {
  runs: AnalysisRun[];
  categories: CategoryMemory[];
  feedback: any[];
  onClose: () => void;
  onSelectRun: (run: AnalysisRun) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  runs,
  categories,
  feedback,
  onClose,
  onSelectRun
}) => {
  const [activeTab, setActiveTab] = useState<'runs' | 'memory' | 'signals'>('memory');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 shadow-2xl relative max-h-[85vh] flex flex-col">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Layout Memory & Category Learning Vault</h3>
            <p className="text-xs text-slate-400">Stores past layout fingerprints, winning signals, and anti-repeat constraints</p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-4">
          <button
            type="button"
            onClick={() => setActiveTab('memory')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'memory' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Category Intelligence ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('runs')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'runs' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Past Generation Runs ({runs.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('signals')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === 'signals' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Approval & Rejection Signals ({feedback.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="overflow-y-auto flex-1 space-y-4 pr-1">
          {activeTab === 'memory' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-bold text-white">{cat.category}</span>
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                      {cat.totalRuns} Historical Runs
                    </span>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div>
                      <strong className="text-emerald-400 text-[11px] block uppercase tracking-wider mb-1">
                        ✓ Winning Patterns Remembered:
                      </strong>
                      <ul className="list-disc pl-4 text-slate-300 space-y-0.5 text-[11px]">
                        {cat.winningPatterns.map((pat, idx) => (
                          <li key={idx}>{pat}</li>
                        ))}
                      </ul>
                    </div>

                    {cat.rejectedPatterns.length > 0 && (
                      <div>
                        <strong className="text-rose-400 text-[11px] block uppercase tracking-wider mb-1">
                          ✕ Rejected Patterns Avoided:
                        </strong>
                        <ul className="list-disc pl-4 text-slate-400 space-y-0.5 text-[11px]">
                          {cat.rejectedPatterns.map((rej, idx) => (
                            <li key={idx}>
                              <span className="text-slate-300">{rej.pattern}</span>: {rej.reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'runs' && (
            <div className="space-y-3">
              {runs.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">No previous runs saved yet. Generate a design to populate!</div>
              ) : (
                runs.map((r) => (
                  <div
                    key={r.id}
                    onClick={() => { onSelectRun(r); onClose(); }}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 cursor-pointer transition flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-white">{r.product.title}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {r.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{r.designs.length} Designs • {new Date(r.createdAt).toLocaleString()}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1">
                        <span>Load Run</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'signals' && (
            <div className="space-y-2">
              {feedback.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500">No feedback signals recorded yet. Approve or reject designs to train memory!</div>
              ) : (
                feedback.map((f, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {f.status === 'approved' || f.status === 'published' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                      <div>
                        <div className="text-xs font-bold text-white">
                          Direction {f.direction?.toUpperCase()} — <span className="capitalize">{f.status}</span>
                        </div>
                        {f.reason && <p className="text-[11px] text-slate-400">Reason: "{f.reason}"</p>}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-500">{new Date(f.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
