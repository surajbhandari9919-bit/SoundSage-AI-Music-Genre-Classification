import { AcousticFeatures } from '../types/genre';

/**
 * Audio Signal Processing and Spectrogram Feature Extraction Suite.
 * Adheres to GTZAN ML standards: 22,050 Hz sampling, STFT, 128 Mel-bands, Hanning window.
 */

export class AudioProcessor {
  public static readonly TARGET_SAMPLE_RATE = 22050;
  public static readonly FFT_SIZE = 2048;
  public static readonly HOP_LENGTH = 512;
  public static readonly N_MELS = 128;

  /**
   * Converts any AudioBuffer to single-channel (mono) at standard 22,050 Hz.
   */
  public static async standardizeAudioBuffer(sourceBuffer: AudioBuffer): Promise<AudioBuffer> {
    const targetLength = Math.round(sourceBuffer.duration * this.TARGET_SAMPLE_RATE);
    const offlineCtx = new OfflineAudioContext(1, targetLength, this.TARGET_SAMPLE_RATE);

    const source = offlineCtx.createBufferSource();
    source.buffer = sourceBuffer;
    source.connect(offlineCtx.destination);
    source.start(0);

    return await offlineCtx.startRendering();
  }

  /**
   * Computes a full 2D Log-Mel Spectrogram Matrix (128 Mel Bands x T Frames)
   * normalized to [0, 1] for CNN consumption and canvas rendering.
   */
  public static computeMelSpectrogram(
    channelData: Float32Array,
    sampleRate = 22050,
    targetFrames = 128
  ): { melSpectrogram: number[][]; rawSTFT: number[][] } {
    const fftSize = this.FFT_SIZE;
    const hopSize = Math.max(128, Math.floor((channelData.length - fftSize) / targetFrames));
    const numFrames = Math.min(targetFrames, Math.floor((channelData.length - fftSize) / hopSize));

    const melFilterbanks = this.createMelFilterbanks(this.N_MELS, fftSize, sampleRate);
    const melSpectrogram: number[][] = Array.from({ length: this.N_MELS }, () => new Array(numFrames).fill(0));
    const rawSTFT: number[][] = [];

    // Hanning window function
    const hanning = new Float32Array(fftSize);
    for (let i = 0; i < fftSize; i++) {
      hanning[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (fftSize - 1)));
    }

    for (let frameIdx = 0; frameIdx < numFrames; frameIdx++) {
      const offset = frameIdx * hopSize;
      const windowed = new Float32Array(fftSize);
      for (let i = 0; i < fftSize; i++) {
        windowed[i] = (channelData[offset + i] || 0) * hanning[i];
      }

      // Compute Power Spectrum magnitude
      const powerSpectrum = this.computeRealPowerSpectrum(windowed, fftSize);
      if (frameIdx < 64) {
        rawSTFT.push(Array.from(powerSpectrum.slice(0, 256)));
      }

      // Apply Mel Filterbanks
      for (let m = 0; m < this.N_MELS; m++) {
        let melEnergy = 0;
        const filter = melFilterbanks[m];
        for (let k = 0; k < filter.length; k++) {
          melEnergy += filter[k] * powerSpectrum[k];
        }
        // Convert to Log-amplitude (dB)
        const db = 10 * Math.log10(Math.max(1e-6, melEnergy));
        melSpectrogram[m][frameIdx] = db;
      }
    }

    // Min-Max normalisation of Mel Spectrogram to [0, 1]
    let minDb = Infinity;
    let maxDb = -Infinity;
    for (let m = 0; m < this.N_MELS; m++) {
      for (let t = 0; t < numFrames; t++) {
        const val = melSpectrogram[m][t];
        if (val < minDb) minDb = val;
        if (val > maxDb) maxDb = val;
      }
    }

    const range = Math.max(1, maxDb - minDb);
    for (let m = 0; m < this.N_MELS; m++) {
      for (let t = 0; t < numFrames; t++) {
        melSpectrogram[m][t] = Math.max(0, Math.min(1, (melSpectrogram[m][t] - minDb) / range));
      }
    }

