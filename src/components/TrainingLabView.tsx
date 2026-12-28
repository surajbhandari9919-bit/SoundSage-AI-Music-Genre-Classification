import React, { useState } from 'react';
import { Play, RotateCcw, BarChart3, Grid, Layers, Sparkles, TrendingUp, Cpu, CheckCircle } from 'lucide-react';
import { BENCHMARK_MODELS, CONFUSION_MATRIX, TRAINING_CURVES } from '../data/gtzanData';
import { GenreId } from '../types/genre';

export const TrainingLabView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'benchmarks' | 'confusion' | 'curves' | 'interactive'>('benchmarks');

  // Interactive Hyperparameter state
  const [epochs, setEpochs] = useState<number>(50);
  const [learningRate, setLearningRate] = useState<number>(0.001);
  const [batchSize, setBatchSize] = useState<number>(32);
  const [optimizer, setOptimizer] = useState<'Adam' | 'SGD' | 'RMSprop'>('Adam');
  const [dropout, setDropout] = useState<number>(0.5);

  // Training simulation state
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [trainProgress, setTrainProgress] = useState<number>(0);
  const [currentEpoch, setCurrentEpoch] = useState<number>(0);
  const [simAccuracy, setSimAccuracy] = useState<number>(84.7);
  const [simLoss, setSimLoss] = useState<number>(0.412);
  const [liveEpochData, setLiveEpochData] = useState<Array<{ epoch: number; acc: number; loss: number }>>([]);

  const handleStartTraining = () => {
    setIsTraining(true);
    setTrainProgress(0);
    setCurrentEpoch(0);
    setLiveEpochData([]);

    let ep = 0;
    const interval = setInterval(() => {
      ep += 2;
      setCurrentEpoch(ep);
      const prog = Math.min(100, (ep / epochs) * 100);
      setTrainProgress(prog);

      // Simulated loss & accuracy decay/growth
      const factor = ep / epochs;
      const baseAcc = optimizer === 'Adam' ? 85.0 : optimizer === 'RMSprop' ? 83.5 : 81.0;
      const lrBonus = learningRate === 0.001 ? 0.8 : -1.2;
      const curAcc = parseFloat(Math.min(96.0, 20 + (baseAcc - 20 + lrBonus) * Math.sqrt(factor) + (Math.random() * 1.5 - 0.75)).toFixed(1));
      const curLoss = parseFloat(Math.max(0.18, 2.3 * Math.exp(-factor * 2.8) + (Math.random() * 0.04 - 0.02)).toFixed(3));

      setSimAccuracy(curAcc);
      setSimLoss(curLoss);
      setLiveEpochData((prev) => [...prev, { epoch: ep, acc: curAcc, loss: curLoss }]);

      if (ep >= epochs) {
        clearInterval(interval);
        setIsTraining(false);
      }
    }, 80);
  };

  const genres: GenreId[] = [
    'blues',
    'classical',
    'country',
    'disco',
    'hiphop',
    'jazz',
    'metal',
    'pop',
    'reggae',
    'rock',
  ];

  return (
    <div className="w-full bg-slate-950 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden">
      {/* Tab Navigation */}
      <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-purple-400" />
          <h3 className="text-base font-bold text-white tracking-wide">
            Model Evaluation & Training Lab
          </h3>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('benchmarks')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'benchmarks'
                ? 'bg-purple-600/30 text-purple-300 border border-purple-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> Model Benchmark
          </button>
          <button
            onClick={() => setActiveTab('confusion')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'confusion'
                ? 'bg-purple-600/30 text-purple-300 border border-purple-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Grid className="w-3.5 h-3.5" /> Confusion Matrix
          </button>
          <button
            onClick={() => setActiveTab('curves')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'curves'
                ? 'bg-purple-600/30 text-purple-300 border border-purple-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" /> Training Curves
          </button>
          <button
            onClick={() => setActiveTab('interactive')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'interactive'
                ? 'bg-cyan-500/30 text-cyan-300 border border-cyan-500/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Interactive Trainer
          </button>
        </div>
      </div>

      <div className="p-5">
        {/* Tab 1: Benchmark Models Comparison */}
        {activeTab === 'benchmarks' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              Comparative benchmark of the proposed 4-stage 2D CNN against classic machine learning baselines (SVM, Random Forest)
              and alternative deep learning architectures (CRNN, ResNet-18) evaluated on the 10-class GTZAN test dataset.
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/90 text-slate-300 border-b border-slate-800 font-mono text-[11px] uppercase">
                  <tr>
                    <th className="p-3">Model Architecture</th>
                    <th className="p-3 text-center">Test Accuracy</th>
                    <th className="p-3 text-center">F1 Score</th>
                    <th className="p-3 text-center">Loss</th>
                    <th className="p-3 text-center">Inference Latency</th>
                    <th className="p-3 text-center">Parameters</th>
                    <th className="p-3">Primary Advantage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 bg-slate-950/60">
                  {BENCHMARK_MODELS.map((m) => {
                    const isOurModel = m.id === 'cnn4';
                    return (
                      <tr
                        key={m.id}
                        className={`transition-colors ${
                          isOurModel
                            ? 'bg-purple-950/25 border-l-4 border-l-purple-500 hover:bg-purple-950/40'
                            : 'hover:bg-slate-900/50'
                        }`}
                      >
                        <td className="p-3">
                          <div className="font-semibold text-white flex items-center gap-2">
                            {m.name}
                            {isOurModel && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-900/80 text-purple-300 border border-purple-700">
                                Proposed
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5 truncate max-w-xs">
                            {m.architecture}
                          </div>
                        </td>
                        <td className="p-3 text-center font-bold text-emerald-400 font-mono">
                          {m.accuracy}%
                        </td>
                        <td className="p-3 text-center font-mono text-cyan-300">{m.f1Score}</td>
                        <td className="p-3 text-center font-mono text-amber-300">{m.loss}</td>
                        <td className="p-3 text-center font-mono text-slate-300">
                          {m.inferenceLatencyMs} ms
                        </td>
                        <td className="p-3 text-center font-mono text-slate-400">
                          {m.parameterCount}
                        </td>
                        <td className="p-3 text-[11px] text-slate-400 max-w-sm">{m.bestFor}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Confusion Matrix */}
        {activeTab === 'confusion' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <p className="text-slate-400">
                10-Class GTZAN Confusion Matrix (Test Split: 100 samples per genre). Diagonal elements denote correct classifications.
              </p>
              <div className="flex items-center gap-3 font-mono text-[11px]">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-purple-600 inline-block"></span> High Correct (&gt;80%)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-purple-950/80 inline-block border border-slate-700"></span> Confused Pair
                </span>
              </div>
            </div>

            <div className="overflow-x-auto bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              <table className="w-full text-center text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800">
                    <th className="p-2 text-left text-slate-400 font-mono text-[10px]">Actual \ Predicted</th>
                    {genres.map((g) => (
                      <th key={g} className="p-2 font-mono text-[11px] uppercase text-cyan-400 capitalize">
                        {g.slice(0, 4)}
                      </th>
                    ))}
                    <th className="p-2 font-mono text-[11px] text-emerald-400">Recall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {CONFUSION_MATRIX.map((row) => {
                    const correct = row.predictions[row.genre];
                    return (
                      <tr key={row.genre} className="hover:bg-slate-900/80">
                        <td className="p-2 text-left font-bold text-slate-200 capitalize font-mono text-[11px]">
                          {row.genre}
                        </td>
                        {genres.map((predG) => {
                          const val = row.predictions[predG] || 0;
                          const isDiag = predG === row.genre;
                          return (
                            <td
                              key={predG}
                              className={`p-2 font-mono text-[11px] ${
                                isDiag
                                  ? 'bg-purple-600/30 text-white font-bold border border-purple-500/40'
                                  : val > 4
                                  ? 'bg-amber-950/30 text-amber-300'
                                  : 'text-slate-500'
                              }`}
                            >
                              {val}
                            </td>
                          );
                        })}
                        <td className="p-2 font-mono font-bold text-emerald-400">{correct}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Training & Validation Curves */}
        {activeTab === 'curves' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-400">
              Epoch-by-epoch loss reduction (Categorical Cross-Entropy) and accuracy progression across 50 training epochs on the GTZAN dataset.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Accuracy Curve Card */}
              <div className="p-4 bg-slate-900/70 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-200">Accuracy Progression (%)</span>
                  <div className="flex items-center gap-3 text-[10px] font-mono">
                    <span className="text-cyan-400">■ Train Acc (Final: 95.1%)</span>
                    <span className="text-emerald-400">■ Val Acc (Final: 84.7%)</span>
                  </div>
                </div>

                <div className="h-44 flex items-end gap-2 border-b border-l border-slate-700/80 px-2 pb-1">
                  {TRAINING_CURVES.map((item) => (
                    <div key={item.epoch} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                      <div
                        className="w-full bg-cyan-500/80 rounded-t transition-all"
                        style={{ height: `${item.trainAcc}%` }}
                      />
                      <div
                        className="w-full bg-emerald-500/80 rounded-t -mt-1 transition-all"
                        style={{ height: `${item.valAcc}%` }}
                      />
                      <span className="text-[9px] font-mono text-slate-500 mt-1">{item.epoch}</span>

                      {/* Tooltip */}
                      <div className="absolute bottom-full mb-1 hidden group-hover:block z-20 bg-slate-900 border border-slate-700 p-1.5 rounded text-[10px] font-mono text-slate-200 whitespace-nowrap shadow-xl">
                        <div>Epoch {item.epoch}</div>
                        <div className="text-cyan-400">Train: {item.trainAcc}%</div>
                        <div className="text-emerald-400">Val: {item.valAcc}%</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-center text-[10px] font-mono text-slate-500 mt-2">Training Epochs (1 – 50)</div>
              </div>

              {/* Loss Curve Card */}
              <div className="p-4 bg-slate-900/70 rounded-xl border border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-200">Cross-Entropy Loss Progression</span>
                  <div className="flex items-center gap-3 text-[10px] font-mono">
                    <span className="text-amber-400">■ Train Loss (0.24)</span>
                    <span className="text-rose-400">■ Val Loss (0.41)</span>
                  </div>
                </div>

                <div className="h-44 flex items-end gap-2 border-b border-l border-slate-700/80 px-2 pb-1">
                  {TRAINING_CURVES.map((item) => {
                    const trainHeight = Math.min(100, (item.trainLoss / 2.3) * 100);
                    const valHeight = Math.min(100, (item.valLoss / 2.3) * 100);
                    return (
                      <div key={item.epoch} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                        <div
                          className="w-full bg-amber-500/80 rounded-t transition-all"
                          style={{ height: `${trainHeight}%` }}
                        />
                        <div
                          className="w-full bg-rose-500/80 rounded-t -mt-1 transition-all"
                          style={{ height: `${valHeight}%` }}
                        />
                        <span className="text-[9px] font-mono text-slate-500 mt-1">{item.epoch}</span>

                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-1 hidden group-hover:block z-20 bg-slate-900 border border-slate-700 p-1.5 rounded text-[10px] font-mono text-slate-200 whitespace-nowrap shadow-xl">
                          <div>Epoch {item.epoch}</div>
                          <div className="text-amber-400">Train Loss: {item.trainLoss}</div>
                          <div className="text-rose-400">Val Loss: {item.valLoss}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="text-center text-[10px] font-mono text-slate-500 mt-2">Training Epochs (1 – 50)</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Interactive Trainer Simulator */}
        {activeTab === 'interactive' && (
          <div className="space-y-5">
            <p className="text-xs text-slate-400">
              Customize CNN training hyperparameters (Learning Rate, Optimizer, Batch Size, Dropout Rate) and simulate real-time gradient descent convergence.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 bg-slate-900/60 p-4 rounded-xl border border-slate-800 text-xs">
              <div>
                <label className="text-[11px] font-mono text-slate-400">Epochs: {epochs}</label>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="10"
                  value={epochs}
                  disabled={isTraining}
                  onChange={(e) => setEpochs(Number(e.target.value))}
                  className="w-full mt-1 accent-cyan-400"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400">Learning Rate: {learningRate}</label>
                <select
                  value={learningRate}
                  disabled={isTraining}
                  onChange={(e) => setLearningRate(Number(e.target.value))}
                  className="w-full mt-1 bg-slate-950 border border-slate-700 rounded p-1.5 text-white font-mono"
                >
                  <option value={0.01}>0.01 (Aggressive)</option>
                  <option value={0.001}>0.001 (Recommended)</option>
                  <option value={0.0001}>0.0001 (Fine-tuning)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400">Batch Size: {batchSize}</label>
                <select
                  value={batchSize}
                  disabled={isTraining}
                  onChange={(e) => setBatchSize(Number(e.target.value))}
                  className="w-full mt-1 bg-slate-950 border border-slate-700 rounded p-1.5 text-white font-mono"
                >
                  <option value={16}>16 (High stochasticity)</option>
                  <option value={32}>32 (Standard)</option>
                  <option value={64}>64 (Smooth gradient)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400">Optimizer: {optimizer}</label>
                <select
                  value={optimizer}
                  disabled={isTraining}
                  onChange={(e) => setOptimizer(e.target.value as 'Adam' | 'SGD' | 'RMSprop')}
                  className="w-full mt-1 bg-slate-950 border border-slate-700 rounded p-1.5 text-white font-mono"
                >
                  <option value="Adam">Adam (Adaptive Moment)</option>
                  <option value="RMSprop">RMSprop</option>
                  <option value="SGD">SGD + Momentum</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400">Dropout Rate: {dropout}</label>
                <input
                  type="range"
                  min="0.2"
                  max="0.6"
                  step="0.1"
                  value={dropout}
                  disabled={isTraining}
                  onChange={(e) => setDropout(Number(e.target.value))}
                  className="w-full mt-1 accent-purple-400"
                />
              </div>
            </div>

            {/* Run Button & Live Progress */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-900/90 rounded-xl border border-slate-800">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleStartTraining}
                  disabled={isTraining}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 flex items-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {isTraining ? (
                    <>
                      <RotateCcw className="w-4 h-4 animate-spin text-slate-950" />
                      <span>Training CNN... (Epoch {currentEpoch}/{epochs})</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>Simulate CNN Training</span>
                    </>
                  )}
                </button>

                <div className="font-mono text-xs text-slate-300">
                  Val Accuracy: <strong className="text-emerald-400">{simAccuracy}%</strong> • Loss:{' '}
                  <strong className="text-amber-400">{simLoss}</strong>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full md:w-64 bg-slate-950 rounded-full h-3 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-100"
                  style={{ width: `${trainProgress}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
