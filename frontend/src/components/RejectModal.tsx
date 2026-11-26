import React, { useState } from 'react';
import { XCircle, X } from 'lucide-react';
import { GeneratedDesign } from '../types';

interface RejectModalProps {
  design: GeneratedDesign;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

export const RejectModal: React.FC<RejectModalProps> = ({ design, onClose, onSubmit }) => {
  const [reason, setReason] = useState('');

  const commonReasons = [
    'ATC button position felt too delayed on mobile',
    'Hero imagery headline needs more punchy copy',
    'Too text heavy for our fast-scanning customer base',
    'Pricing and discount tiering needs higher contrast'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(reason.trim() || 'Layout rejected by marketing team');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center">
            <XCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Reject Design & Train Memory</h3>
            <p className="text-xs text-slate-400">Stores negative feedback constraint to avoid this layout pattern in future runs</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Why did you reject this direction? (optional)
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Hero felt too cluttered, prefer clean minimalist benefits upfront..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">Or pick common feedback:</span>
            <div className="space-y-1">
              {commonReasons.map((r, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setReason(r)}
                  className="w-full text-left text-[11px] p-2 rounded-lg bg-slate-950/60 border border-slate-800/80 hover:border-slate-700 text-slate-300 hover:text-white transition"
                >
                  "{r}"
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition"
            >
              Confirm Rejection Signal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
