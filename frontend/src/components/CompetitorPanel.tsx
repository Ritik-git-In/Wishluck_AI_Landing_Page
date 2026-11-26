import React, { useState } from 'react';
import { Compass, Lightbulb, ExternalLink, ShieldCheck, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { CompetitorPage, Learning } from '../types';

interface CompetitorPanelProps {
  competitors: CompetitorPage[];
  learnings: Learning[];
  category: string;
}

export const CompetitorPanel: React.FC<CompetitorPanelProps> = ({ competitors, learnings, category }) => {
  const [expandedCompId, setExpandedCompId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedCompId(prev => prev === id ? null : id);
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-6 border-b border-slate-800/80 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-sky-400" />
            <h2 className="text-base font-bold text-white tracking-tight">
              Competitor Research & Synthesized Learnings
            </h2>
            <span className="text-[11px] font-semibold bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-full">
              {competitors.length} Indian D2C Leaders Analyzed
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Analyzing layout hierarchy, trust signals, and ATC placements for category: <strong className="text-slate-200">{category}</strong>. Never copying text or images—only extracting winning conversion architecture.
          </p>
        </div>
      </div>

      {/* Actionable Learnings Grid */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>Synthesized Strategic Learnings ({learnings.length})</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {learnings.map((learning) => (
            <div
              key={learning.id}
              className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    High Conversion Impact
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-100 leading-snug mb-2">
                  "{learning.statement}"
                </h4>
                <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60 mb-3">
                  <strong className="text-indigo-300 block mb-0.5">Applied to Our Designs:</strong>
                  {learning.actionTaken}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Observed Across:
                </span>
                <div className="flex flex-wrap gap-1">
                  {learning.sourcePages.map((src, i) => (
                    <a
                      key={i}
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-slate-300 hover:text-sky-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700/60 flex items-center gap-1 transition"
                    >
                      <span>{src.name}</span>
                      <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Competitors List Table / Cards */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-sky-400" />
            <span>Researched Competitor Pages ({competitors.length})</span>
          </div>
          <span className="text-[11px] text-slate-500 font-normal">Click any card to inspect breakdown</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {competitors.map((comp) => {
            const isExpanded = expandedCompId === comp.id;
            return (
              <div
                key={comp.id}
                onClick={() => toggleExpand(comp.id)}
                className={`p-3.5 rounded-xl border cursor-pointer transition ${
                  isExpanded
                    ? 'bg-slate-900 border-indigo-500/60 shadow-lg shadow-indigo-950/20'
                    : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between mb-1.5">
                  <div>
                    <span className="text-xs font-bold text-white block">{comp.brand}</span>
                    <span className="text-[11px] text-slate-400 truncate block max-w-[180px]">{comp.name}</span>
                  </div>
                  {comp.isIndianD2C && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase">
                      Indian D2C
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-slate-400 line-clamp-2 mb-2">
                  {comp.reasonPicked}
                </p>

                {isExpanded && (
                  <div className="pt-2.5 mt-2.5 border-t border-slate-800 text-[11px] space-y-2">
                    <div>
                      <strong className="text-slate-300 block mb-0.5">Section Flow:</strong>
                      <div className="flex flex-wrap gap-1">
                        {comp.sectionOrder.map((sec, i) => (
                          <span key={i} className="bg-slate-800 text-slate-400 text-[10px] px-1.5 py-0.2 rounded">
                            {sec}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <strong className="text-slate-300 block mb-0.5">Trust & Guarantees:</strong>
                      <span className="text-slate-400">{comp.trustElements.join(', ')}</span>
                    </div>
                    <div>
                      <strong className="text-slate-300 block mb-0.5">ATC Placement:</strong>
                      <span className="text-slate-400">{comp.atcPlacement}</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 mt-1">
                  <span>{isExpanded ? 'Click to collapse' : 'Inspect breakdown'}</span>
                  {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
