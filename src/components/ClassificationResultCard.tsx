import React from 'react';
import {
  Award,
  Zap,
  Activity,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Gauge,
  AlertTriangle,
  Sliders,
  CheckCircle2,
  TrendingDown,
  Info,
  HelpCircle,
} from 'lucide-react';
import { ClassificationResult } from '../types/genre';
import { GENRE_DATA } from '../data/gtzanData';

interface ClassificationResultCardProps {
  result: ClassificationResult | null;
  onExploreGenre?: (genreId: string) => void;
  confidenceThreshold?: number;
  onThresholdChange?: (newThreshold: number) => void;
  onToggleAmbiguity?: () => void;
  isAmbiguousActive?: boolean;
}

export const ClassificationResultCard: React.FC<ClassificationResultCardProps> = ({
  result,
  onExploreGenre,
  confidenceThreshold = 0.85,
  onThresholdChange,
  onToggleAmbiguity,
  isAmbiguousActive = false,
}) => {
  if (!result) {
    return (
      <div className="w-full bg-slate-950 rounded-2xl border border-slate-800 shadow-xl p-6 text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
          <Award className="w-6 h-6" />
        </div>
        <h4 className="text-base font-bold text-slate-300">Awaiting CNN Classification</h4>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Play a preset track, upload an audio clip, or speak into the microphone, then click &quot;Classify with CNN&quot; to run neural inference.
        </p>
      </div>
    );
  }

  const topGenre = GENRE_DATA[result.predictedGenre];
  const confPercent = (result.confidence * 100).toFixed(1);
  const activeThreshold = result.confidenceThreshold ?? confidenceThreshold;
  const thresholdPercent = (activeThreshold * 100).toFixed(1);
  const meetsThreshold = result.confidence >= activeThreshold;
  const marginPercent = Math.abs((result.confidence - activeThreshold) * 100).toFixed(1);
  const runnerUp = result.allConfidences[1];

  const presetThresholds = [0.75, 0.80, 0.85, 0.90, 0.95];

  return (
    <div className="w-full bg-slate-950 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden space-y-4">
      {/* Hero Prediction Banner */}
      <div
        className="p-5 border-b relative overflow-hidden transition-all duration-500"
        style={{
          background: meetsThreshold
            ? `linear-gradient(135deg, ${topGenre.accentHex}25 0%, #060814 100%)`
            : `linear-gradient(135deg, rgba(239, 68, 68, 0.20) 0%, rgba(245, 158, 11, 0.15) 40%, #060814 100%)`,
          borderColor: meetsThreshold ? `${topGenre.accentHex}40` : 'rgba(245, 158, 11, 0.5)',
        }}
      >
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl ring-2 transition-all ${
                meetsThreshold ? '' : 'ring-amber-500/80 shadow-amber-500/20'
              }`}
              style={{
                backgroundColor: topGenre.accentHex,
                boxShadow: meetsThreshold ? `0 10px 25px ${topGenre.accentHex}40` : undefined,
              }}
            >
              {meetsThreshold ? <Award className="w-7 h-7" /> : <AlertTriangle className="w-7 h-7 text-amber-200" />}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-slate-900/80 text-cyan-300 border border-cyan-800/80">
                  Predicted Genre
                </span>
                <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" /> {result.inferenceTimeMs} ms inference
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-0.5 tracking-tight capitalize">
                {topGenre.name}
              </h2>
            </div>
          </div>

          {/* Big Confidence Score Badge with Threshold Status */}
          <div
            className={`p-3 rounded-2xl border flex items-center gap-3 backdrop-blur-md transition-all ${
              meetsThreshold
                ? 'bg-slate-900/90 border-slate-800 shadow-md'
                : 'bg-amber-950/40 border-amber-500/60 shadow-lg shadow-amber-950/50'
            }`}
          >
            <div className="text-right">
              <div className="text-[10px] font-mono uppercase text-slate-400">Model Confidence</div>
              <div
                className={`text-2xl font-extrabold font-mono transition-colors ${
                  meetsThreshold ? '' : 'text-amber-400'
                }`}
                style={{ color: meetsThreshold ? topGenre.accentHex : undefined }}
              >
                {confPercent}%
              </div>
              <div
                className={`text-[10px] font-mono flex items-center justify-end gap-1 font-semibold ${
                  meetsThreshold ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {meetsThreshold ? (
                  <>
                    <CheckCircle2 className="w-3 h-3" />
                    <span>≥ {thresholdPercent}% Target</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-3 h-3" />
                    <span>- {marginPercent}% Deficit</span>
                  </>
                )}
              </div>
            </div>

            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                meetsThreshold
                  ? 'bg-slate-800 text-emerald-400'
                  : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
              }`}
            >
              {meetsThreshold ? <ShieldCheck className="w-6 h-6" /> : <ShieldAlert className="w-6 h-6 animate-pulse" />}
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-300 relative z-10 max-w-xl">
          {topGenre.tagline}
        </p>
      </div>

      <div className="p-5 space-y-5">
        {/* ======================================================== */}
        {/* PROMINENT VISUAL WARNING (When Confidence < Threshold) */}
        {/* ======================================================== */}
        {!meetsThreshold && (
          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/60 via-red-950/40 to-amber-950/60 border-2 border-amber-500/80 shadow-xl shadow-amber-950/40 space-y-3 animate-in fade-in duration-300">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-400 shrink-0 mt-0.5">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono">
                    Warning: Confidence Below Target Threshold
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/50">
                    Deficit: -{marginPercent}%
                  </span>
                </div>
                <div className="text-xs text-amber-200/90 mt-1 font-medium leading-relaxed">
                  The model&apos;s predicted probability (
                  <strong className="text-white font-mono">{confPercent}%</strong>) is lower than your operational threshold setting (
                  <strong className="text-white font-mono">{thresholdPercent}%</strong>).
                </div>
              </div>
            </div>

            {/* Diagnostic Details Box */}
            <div className="p-3 rounded-lg bg-slate-950/90 border border-amber-800/60 text-xs text-slate-300 space-y-1.5">
              <div className="text-[11px] font-mono font-semibold text-amber-400 uppercase flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-amber-400" />
                Acoustic Diagnosis & Ambiguity Analysis:
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {result.lowConfidenceReason ||
                  `The CNN extracted polyphonic acoustic features that trigger shared activations with runner-up style ${
                    runnerUp ? runnerUp.name : 'adjacent genres'
                  } (${runnerUp ? (runnerUp.confidence * 100).toFixed(1) : '0'}%). This typically occurs in fusion tracks, crossover riffs, or background noise.`}
              </p>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* DYNAMIC CONFIDENCE THRESHOLD CONTROLLER */}
        {/* ======================================================== */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-slate-200 font-mono uppercase tracking-wider">
                Confidence Threshold Setting:
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                {thresholdPercent}%
              </span>
              <span
                className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                  meetsThreshold
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                    : 'bg-amber-950/80 text-amber-300 border-amber-800 font-bold animate-pulse'
                }`}
              >
                {meetsThreshold ? 'THRESHOLD VERIFIED' : 'BELOW THRESHOLD'}
              </span>
            </div>
          </div>

          {/* Dual Indicator Meter (Confidence vs Threshold) */}
          <div className="space-y-1">
            <div className="relative w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              {/* Actual Model Confidence Bar */}
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  meetsThreshold
                    ? 'bg-gradient-to-r from-cyan-500 to-emerald-400'
                    : 'bg-gradient-to-r from-amber-500 to-rose-500'
                }`}
                style={{ width: `${confPercent}%` }}
              />

              {/* Target Threshold Marker Line */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg shadow-white z-10"
                style={{ left: `${thresholdPercent}%` }}
                title={`Target Threshold: ${thresholdPercent}%`}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-0.5">
              <span>0%</span>
              <span
                className="font-bold text-white transition-all"
                style={{ marginLeft: `${Math.max(10, Math.min(80, activeThreshold * 100 - 15))}%` }}
              >
                ▲ Threshold ({thresholdPercent}%)
              </span>
              <span>100%</span>
            </div>
          </div>

          {/* Interactive Slider & Quick Presets */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
            {onThresholdChange && (
              <div className="flex-1 min-w-[140px] flex items-center gap-2">
                <input
                  type="range"
                  min="0.50"
                  max="0.98"
                  step="0.01"
                  value={activeThreshold}
                  onChange={(e) => onThresholdChange(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>
            )}

            {/* Quick preset buttons */}
            {onThresholdChange && (
              <div className="flex items-center gap-1">
                {presetThresholds.map((t) => (
                  <button
                    key={t}
                    onClick={() => onThresholdChange(t)}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all cursor-pointer ${
                      activeThreshold === t
                        ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                        : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    {(t * 100).toFixed(0)}%
                  </button>
                ))}
              </div>
            )}

            {/* Test Toggle Ambiguity Mode button */}
            {onToggleAmbiguity && (
              <button
                onClick={onToggleAmbiguity}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all flex items-center gap-1 cursor-pointer ${
                  isAmbiguousActive
                    ? 'bg-amber-600 text-white font-bold shadow-md shadow-amber-600/30'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                }`}
                title="Toggle testing low-confidence / polyphonic spectral ambiguity"
              >
                <AlertTriangle className="w-3 h-3" />
                <span>{isAmbiguousActive ? 'Ambiguous: ON (Simulated)' : 'Simulate Ambiguity'}</span>
              </button>
            )}
          </div>
        </div>

        {/* All 10 Genres Probability Distribution Bars */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-purple-400" />
              10-Class Softmax Probability Distribution:
            </h4>
            <span className="text-[10px] text-slate-500 font-mono">P(y = c | Spectrogram)</span>
          </div>

          <div className="space-y-2">
            {result.allConfidences.map((item) => {
              const pct = (item.confidence * 100).toFixed(1);
              const isTop = item.rank === 1;
              return (
                <div key={item.genre} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-4 text-center font-mono text-[10px] text-slate-500">
                        #{item.rank}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className={`font-semibold capitalize ${isTop ? 'text-white' : 'text-slate-400'}`}>
                        {item.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-300">{pct}%</span>
                  </div>

                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-700 ease-out"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: item.color,
                        boxShadow: isTop ? `0 0 12px ${item.color}80` : 'none',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Extracted Acoustic Signal Signatures */}
        <div className="pt-3 border-t border-slate-800">
          <div className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono mb-3 flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
            Extracted Acoustic Features:
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-center">
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Tempo (BPM)</div>
              <div className="text-sm font-bold font-mono text-cyan-300 mt-0.5">
                {result.features.tempoBPM}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Centroid</div>
              <div className="text-sm font-bold font-mono text-purple-300 mt-0.5">
                {result.features.spectralCentroidHz} Hz
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Rolloff (85%)</div>
              <div className="text-sm font-bold font-mono text-emerald-300 mt-0.5">
                {result.features.spectralRolloffHz} Hz
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Zero-Crossing</div>
              <div className="text-sm font-bold font-mono text-amber-300 mt-0.5">
                {result.features.zeroCrossingRate}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Harmonic En.</div>
              <div className="text-sm font-bold font-mono text-rose-300 mt-0.5">
                {result.features.harmonicEnergy}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="text-[10px] font-mono text-slate-400 uppercase">Dynamic Range</div>
              <div className="text-sm font-bold font-mono text-blue-300 mt-0.5">
                {result.features.dynamicRangeDB} dB
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
