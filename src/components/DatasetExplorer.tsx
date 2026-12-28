import React, { useState } from 'react';
import { X, Play, Database, Music, Volume2, Info, Check } from 'lucide-react';
import { GENRE_DATA, ALL_GENRE_IDS } from '../data/gtzanData';
import { GenreId } from '../types/genre';

interface DatasetExplorerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectGenre: (genre: GenreId) => void;
  selectedGenre: GenreId;
}

export const DatasetExplorer: React.FC<DatasetExplorerProps> = ({
  isOpen,
  onClose,
  onSelectGenre,
  selectedGenre,
}) => {
  const [activeGenreId, setActiveGenreId] = useState<GenreId>(selectedGenre);

  if (!isOpen) return null;

  const currentInfo = GENRE_DATA[activeGenreId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-800 text-cyan-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                GTZAN Benchmark Audio Dataset Explorer
              </div>
              <h2 className="text-lg font-bold text-white">10 Musical Genres • 1,000 Tracks</h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column: Genre Grid List */}
          <div className="md:col-span-5 space-y-2">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 font-mono">
              Select Dataset Class (100 Tracks each):
            </div>
            <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
              {ALL_GENRE_IDS.map((gid) => {
                const g = GENRE_DATA[gid];
                const isSelected = activeGenreId === gid;
                return (
                  <button
                    key={gid}
                    onClick={() => setActiveGenreId(gid)}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-slate-800/90 border-cyan-400/80 shadow-md ring-1 ring-cyan-400/30'
                        : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: g.accentHex }}
                      />
                      <div>
                        <div className="font-semibold text-xs text-white capitalize">{g.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{g.typicalBPM} BPM</div>
                      </div>
                    </div>

                    {selectedGenre === gid ? (
                      <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-800">
                        Active in App
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500 font-mono">100 clips</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Genre Breakdown */}
          <div className="md:col-span-7 bg-slate-900/80 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: currentInfo.accentHex }}
                  />
                  <h3 className="text-xl font-bold text-white">{currentInfo.name}</h3>
                </div>
                <span className="text-xs font-mono px-3 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  Typical Tempo: {currentInfo.typicalBPM} BPM
                </span>
              </div>

              <div>
                <div className="text-[11px] font-semibold text-cyan-400 uppercase font-mono">
                  Acoustic Signature & Style:
                </div>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">{currentInfo.description}</p>
              </div>

              {/* Spectral Characteristics Energy Bars */}
              <div className="space-y-2 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800/80">
                <div className="text-[11px] font-semibold text-slate-300 font-mono">
                  Spectral Energy Distribution (GTZAN Ground Truth)
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Low Freq Energy (&lt; 500 Hz)</span>
                      <span>{Math.round(currentInfo.spectralCharacteristics.lowFreqEnergy * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${currentInfo.spectralCharacteristics.lowFreqEnergy * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Mid Freq Energy (500 Hz - 3 kHz)</span>
                      <span>{Math.round(currentInfo.spectralCharacteristics.midFreqEnergy * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${currentInfo.spectralCharacteristics.midFreqEnergy * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>High Freq Energy (&gt; 3 kHz)</span>
                      <span>{Math.round(currentInfo.spectralCharacteristics.highFreqEnergy * 100)}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-0.5">
                      <div
                        className="h-full bg-purple-500 rounded-full"
                        style={{ width: `${currentInfo.spectralCharacteristics.highFreqEnergy * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Prominent Instruments */}
              <div>
                <div className="text-[11px] font-semibold text-slate-400 uppercase font-mono mb-1.5">
                  Prominent Acoustic Instruments:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentInfo.prominentInstruments.map((inst, idx) => (
                    <span
                      key={idx}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200 border border-slate-700/60"
                    >
                      {inst}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Load / Select Genre Button */}
            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 italic">
                {currentInfo.sampleDescription}
              </span>
              <button
                onClick={() => {
                  onSelectGenre(activeGenreId);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1.5 shadow-md shadow-cyan-600/20 transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Load {currentInfo.name} into Classifier</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