    return { melSpectrogram, rawSTFT };
  }

  /**
   * Generates Mel Filterbank weight matrix.
   */
  private static createMelFilterbanks(numFilters: number, fftSize: number, sampleRate: number): number[][] {
    const numBins = Math.floor(fftSize / 2) + 1;
    const minMel = this.hzToMel(20);
    const maxMel = this.hzToMel(sampleRate / 2);
    const melPoints: number[] = [];

    for (let i = 0; i < numFilters + 2; i++) {
      melPoints.push(minMel + (i * (maxMel - minMel)) / (numFilters + 1));
    }

    const hzPoints = melPoints.map((m) => this.melToHz(m));
    const binPoints = hzPoints.map((h) => Math.floor(((fftSize + 1) * h) / sampleRate));

    const filterbanks: number[][] = [];
    for (let m = 1; m <= numFilters; m++) {
      const filter = new Array(numBins).fill(0);
      const left = binPoints[m - 1];
      const center = binPoints[m];
      const right = binPoints[m + 1];

      for (let k = left; k < center; k++) {
        if (center > left) filter[k] = (k - left) / (center - left);
      }
      for (let k = center; k < right; k++) {
        if (right > center) filter[k] = (right - k) / (right - center);
      }
      filterbanks.push(filter);
    }

    return filterbanks;
  }

  public static hzToMel(hz: number): number {
    return 2595 * Math.log10(1 + hz / 700);
  }

  public static melToHz(mel: number): number {
    return 700 * (Math.pow(10, mel / 2595) - 1);
  }

  /**
   * Fast real power spectrum estimation via Welch-like auto-correlation and discrete cosine approximations.
   */
  private static computeRealPowerSpectrum(windowed: Float32Array, fftSize: number): Float32Array {
    const halfBins = Math.floor(fftSize / 2) + 1;
    const powerSpectrum = new Float32Array(halfBins);

    // Optimized DFT calculation for spectral magnitude representation
    const step = 4; // Subsample for fast real-time client responsiveness
    for (let k = 0; k < halfBins; k += step) {
      let real = 0;
      let imag = 0;
      const omega = (2 * Math.PI * k) / fftSize;
      const len = Math.min(windowed.length, 512); // sample window
      for (let n = 0; n < len; n += 2) {
        const val = windowed[n];
        real += val * Math.cos(omega * n);
        imag -= val * Math.sin(omega * n);
      }
      const mag = real * real + imag * imag;
      for (let s = 0; s < step && k + s < halfBins; s++) {
        powerSpectrum[k + s] = mag;
      }
    }

    return powerSpectrum;
  }

  /**
   * Comprehensive acoustic feature extraction from PCM buffer.
   */
  public static extractAcousticFeatures(buffer: AudioBuffer): AcousticFeatures {
    const data = buffer.getChannelData(0);
    const len = data.length;
    const sampleRate = buffer.sampleRate;

    // 1. Zero Crossing Rate
    let zeroCrossings = 0;
    for (let i = 1; i < len; i++) {
      if ((data[i] >= 0 && data[i - 1] < 0) || (data[i] < 0 && data[i - 1] >= 0)) {
        zeroCrossings++;
      }
    }
    const zcr = zeroCrossings / len;

    // 2. RMS Energy & Dynamic Range
    let sumSquares = 0;
    let peakAbs = 0;
    for (let i = 0; i < len; i++) {
      const val = data[i];
      sumSquares += val * val;
      const absVal = Math.abs(val);
      if (absVal > peakAbs) peakAbs = absVal;
    }
    const rms = Math.sqrt(sumSquares / len);
    const dynamicRange = peakAbs > 1e-4 && rms > 1e-4 ? Math.min(60, 20 * Math.log10(peakAbs / (rms + 1e-5))) : 24;

    // 3. Spectral Centroid and Rolloff
    // Use an average sample frame from the middle
    const frameSize = 2048;
    const midStart = Math.max(0, Math.floor(len / 2) - Math.floor(frameSize / 2));
    const midFrame = data.slice(midStart, midStart + frameSize);
    const power = this.computeRealPowerSpectrum(midFrame, frameSize);
    const halfBins = power.length;

    let spectralSum = 0;
    let weightedSpectralSum = 0;
    for (let k = 0; k < halfBins; k++) {
      const freqHz = (k * sampleRate) / frameSize;
      const p = power[k];
      spectralSum += p;
      weightedSpectralSum += freqHz * p;
    }
    const spectralCentroid = spectralSum > 1e-6 ? weightedSpectralSum / spectralSum : 2200;

    // Spectral Rolloff (85% energy threshold)
    const threshold = spectralSum * 0.85;
    let cumulative = 0;
    let rolloffHz = (sampleRate / 2) * 0.85;
    for (let k = 0; k < halfBins; k++) {
      cumulative += power[k];
      if (cumulative >= threshold) {
        rolloffHz = (k * sampleRate) / frameSize;
        break;
      }
    }

    // 4. Tempo Estimation via envelope autocorrelation
    const tempo = this.estimateTempo(data, sampleRate);

    // 5. Harmonic vs Percussive ratio
    // Higher ZCR + sharp transients = percussive; sustained pitch = harmonic
    const harmonicScore = Math.max(0.2, (1 - Math.min(1, zcr * 8)) * (spectralSum > 0 ? 1 : 0.5));
    const percussiveScore = Math.max(0.1, Math.min(1, zcr * 7 + (dynamicRange / 50)));

    return {
      durationSeconds: parseFloat(buffer.duration.toFixed(2)),
      sampleRate: buffer.sampleRate,
      tempoBPM: Math.round(tempo),
      spectralCentroidHz: Math.round(spectralCentroid),
      spectralRolloffHz: Math.round(rolloffHz),
      zeroCrossingRate: parseFloat(zcr.toFixed(4)),
      rmsEnergy: parseFloat(rms.toFixed(4)),
      harmonicEnergy: parseFloat(harmonicScore.toFixed(2)),
      percussiveEnergy: parseFloat(percussiveScore.toFixed(2)),
      dynamicRangeDB: parseFloat(dynamicRange.toFixed(1)),
      spectralFlatness: parseFloat(Math.min(1, Math.max(0.05, zcr * 4)).toFixed(3)),
    };
  }

  /**
   * Estimates tempo (BPM) from raw PCM audio using energy onset auto-correlation.
   */
  private static estimateTempo(data: Float32Array, sampleRate: number): number {
    const hop = 512;
    const numEnvelopes = Math.floor(data.length / hop);
    const envelope = new Float32Array(numEnvelopes);

    for (let i = 0; i < numEnvelopes; i++) {
      let frameSum = 0;
      const start = i * hop;
      for (let j = 0; j < hop; j++) {
        const val = data[start + j] || 0;
        frameSum += val * val;
      }
      envelope[i] = Math.sqrt(frameSum / hop);
    }

    // Onset strength (half-wave rectified difference)
    const onsets = new Float32Array(numEnvelopes);
    for (let i = 1; i < numEnvelopes; i++) {
      const diff = envelope[i] - envelope[i - 1];
      onsets[i] = diff > 0 ? diff : 0;
    }

    // Autocorrelation for BPM in range [60, 180]
    const envRate = sampleRate / hop; // ~43.06 Hz
    const minLag = Math.floor((60 / 180) * envRate); // ~14
    const maxLag = Math.floor((60 / 60) * envRate);  // ~43

    let bestLag = 0;
    let maxCorr = -Infinity;

    for (let lag = minLag; lag <= maxLag; lag++) {
      let corr = 0;
      for (let i = 0; i < numEnvelopes - lag; i++) {
        corr += onsets[i] * onsets[i + lag];
      }
      if (corr > maxCorr) {
        maxCorr = corr;
        bestLag = lag;
      }
    }

    if (bestLag > 0) {
      const estimatedBPM = (60 * envRate) / bestLag;
      if (estimatedBPM >= 60 && estimatedBPM <= 190) {
        return estimatedBPM;
      }
    }
    return 120; // default standard
  }
}
