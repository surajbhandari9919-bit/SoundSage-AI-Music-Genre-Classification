import React, { useEffect, useRef, useState } from 'react';
import { AudioProcessor } from '../utils/audioProcessing';

interface Spectrogram2DCanvasProps {
  spectrogramMatrix?: number[][];
  audioBuffer?: AudioBuffer | null;
  currentTime: number;
  duration: number;
  onSeek?: (timeSec: number) => void;
}

export const Spectrogram2DCanvas: React.FC<Spectrogram2DCanvasProps> = ({
  spectrogramMatrix,
  audioBuffer,
  currentTime,
  duration,
  onSeek,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTab, setActiveTab] = useState<'spectrogram' | 'waveform'>('spectrogram');
  const [colormap, setColormap] = useState<'magma' | 'viridis' | 'plasma' | 'cyber'>('magma');
  const [hoverInfo, setHoverInfo] = useState<{ timeSec: number; freqHz: number; db: number; x: number; y: number } | null>(null);

  // Render Spectrogram or Waveform onto 2D Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear background
    ctx.fillStyle = '#060814';
    ctx.fillRect(0, 0, width, height);

    if (activeTab === 'spectrogram') {
      renderSpectrogram(ctx, width, height);
    } else {
      renderWaveform(ctx, width, height);
    }

    // Render Playhead vertical indicator
    if (duration > 0) {
      const playProgress = Math.min(1, Math.max(0, currentTime / duration));
      const playX = playProgress * width;

      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(playX, 0);
      ctx.lineTo(playX, height);
      ctx.stroke();

      // Playhead handle top
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(playX, 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }, [spectrogramMatrix, audioBuffer, activeTab, colormap, currentTime, duration]);

  const renderSpectrogram = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const nBins = spectrogramMatrix?.length || 128;
    const nFrames = spectrogramMatrix?.[0]?.length || 64;

    const colWidth = width / nFrames;
    const rowHeight = height / nBins;

    for (let m = 0; m < nBins; m++) {
      // Invert Y so low frequencies are at the bottom
      const y = height - (m + 1) * rowHeight;
      for (let t = 0; t < nFrames; t++) {
        let val = spectrogramMatrix ? spectrogramMatrix[m][t] : 0;
        // Aesthetic fallback if no matrix yet
        if (!spectrogramMatrix) {
          val = (Math.sin(t * 0.2 + m * 0.1) + 1) * 0.35 + (m < 20 ? 0.3 : 0.05);
        }
        ctx.fillStyle = getColormapHex(val, colormap);
        ctx.fillRect(t * colWidth, y, Math.ceil(colWidth), Math.ceil(rowHeight));
      }
    }

    // Subtle horizontal grid lines for frequency marks
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((frac) => {
      ctx.beginPath();
      ctx.moveTo(0, height * frac);
      ctx.lineTo(width, height * frac);
      ctx.stroke();
    });
  };

  const renderWaveform = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    if (!audioBuffer) {
      // Dummy waveform
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x < width; x++) {
        const y = height / 2 + Math.sin(x * 0.05) * Math.sin(x * 0.01) * (height * 0.35);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      return;
    }

    const data = audioBuffer.getChannelData(0);
    const step = Math.ceil(data.length / width);
    const amp = height / 2;

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#22d3ee';
    ctx.fillStyle = 'rgba(34, 211, 238, 0.15)';

    ctx.beginPath();
    ctx.moveTo(0, amp);

    // Top half
    for (let i = 0; i < width; i++) {
      let min = 1.0;
      let max = -1.0;
      for (let j = 0; j < step; j++) {
        const datum = data[i * step + j] || 0;
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }
      ctx.lineTo(i, amp - max * amp * 0.95);
    }

    // Bottom half
    for (let i = width - 1; i >= 0; i--) {
      let min = 1.0;
      let max = -1.0;
      for (let j = 0; j < step; j++) {
        const datum = data[i * step + j] || 0;
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }
      ctx.lineTo(i, amp - min * amp * 0.95);
    }

    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center zero-crossing line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.beginPath();
    ctx.moveTo(0, amp);
    ctx.lineTo(width, amp);
    ctx.stroke();
  };

  const getColormapHex = (v: number, scheme: string): string => {
    const val = Math.max(0, Math.min(1, v));
    if (scheme === 'magma') {
      const r = Math.round(Math.min(255, val * 1.5 * 255));
      const g = Math.round(Math.max(0, (val - 0.3) * 1.6 * 255));
      const b = Math.round(Math.max(0, (0.6 - val) * 1.2 * 255 + val * 0.3 * 255));
      return `rgb(${r}, ${g}, ${b})`;
    } else if (scheme === 'viridis') {
      const r = Math.round(val > 0.6 ? (val - 0.6) * 2.5 * 255 : 0.28 * (1 - val) * 255);
      const g = Math.round(val * 1.05 * 255);
      const b = Math.round((1 - val) * 0.85 * 255 + 20);
      return `rgb(${r}, ${g}, ${b})`;
    } else if (scheme === 'plasma') {
      const r = Math.round(val * 255);
      const g = Math.round(Math.sin(val * Math.PI) * 200);
      const b = Math.round((1 - val) * 255);
      return `rgb(${r}, ${g}, ${b})`;
    } else {
      // Cyber
      const r = Math.round(val * 240);
      const g = Math.round(Math.max(10, (1 - Math.abs(val - 0.5) * 2) * 240));
      const b = Math.round((1 - val) * 255);
      return `rgb(${r}, ${g}, ${b})`;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const normX = mouseX / rect.width;
    const normY = 1 - mouseY / rect.height; // 0 at bottom, 1 at top

    const timeSec = normX * (duration || 8);
    const melVal = normY * AudioProcessor.hzToMel(11025);
    const freqHz = AudioProcessor.melToHz(melVal);

    let dbVal = -20;
    if (spectrogramMatrix && spectrogramMatrix.length > 0) {
      const mIdx = Math.floor(normY * spectrogramMatrix.length);
      const tIdx = Math.floor(normX * (spectrogramMatrix[0]?.length || 1));
      const normalizedVal = spectrogramMatrix[mIdx]?.[tIdx] || 0;
      dbVal = Math.round(-80 + normalizedVal * 80);
    }

    setHoverInfo({
      timeSec: parseFloat(timeSec.toFixed(2)),
      freqHz: Math.round(freqHz),
      db: dbVal,
      x: mouseX,
      y: mouseY,
    });
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onSeek || duration <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const frac = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(frac * duration);
  };

  return (
    <div className="relative w-full bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-xl flex flex-col">
      {/* Top Header Controls */}
      <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setActiveTab('spectrogram')}
            className={`px-3 py-1 rounded-lg font-medium transition-all ${
              activeTab === 'spectrogram'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            2D Mel Spectrogram (128 Bands)
          </button>
          <button
            onClick={() => setActiveTab('waveform')}
            className={`px-3 py-1 rounded-lg font-medium transition-all ${
              activeTab === 'waveform'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Time-Domain Waveform
          </button>
        </div>

        {activeTab === 'spectrogram' && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Colormap:</span>
            {(['magma', 'viridis', 'plasma', 'cyber'] as const).map((map) => (
              <button
                key={map}
                onClick={() => setColormap(map)}
                className={`px-2 py-0.5 rounded text-[11px] capitalize transition-all ${
                  colormap === map
                    ? 'bg-slate-700 text-white font-semibold border border-slate-600'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {map}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Canvas View with Frequency Y-Axis */}
      <div className="relative flex w-full h-[230px]">
        {/* Frequency Labels on Left */}
        {activeTab === 'spectrogram' && (
          <div className="w-14 bg-slate-950 flex flex-col justify-between py-2 pl-2 pr-1 text-[9px] font-mono text-slate-500 border-r border-slate-800/80 select-none">
            <span>11.0 kHz</span>
            <span>5.5 kHz</span>
            <span>2.2 kHz</span>
            <span>800 Hz</span>
            <span>120 Hz</span>
            <span>20 Hz</span>
          </div>
        )}

        {/* Canvas */}
        <div className="relative flex-1 h-full cursor-crosshair">
          <canvas
            ref={canvasRef}
            width={800}
            height={230}
            className="w-full h-full block"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoverInfo(null)}
            onClick={handleCanvasClick}
          />

          {/* Hover Floating Tooltip */}
          {hoverInfo && activeTab === 'spectrogram' && (
            <div
              className="absolute pointer-events-none z-20 px-2 py-1 bg-slate-900/95 border border-cyan-500/50 rounded-md text-[11px] font-mono text-cyan-200 shadow-xl backdrop-blur-md transform -translate-x-1/2 -translate-y-12"
              style={{ left: hoverInfo.x, top: hoverInfo.y }}
            >
              <div>Time: <strong className="text-white">{hoverInfo.timeSec}s</strong></div>
              <div>Freq: <strong className="text-cyan-300">{hoverInfo.freqHz} Hz</strong></div>
              <div>Power: <strong className="text-amber-300">{hoverInfo.db} dB</strong></div>
            </div>
          )}
        </div>
      </div>

      {/* Time Axis X-Axis Footer */}
      <div className="px-4 py-1.5 bg-slate-900/60 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <span>0.00s</span>
        <span>{(duration * 0.25).toFixed(2)}s</span>
        <span>{(duration * 0.5).toFixed(2)}s</span>
        <span>{(duration * 0.75).toFixed(2)}s</span>
        <span>{duration.toFixed(2)}s</span>
      </div>
    </div>
  );
};
