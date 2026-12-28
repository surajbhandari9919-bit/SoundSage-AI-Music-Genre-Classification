import React, { useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Upload,
  Mic,
  Disc,
  Sparkles,
  Repeat,
  Radio,
  Music2,
  FileAudio,
} from 'lucide-react';
import { ALL_GENRE_IDS, GENRE_DATA } from '../data/gtzanData';
import { GenreId } from '../types/genre';

interface AudioPlayerControllerProps {
  currentGenre: GenreId;
  onSelectGenre: (genre: GenreId) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onRestart: () => void;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  volume: number;
  onChangeVolume: (vol: number) => void;
  onFileUpload: (file: File) => void;
  isRecordingMic: boolean;
  onToggleMic: () => void;
  onClassify: () => void;
  isClassifying: boolean;
  customFileName?: string | null;
}

export const AudioPlayerController: React.FC<AudioPlayerControllerProps> = ({
  currentGenre,
  onSelectGenre,
  isPlaying,
  onTogglePlay,
  onRestart,
  currentTime,
  duration,
  onSeek,
  volume,
  onChangeVolume,
  onFileUpload,
  isRecordingMic,
  onToggleMic,
  onClassify,
  isClassifying,
  customFileName,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isLooping, setIsLooping] = useState<boolean>(true);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  return (
    <div className="w-full bg-slate-950 rounded-2xl border border-slate-800 shadow-xl p-4 md:p-5 space-y-4">
      {/* Top Genre Quick Selector Buttons */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <Disc className="w-3.5 h-3.5 text-cyan-400" />
            GTZAN Synthesized Genre Clips:
          </div>
          <span className="text-[10px] text-slate-500 font-mono">
            22,050 Hz Mono • Procedural Synthesis
          </span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
          {ALL_GENRE_IDS.map((gid) => {
            const g = GENRE_DATA[gid];
            const isSelected = currentGenre === gid && !customFileName;
            return (
              <button
                key={gid}
                onClick={() => onSelectGenre(gid)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800 text-white shadow-md ring-2 ring-cyan-400 font-semibold'
                    : 'bg-slate-900/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800/80'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: g.accentHex }}
                />
                <span className="capitalize">{g.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Audio File Indicator if active */}
      {customFileName && (
        <div className="p-2.5 bg-cyan-950/40 rounded-xl border border-cyan-800/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-cyan-300">
            <FileAudio className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="font-semibold truncate max-w-xs md:max-w-md">Loaded Audio: {customFileName}</span>
          </div>
          <button
            onClick={() => onSelectGenre('blues')}
            className="text-[11px] font-mono text-cyan-400 hover:text-white underline cursor-pointer"
          >
            Switch back to GTZAN presets
          </button>
        </div>
      )}

      {/* Main Transport Controls & Scrubber */}
      <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 space-y-3">
        {/* Scrubber Slider */}
        <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
          <span>{formatTime(currentTime)}</span>
          <div className="relative flex-1 group">
            <input
              type="range"
              min="0"
              max={duration || 8}
              step="0.05"
              value={currentTime}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
          </div>
          <span>{formatTime(duration)}</span>
        </div>

        {/* Buttons Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Play, Restart, Loop */}
          <div className="flex items-center gap-2">
            <button
              onClick={onTogglePlay}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 flex items-center justify-center shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
              title={isPlaying ? 'Pause Audio' : 'Play Audio'}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-slate-950" /> : <Play className="w-5 h-5 fill-slate-950 ml-0.5" />}
            </button>

            <button
              onClick={onRestart}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all cursor-pointer"
              title="Restart from beginning"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsLooping(!isLooping)}
              className={`p-2 rounded-lg transition-all cursor-pointer ${
                isLooping ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
              title="Toggle Loop playback"
            >
              <Repeat className="w-4 h-4" />
            </button>

            {/* Volume */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <button
                onClick={() => onChangeVolume(volume > 0 ? 0 : 0.8)}
                className="text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                {volume === 0 ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(e) => onChangeVolume(Number(e.target.value))}
                className="w-16 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>
          </div>

          {/* Upload & Mic Inputs */}
          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="audio/*,.mp3,.wav,.ogg,.m4a"
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-2 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
              title="Upload your own audio file (.mp3, .wav)"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              <span>Upload Clip</span>
            </button>

            <button
              onClick={onToggleMic}
              className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                isRecordingMic
                  ? 'bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-600/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
              }`}
              title="Record live audio from microphone"
            >
              <Mic className="w-3.5 h-3.5 text-rose-400" />
              <span>{isRecordingMic ? 'Stop Rec' : 'Live Mic'}</span>
            </button>

            {/* Primary Action Button: Predict Genre */}
            <button
              onClick={onClassify}
              disabled={isClassifying}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white flex items-center gap-1.5 shadow-lg shadow-purple-600/25 transition-all cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{isClassifying ? 'Analyzing Spectrogram...' : 'Classify with CNN'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
