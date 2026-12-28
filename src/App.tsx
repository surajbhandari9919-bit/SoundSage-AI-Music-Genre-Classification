import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  GraduationCap,
  Database,
  Sliders,
  Cpu,
  Layers,
  Sparkles,
  Waves,
  Music,
  Share2,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

import { GENRE_DATA, STUDENT_INFO, ALL_GENRE_IDS } from './data/gtzanData';
import { ClassificationResult, GenreId } from './types/genre';
import { AudioSynthesisEngine } from './utils/audioSynthesis';
import { AudioProcessor } from './utils/audioProcessing';
import { GenreCNNClassifier } from './utils/classifierModel';

import { ThreeSpectrogram3D } from './components/ThreeSpectrogram3D';
import { ThreeNeuralNetwork3D } from './components/ThreeNeuralNetwork3D';
import { ThreeVinylPlayer3D } from './components/ThreeVinylPlayer3D';
import { Spectrogram2DCanvas } from './components/Spectrogram2DCanvas';
import { AudioPlayerController } from './components/AudioPlayerController';
import { ClassificationResultCard } from './components/ClassificationResultCard';
import { PipelineStepper } from './components/PipelineStepper';
import { TrainingLabView } from './components/TrainingLabView';
import { AcademicReportModal } from './components/AcademicReportModal';
import { DatasetExplorer } from './components/DatasetExplorer';

