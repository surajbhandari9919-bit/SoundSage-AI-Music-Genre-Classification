import React from 'react';
import { X, Printer, GraduationCap, CheckCircle2, FileText } from 'lucide-react';
import { STUDENT_INFO, BENCHMARK_MODELS } from '../data/gtzanData';

interface AcademicReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AcademicReportModal: React.FC<AcademicReportModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-8 max-h-[92vh] flex flex-col">
        {/* Header Bar */}
        <div className="p-5 bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-950/80 border border-purple-800 text-purple-400">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-purple-400 font-semibold">
                Academic Project Documentation & Project Dossier
              </div>
              <h2 className="text-lg font-bold text-white">{STUDENT_INFO.projectTitle}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Export PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Report Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-slate-300 text-xs leading-relaxed">
          {/* Student & Project Metadata Box */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-[10px] uppercase font-mono text-slate-400">Student Name</div>
              <div className="text-base font-bold text-white mt-0.5">{STUDENT_INFO.name}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono text-slate-400">Register Number</div>
              <div className="text-base font-mono font-bold text-cyan-400 mt-0.5">{STUDENT_INFO.registerNo}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono text-slate-400">Institutional Department</div>
              <div className="text-xs font-medium text-slate-200 mt-0.5">{STUDENT_INFO.academicInstitution}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-mono text-slate-400">Target Benchmark Dataset</div>
              <div className="text-xs font-medium text-purple-300 mt-0.5">{STUDENT_INFO.datasetUsed}</div>
            </div>
          </div>

          {/* Section 1: Project Overview & Problem Statement */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-1">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              1. Project Overview & Problem Statement
            </h3>
            <p className="text-slate-300">
              Automatic Music Genre Classification (MGC) is a core problem in Music Information Retrieval (MIR). Unlike speech
              signals, music consists of complex polyphonic harmonic structures, poly-rhythmic transients, and diverse timbral
              characteristics across multiple concurrent acoustic instruments.
            </p>
            <p className="text-slate-300">
              <strong>Problem Statement:</strong> Convert raw audio waveforms into consistent, time-frequency log-mel spectrogram
              representations and train a Deep 2D Convolutional Neural Network (CNN) to predict the genre of short instrumental
              music clips across 10 distinct musical genres.
            </p>
          </div>

          {/* Section 2: Core Objectives */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              2. Core Objectives
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {[
                'Standardize audio sampling rate to 22,050 Hz and extract 3.0s windowed clips.',
                'Generate 128 Mel-scale filterbank log-power spectrograms via Short-Time Fourier Transform.',
                'Design, train, and benchmark a 4-stage 2D Convolutional Neural Network architecture.',
                'Evaluate performance with confusion matrices, precision/recall/F1, and comparative model analysis.',
                'Provide real-time audio classification for uploaded music files, live mic, and procedural tracks.',
                'Build interactive 3D spectrogram visualizers and 3D neural network layer representations.',
              ].map((obj, i) => (
                <div key={i} className="flex items-start gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs">{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Mathematical Formulations */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-1">
              <span className="w-2 h-2 rounded-full bg-purple-400"></span>
              3. Mathematical & Theoretical Framework
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="font-semibold text-slate-200">1. Short-Time Fourier Transform (STFT)</div>
                <div className="mt-1 font-mono text-[11px] text-cyan-300 bg-slate-950 p-2 rounded border border-slate-800">
                  X(m, ω) = ∑ x[n] · w[n - m] · e^(-jωn)
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  where w[n] is the Hanning window of length N=2048 and hop length H=512 samples.
                </p>
              </div>

              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="font-semibold text-slate-200">2. Mel-Frequency Scale Transformation</div>
                <div className="mt-1 font-mono text-[11px] text-cyan-300 bg-slate-950 p-2 rounded border border-slate-800">
                  m = 2595 · log₁₀(1 + f / 700)
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Mimics human psychoacoustic pitch non-linearity using 128 triangular overlapping filterbanks.
                </p>
              </div>

              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="font-semibold text-slate-200">3. 2D Convolution Operation</div>
                <div className="mt-1 font-mono text-[11px] text-cyan-300 bg-slate-950 p-2 rounded border border-slate-800">
                  Y(i, j) = ∑_m ∑_n X(i-m, j-n) · K(m, n) + b
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Convolves 3x3 weight kernels across time and frequency axes to extract localized spectral features.
                </p>
              </div>

              <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="font-semibold text-slate-200">4. Softmax Class Probability Distribution</div>
                <div className="mt-1 font-mono text-[11px] text-cyan-300 bg-slate-950 p-2 rounded border border-slate-800">
                  P(y = c | X) = exp(z_c) / ∑_k exp(z_k)
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Normalizes the final dense logit vector across all 10 GTZAN genre classes.
                </p>
              </div>
            </div>
          </div>

          {/* Section 4: Experimental Results */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-1">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              4. Experimental Evaluation & Results
            </h3>
            <p className="text-slate-300">
              The proposed 4-stage 2D CNN model achieves <strong>84.7% test accuracy</strong> and <strong>0.842 F1-score</strong> on
              the GTZAN benchmark dataset. Classical and Metal genres exhibited the highest individual recall (94% and 91%
              respectively) due to distinct orchestral harmonics and heavy distortion saturation.
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-800 mt-2">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-slate-900 text-slate-300 font-mono">
                  <tr>
                    <th className="p-2">Model</th>
                    <th className="p-2">Test Accuracy</th>
                    <th className="p-2">F1 Score</th>
                    <th className="p-2">Parameters</th>
                    <th className="p-2">Inference Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-950/60">
                  {BENCHMARK_MODELS.map((m) => (
                    <tr key={m.id}>
                      <td className="p-2 font-semibold text-white">{m.name}</td>
                      <td className="p-2 font-mono text-emerald-400">{m.accuracy}%</td>
                      <td className="p-2 font-mono text-cyan-300">{m.f1Score}</td>
                      <td className="p-2 font-mono text-slate-400">{m.parameterCount}</td>
                      <td className="p-2 font-mono text-slate-300">{m.inferenceLatencyMs} ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 5: References */}
          <div className="space-y-1.5 text-[11px] text-slate-400 border-t border-slate-800 pt-3">
            <div className="font-semibold text-slate-200 uppercase font-mono">Key References:</div>
            <p>1. Tzanetakis, G., & Cook, P. (2002). Musical genre classification of audio signals. IEEE Transactions on Speech and Audio Processing.</p>
            <p>2. Choi, K., et al. (2017). Convolutional recurrent neural networks for music classification. IEEE ICASSP.</p>
            <p>3. McFee, B., et al. (2015). librosa: Audio and Music Signal Analysis in Python.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div>
            Prepared by: <strong className="text-white">{STUDENT_INFO.name}</strong> ({STUDENT_INFO.registerNo})
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-all cursor-pointer"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
