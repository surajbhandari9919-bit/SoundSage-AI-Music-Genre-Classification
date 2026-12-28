import React, { useState } from 'react';
import { Music, Sliders, Waves, Network, Award, ChevronRight, CheckCircle2 } from 'lucide-react';
import { ClassificationResult, GenreId } from '../types/genre';
import { GENRE_DATA } from '../data/gtzanData';

interface PipelineStepperProps {
  currentResult?: ClassificationResult | null;
  activeGenre: GenreId;
}

export const PipelineStepper: React.FC<PipelineStepperProps> = ({ currentResult, activeGenre }) => {
  const [activeStep, setActiveStep] = useState<number>(0);

  const steps = [
    {
      id: 'clip',
      stepNum: 1,
      title: 'Music Clip Input',
      icon: Music,
      badge: 'Input Stage',
      summary: 'Ingest raw instrumental audio clip, normalize amplitudes, and standardize sampling rate.',
      details: [
        { label: 'Sampling Rate', value: '22,050 Hz (GTZAN standard)' },
        { label: 'Channel Mode', value: 'Single Channel (Mono)' },
        { label: 'Duration Window', value: '3.00s segments / 8.00s sample clip' },
        { label: 'Amplitude Normalization', value: 'Peak scaling to [-1.0, +1.0]' },
      ],
      description:
        'Acoustic audio is digitized into high-resolution discrete PCM floating-point arrays. Inconsistent bitrates and sampling frequencies from disparate sources are resampled to standard 22,050 Hz to preserve Nyquist frequency up to 11,025 Hz.',
      math: 'x[n] = \\frac{s[n]}{\\max(|s[n]|)}, \\quad n \\in [0, N-1]',
    },
    {
      id: 'preprocessing',
      stepNum: 2,
      title: 'Audio Preprocessing',
      icon: Sliders,
      badge: 'Windowing & STFT',
      summary: 'Decompose time-domain audio into time-frequency frames via Short-Time Fourier Transform.',
      details: [
        { label: 'Window Function', value: 'Hanning Window (Periodic)' },
        { label: 'FFT Window Size (N)', value: '2048 samples (~92.9 ms)' },
        { label: 'Hop Length (H)', value: '512 samples (~23.2 ms, 75% overlap)' },
        { label: 'Frequency Bins', value: '1025 positive bins' },
      ],
      description:
        'Audio non-stationarity requires Short-Time Fourier Transform (STFT). A sliding Hanning window minimizes spectral leakage at frame boundaries, converting 1D audio waveform into complex time-frequency matrices.',
      math: 'X(m, \\omega) = \\sum_{n=-\\infty}^{\\infty} x[n] w[n - m] e^{-j \\omega n}',
    },
    {
      id: 'spectrogram',
      stepNum: 3,
      title: 'Mel Spectrogram Generation',
      icon: Waves,
      badge: 'Feature Extraction',
      summary: 'Map linear frequencies to human psychoacoustic Mel scale with log-power amplitude compression.',
      details: [
        { label: 'Mel Filterbanks', value: '128 triangular filters' },
        { label: 'Frequency Range', value: '20 Hz – 11,025 Hz' },
        { label: 'Compression', value: 'Logarithmic Decibel Scale (dB)' },
        { label: 'Feature Matrix Shape', value: '(128 Mel Bands, 128 Frames)' },
      ],
      description:
        'Human pitch perception is non-linear—higher sensitivity to low frequencies. We apply 128 triangular Mel-scale filterbanks and convert power to decibels, transforming audio into a 2D image-like representation optimal for 2D convolutions.',
      math: 'm = 2595 \\log_{10}\\left(1 + \\frac{f}{700}\\right), \\quad S_{\\text{mel}}(m, t) = 10 \\log_{10}(M \\cdot |X|^2)',
    },
    {
      id: 'cnn',
      stepNum: 4,
      title: 'CNN Deep Feature Extraction',
      icon: Network,
      badge: 'Neural Inference',
      summary: 'Hierarchical 2D convolutions detect harmonic overtone lines, rhythm transients, and genre timbres.',
      details: [
        { label: 'Conv Layers', value: '3x Conv2D (3x3 kernels, 32->64->128 filters)' },
        { label: 'Non-Linearity', value: 'Batch Normalization + ReLU activation' },
        { label: 'Downsampling', value: '2x2 Max Pooling (Translation Invariance)' },
        { label: 'Fully Connected', value: 'Dense (256) + 50% Dropout regularization' },
      ],
      description:
        'The 2D Convolutional Neural Network processes the spectrogram like a computer vision task. Lower layers capture vertical pitch bands and horizontal rhythm strokes; deeper layers synthesize complex genre fingerprints.',
      math: '(I * K)(i, j) = \\sum_m \\sum_n I(i - m, j - n) K(m, n)',
    },
    {
      id: 'prediction',
      stepNum: 5,
      title: 'Genre Classification & Confidence',
      icon: Award,
      badge: 'Softmax Output',
      summary: 'Softmax probability distribution over the 10 GTZAN genre target classes.',
      details: [
        { label: 'Classes (C)', value: '10 Genres (GTZAN standard benchmark)' },
        { label: 'Loss Function', value: 'Categorical Cross-Entropy' },
        { label: 'Top Predicted Genre', value: currentResult ? GENRE_DATA[currentResult.predictedGenre].name : GENRE_DATA[activeGenre].name },
        { label: 'Confidence Score', value: currentResult ? `${(currentResult.confidence * 100).toFixed(1)}%` : 'Ready' },
      ],
      description:
        'The final dense layer feeds into a 10-way Softmax function. The resulting normalized vector represents the posterior probability distribution P(Genre | Spectrogram), selecting the maximum a posteriori (MAP) genre.',
      math: 'P(y = c \\mid X) = \\frac{e^{z_c}}{\\sum_{k=1}^{10} e^{z_k}}',
    },
  ];

  const currentStepData = steps[activeStep];
  const StepIcon = currentStepData.icon;

  return (
    <div className="w-full bg-slate-950 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
      {/* Header Bar */}
      <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <h3 className="text-base font-bold text-white tracking-wide">
              End-to-End Pipeline Architecture
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Suggested Project Flow: Music Clip → Audio Preprocessing → Spectrogram → CNN → Genre Prediction
          </p>
        </div>

        <div className="text-xs font-mono text-cyan-400 bg-cyan-950/60 px-3 py-1 rounded-full border border-cyan-800/60">
          Step {activeStep + 1} of 5
        </div>
      </div>

      {/* Stepper Progress Bar Tabs */}
      <div className="grid grid-cols-5 border-b border-slate-800 divide-x divide-slate-800/80 bg-slate-900/40">
        {steps.map((st, idx) => {
          const StIcon = st.icon;
          const isSelected = activeStep === idx;
          const isDone = activeStep > idx;
          return (
            <button
              key={st.id}
              onClick={() => setActiveStep(idx)}
              className={`p-3 text-left transition-all relative flex flex-col justify-between gap-1 group ${
                isSelected
                  ? 'bg-slate-800/90 border-b-2 border-cyan-400'
                  : 'hover:bg-slate-900/80 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                    isSelected
                      ? 'bg-cyan-500 text-slate-950 ring-2 ring-cyan-400/30'
                      : isDone
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : st.stepNum}
                </span>
                <StIcon className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
              </div>

              <div className="mt-1 truncate">
                <div className={`text-xs font-semibold truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                  {st.title.split(' ')[0]} {st.title.split(' ')[1] || ''}
                </div>
                <div className="text-[10px] text-slate-500 truncate hidden md:block">
                  {st.badge}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Step Detailed Showcase */}
      <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Description & Metadata */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-800 text-cyan-400">
              <StepIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold">
                  {currentStepData.badge}
                </span>
                <h4 className="text-base font-bold text-white">{currentStepData.title}</h4>
              </div>
              <p className="text-xs text-slate-300 mt-1">{currentStepData.summary}</p>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
            {currentStepData.description}
          </p>

          {/* Mathematical Formulation Card */}
          <div className="p-3 bg-cyan-950/20 rounded-xl border border-cyan-900/50">
            <div className="text-[10px] font-mono uppercase text-cyan-400 tracking-wider font-semibold">
              Mathematical Formulation:
            </div>
            <div className="mt-1.5 font-mono text-xs text-cyan-200 bg-slate-950/80 px-3 py-2 rounded-lg border border-cyan-950 overflow-x-auto">
              <code>{currentStepData.math}</code>
            </div>
          </div>

          {/* Navigation Prev / Next */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => setActiveStep(Math.max(0, activeStep - 1))}
              disabled={activeStep === 0}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all"
            >
              ← Previous Stage
            </button>

            <button
              onClick={() => setActiveStep(Math.min(4, activeStep + 1))}
              disabled={activeStep === 4}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5 shadow-md shadow-cyan-600/20 transition-all"
            >
              <span>Next Stage</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Column: Spec Parameters Table */}
        <div className="lg:col-span-5 bg-slate-900/80 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>Technical Parameters</span>
              <span className="text-[10px] font-mono text-slate-500">GTZAN Benchmarked</span>
            </div>

            <div className="space-y-2.5">
              {currentStepData.details.map((item, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/80 text-xs">
                  <div className="text-[10px] font-mono text-slate-400">{item.label}</div>
                  <div className="font-semibold text-white mt-0.5">{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Pipeline Status:</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Calibrated
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