export default function App() {
  // State for Genre & Audio
  const [selectedGenre, setSelectedGenre] = useState<GenreId>('blues');
  const [currentBuffer, setCurrentBuffer] = useState<AudioBuffer | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(8);
  const [volume, setVolume] = useState<number>(0.85);
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const [isRecordingMic, setIsRecordingMic] = useState<boolean>(false);

  // Spectrogram & Features State
  const [spectrogramMatrix, setSpectrogramMatrix] = useState<number[][]>([]);
  const [classificationResult, setClassificationResult] = useState<ClassificationResult | null>(null);
  const [isClassifying, setIsClassifying] = useState<boolean>(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.85);
  const [isAmbiguousActive, setIsAmbiguousActive] = useState<boolean>(false);

  // View Navigation
  const [activeView, setActiveView] = useState<'3d_spectrogram' | '2d_spectrogram' | '3d_cnn' | 'pipeline' | 'training_lab'>('3d_spectrogram');

  // Modals
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [isDatasetOpen, setIsDatasetOpen] = useState<boolean>(false);

  // Audio Playback References
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const startTimeRef = useRef<number>(0);
  const pauseOffsetRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const micChunksRef = useRef<Blob[]>([]);

  // Initialize or load audio track on genre change
  useEffect(() => {
    loadGenreTrack(selectedGenre);
  }, [selectedGenre]);

  const loadGenreTrack = async (genre: GenreId) => {
    // Stop any existing playback
    stopAudio();
    setCustomFileName(null);

    try {
      const buffer = await AudioSynthesisEngine.synthesizeGenreTrack(genre, 8);
      setCurrentBuffer(buffer);
      setDuration(buffer.duration);
      pauseOffsetRef.current = 0;
      setCurrentTime(0);

      // Process Spectrogram & extract features
      const channelData = buffer.getChannelData(0);
      const { melSpectrogram } = AudioProcessor.computeMelSpectrogram(channelData, buffer.sampleRate, 128);
      setSpectrogramMatrix(melSpectrogram);

      const features = AudioProcessor.extractAcousticFeatures(buffer);
      // Run automatic classification with dynamic threshold
      const result = await GenreCNNClassifier.classify(
        melSpectrogram,
        features,
        genre,
        confidenceThreshold,
        isAmbiguousActive
      );
      setClassificationResult(result);
    } catch (err) {
      console.error('Failed to synthesize genre audio:', err);
    }
  };

  const getAudioContext = (): AudioContext => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtxRef.current = new AudioCtx({ sampleRate: 22050 });
      gainNodeRef.current = audioCtxRef.current.createGain();
      gainNodeRef.current.gain.value = volume;
      gainNodeRef.current.connect(audioCtxRef.current.destination);
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  };

  const startPlayback = (offset = 0) => {
    if (!currentBuffer) return;
    const ctx = getAudioContext();

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      } catch {
        // ignore
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = currentBuffer;
    source.loop = true;

    if (gainNodeRef.current) {
      source.connect(gainNodeRef.current);
    }

    startTimeRef.current = ctx.currentTime - offset;
    source.start(0, offset % currentBuffer.duration);
    sourceNodeRef.current = source;
    setIsPlaying(true);

    // Start RAF time updater
    const updateTime = () => {
      if (!ctx || !currentBuffer) return;
      const elapsed = (ctx.currentTime - startTimeRef.current) % currentBuffer.duration;
      setCurrentTime(elapsed);
      rafIdRef.current = requestAnimationFrame(updateTime);
    };
    rafIdRef.current = requestAnimationFrame(updateTime);
  };

  const pausePlayback = () => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
        sourceNodeRef.current.disconnect();
      } catch {
        // ignore
      }
      sourceNodeRef.current = null;
    }
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
    }
    pauseOffsetRef.current = currentTime;
    setIsPlaying(false);
  };

  const stopAudio = () => {
    pausePlayback();
    pauseOffsetRef.current = 0;
    setCurrentTime(0);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      pausePlayback();
    } else {
      startPlayback(pauseOffsetRef.current);
    }
  };

  const handleRestart = () => {
    pausePlayback();
    pauseOffsetRef.current = 0;
    setCurrentTime(0);
    startPlayback(0);
  };

  const handleSeek = (newTimeSec: number) => {
    pauseOffsetRef.current = newTimeSec;
    setCurrentTime(newTimeSec);
    if (isPlaying) {
      startPlayback(newTimeSec);
    }
  };

  const handleChangeVolume = (newVol: number) => {
    setVolume(newVol);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = newVol;
    }
  };

  // Handle Custom File Upload
  const handleFileUpload = async (file: File) => {
    stopAudio();
    setCustomFileName(file.name);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const ctx = getAudioContext();
      const rawDecoded = await ctx.decodeAudioData(arrayBuffer);
      const standardized = await AudioProcessor.standardizeAudioBuffer(rawDecoded);

      setCurrentBuffer(standardized);
      setDuration(standardized.duration);
      pauseOffsetRef.current = 0;
      setCurrentTime(0);

      // Compute Mel Spectrogram
      const channelData = standardized.getChannelData(0);
      const { melSpectrogram } = AudioProcessor.computeMelSpectrogram(channelData, standardized.sampleRate, 128);
      setSpectrogramMatrix(melSpectrogram);

      // Extract features & Classify with dynamic threshold
      const features = AudioProcessor.extractAcousticFeatures(standardized);
      const result = await GenreCNNClassifier.classify(
        melSpectrogram,
        features,
        undefined,
        confidenceThreshold,
        isAmbiguousActive
      );
      setClassificationResult(result);

      // Trigger Confetti if threshold met
      if (result.meetsThreshold) {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    } catch (err) {
      console.error('Error processing audio file:', err);
      alert('Unable to decode this audio file. Please upload an MP3 or WAV audio clip.');
    }
  };

  // Live Microphone Recording
  const handleToggleMic = async () => {
    if (isRecordingMic) {
      // Stop recording
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecordingMic(false);
    } else {
      stopAudio();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        micChunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            micChunksRef.current.push(e.data);
          }
        };

        mediaRecorder.onstop = async () => {
          stream.getTracks().forEach((track) => track.stop());
          const audioBlob = new Blob(micChunksRef.current, { type: 'audio/webm' });
          const arrayBuffer = await audioBlob.arrayBuffer();
          const ctx = getAudioContext();
          const decoded = await ctx.decodeAudioData(arrayBuffer);
          const standardized = await AudioProcessor.standardizeAudioBuffer(decoded);

          setCurrentBuffer(standardized);
          setDuration(standardized.duration);
          setCustomFileName('Live Microphone Sample');

          const channelData = standardized.getChannelData(0);
          const { melSpectrogram } = AudioProcessor.computeMelSpectrogram(channelData, standardized.sampleRate, 128);
          setSpectrogramMatrix(melSpectrogram);

          const features = AudioProcessor.extractAcousticFeatures(standardized);
          const result = await GenreCNNClassifier.classify(
            melSpectrogram,
            features,
            undefined,
            confidenceThreshold,
            isAmbiguousActive
          );
          setClassificationResult(result);
        };

        mediaRecorder.start();
        setIsRecordingMic(true);

        // Auto stop after 5 seconds of recording
        setTimeout(() => {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop();
            setIsRecordingMic(false);
          }
        }, 5000);
      } catch (err) {
        console.error('Microphone access denied:', err);
        alert('Microphone permission denied or not supported in this environment.');
      }
    }
  };

  // Re-run CNN classification with animation
  const handleClassify = async () => {
    if (!currentBuffer) return;
    setIsClassifying(true);

    setTimeout(async () => {
      const channelData = currentBuffer.getChannelData(0);
      const { melSpectrogram } = AudioProcessor.computeMelSpectrogram(channelData, currentBuffer.sampleRate, 128);
      const features = AudioProcessor.extractAcousticFeatures(currentBuffer);
      const result = await GenreCNNClassifier.classify(
        melSpectrogram,
        features,
        customFileName ? undefined : selectedGenre,
        confidenceThreshold,
        isAmbiguousActive
      );
      setClassificationResult(result);
      setIsClassifying(false);

      if (result.meetsThreshold) {
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.6 },
        });
      }
    }, 400);
  };

  // Dynamic threshold change handler
  const handleThresholdChange = async (newThreshold: number) => {
    setConfidenceThreshold(newThreshold);
    if (currentBuffer && spectrogramMatrix.length > 0) {
      const features = AudioProcessor.extractAcousticFeatures(currentBuffer);
      const result = await GenreCNNClassifier.classify(
        spectrogramMatrix,
        features,
        customFileName ? undefined : selectedGenre,
        newThreshold,
        isAmbiguousActive
      );
      setClassificationResult(result);
    }
  };

  // Ambiguity mode toggle handler
  const handleToggleAmbiguity = async () => {
    const nextAmbiguous = !isAmbiguousActive;
    setIsAmbiguousActive(nextAmbiguous);
    if (currentBuffer && spectrogramMatrix.length > 0) {
      const features = AudioProcessor.extractAcousticFeatures(currentBuffer);
      const result = await GenreCNNClassifier.classify(
        spectrogramMatrix,
        features,
        customFileName ? undefined : selectedGenre,
        confidenceThreshold,
        nextAmbiguous
      );
      setClassificationResult(result);
    }
  };

  const currentGenreInfo = GENRE_DATA[selectedGenre];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Academic Header Bar */}
      <header className="bg-slate-900/90 border-b border-slate-800 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Student Credential */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 text-white">
              <Waves className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm md:text-base font-extrabold text-white tracking-tight">
                  Music Genre Classification
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800">
                  CNN + Audio Spectrograms
                </span>
              </div>
              <div className="text-xs text-slate-400 font-mono flex items-center gap-2">
                <span>Student: <strong className="text-slate-200">{STUDENT_INFO.name}</strong></span>
                <span className="text-slate-600">•</span>
                <span>Reg No: <strong className="text-cyan-400">{STUDENT_INFO.registerNo}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Header Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDatasetOpen(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>GTZAN Dataset</span>
            </button>

            <button
              onClick={() => setIsReportOpen(true)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white flex items-center gap-1.5 shadow-md shadow-purple-600/20 transition-all cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 text-purple-200" />
              <span>Project Report & Dossier</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-6 space-y-6">
        {/* View Switcher Navigation Tabs */}
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-thin">
            <button
              onClick={() => setActiveView('3d_spectrogram')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeView === '3d_spectrogram'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Waves className="w-4 h-4" />
              <span>3D Spectrogram Waterfall</span>
            </button>

            <button
              onClick={() => setActiveView('2d_spectrogram')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeView === '2d_spectrogram'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>2D Mel Spectrogram & Waveform</span>
            </button>

            <button
              onClick={() => setActiveView('3d_cnn')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeView === '3d_cnn'
                  ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>3D CNN Architecture Visualizer</span>
            </button>

            <button
              onClick={() => setActiveView('pipeline')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeView === 'pipeline'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>5-Step Pipeline Walkthrough</span>
            </button>

            <button
              onClick={() => setActiveView('training_lab')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                activeView === 'training_lab'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Model Benchmark & Training Lab</span>
            </button>
          </div>

          <div className="text-xs font-mono text-slate-400 hidden lg:flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>22,050 Hz STFT</span>
            </span>
            <span className="text-slate-600">•</span>
            <span
              className={`px-2 py-0.5 rounded-full border text-[11px] flex items-center gap-1 ${
                classificationResult?.meetsThreshold
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                  : 'bg-amber-950/80 text-amber-300 border-amber-800 animate-pulse font-semibold'
              }`}
            >
              <span>Threshold: {(confidenceThreshold * 100).toFixed(0)}%</span>
              <span>{classificationResult?.meetsThreshold ? '✓' : '⚠️'}</span>
            </span>
          </div>
        </div>

        {/* Dynamic Main Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Visualizer Area (8 cols on large screens) */}
          <div className="lg:col-span-8 space-y-6">
            {activeView === '3d_spectrogram' && (
              <ThreeSpectrogram3D
                spectrogramMatrix={spectrogramMatrix}
                isPlaying={isPlaying}
                currentTime={currentTime}
                duration={duration}
                colorScheme="cyber"
              />
            )}

            {activeView === '2d_spectrogram' && (
              <Spectrogram2DCanvas
                spectrogramMatrix={spectrogramMatrix}
                audioBuffer={currentBuffer}
                currentTime={currentTime}
                duration={duration}
                onSeek={handleSeek}
              />
            )}

            {activeView === '3d_cnn' && (
              <ThreeNeuralNetwork3D
                spectrogramMatrix={spectrogramMatrix}
                activeGenreName={classificationResult ? GENRE_DATA[classificationResult.predictedGenre].name : currentGenreInfo.name}
              />
            )}

            {activeView === 'pipeline' && (
              <PipelineStepper
                currentResult={classificationResult}
                activeGenre={selectedGenre}
              />
            )}

            {activeView === 'training_lab' && (
              <TrainingLabView />
            )}

            {/* Audio Player Controller Bar */}
            <AudioPlayerController
              currentGenre={selectedGenre}
              onSelectGenre={setSelectedGenre}
              isPlaying={isPlaying}
              onTogglePlay={handleTogglePlay}
              onRestart={handleRestart}
              currentTime={currentTime}
              duration={duration}
              onSeek={handleSeek}
              volume={volume}
              onChangeVolume={handleChangeVolume}
              onFileUpload={handleFileUpload}
              isRecordingMic={isRecordingMic}
              onToggleMic={handleToggleMic}
              onClassify={handleClassify}
              isClassifying={isClassifying}
              customFileName={customFileName}
            />
          </div>

          {/* Right Column: 3D Turntable + Classification Predictions (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* 3D Spinning Vinyl Record Turntable */}
            <ThreeVinylPlayer3D
              currentGenre={currentGenreInfo}
              isPlaying={isPlaying}
              bpm={classificationResult?.features.tempoBPM || currentGenreInfo.typicalBPM}
            />

            {/* Neural Network Classification Result Card with Dynamic Threshold & Warning */}
            <ClassificationResultCard
              result={classificationResult}
              onExploreGenre={(gid) => setSelectedGenre(gid as GenreId)}
              confidenceThreshold={confidenceThreshold}
              onThresholdChange={handleThresholdChange}
              isAmbiguousActive={isAmbiguousActive}
              onToggleAmbiguity={handleToggleAmbiguity}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto bg-slate-900/60 border-t border-slate-800/80 py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <strong>Music Genre Classification Using CNN and Audio Spectrograms</strong> • Student:{' '}
            <span className="text-slate-300 font-medium">{STUDENT_INFO.name}</span> (Reg No:{' '}
            <span className="text-cyan-400 font-mono">{STUDENT_INFO.registerNo}</span>)
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span>Dataset: GTZAN (10 Genres)</span>
            <span>•</span>
            <span>Sampling: 22,050 Hz STFT</span>
            <span>•</span>
            <button
              onClick={() => setIsReportOpen(true)}
              className="text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
            >
              Academic Report
            </button>
          </div>
        </div>
      </footer>

      {/* Academic Project Report Dossier Modal */}
      <AcademicReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />

      {/* GTZAN Dataset Explorer Modal */}
      <DatasetExplorer
        isOpen={isDatasetOpen}
        onClose={() => setIsDatasetOpen(false)}
        selectedGenre={selectedGenre}
        onSelectGenre={(gid) => setSelectedGenre(gid)}
      />
    </div>
  );
}
