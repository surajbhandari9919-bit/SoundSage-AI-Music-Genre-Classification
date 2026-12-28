import { GenreId } from '../types/genre';

/**
 * Procedural Web Audio Engine for GTZAN Genre Synthesizers.
 * Generates authentic 8-second audio buffers at 22,050 Hz with genre-accurate
 * instrumentation, rhythmic cadence, harmonic progressions, and spectral signatures.
 */

export class AudioSynthesisEngine {
  private static audioCtx: AudioContext | null = null;

  public static getAudioContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtxClass({ sampleRate: 22050 });
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * Generates an offline synthesized AudioBuffer for a specific genre at 22,050 Hz.
   */
  public static async synthesizeGenreTrack(genre: GenreId, durationSec = 8): Promise<AudioBuffer> {
    const sampleRate = 22050;
    const offlineCtx = new OfflineAudioContext(1, sampleRate * durationSec, sampleRate);

    switch (genre) {
      case 'blues':
        this.renderBlues(offlineCtx, durationSec);
        break;
      case 'classical':
        this.renderClassical(offlineCtx, durationSec);
        break;
      case 'country':
        this.renderCountry(offlineCtx, durationSec);
        break;
      case 'disco':
        this.renderDisco(offlineCtx, durationSec);
        break;
      case 'hiphop':
        this.renderHiphop(offlineCtx, durationSec);
        break;
      case 'jazz':
        this.renderJazz(offlineCtx, durationSec);
        break;
      case 'metal':
        this.renderMetal(offlineCtx, durationSec);
        break;
      case 'pop':
        this.renderPop(offlineCtx, durationSec);
        break;
      case 'reggae':
        this.renderReggae(offlineCtx, durationSec);
        break;
      case 'rock':
      default:
        this.renderRock(offlineCtx, durationSec);
        break;
    }

    return await offlineCtx.startRendering();
  }

  // --- Genre Renderers ---

  private static renderBlues(ctx: OfflineAudioContext, duration: number) {
    const bpm = 90;
    const beatSec = 60 / bpm;
    // Walking bass line: E2 -> G2 -> A2 -> Bb2 -> B2 -> A2 -> G2 -> E2
    const bassNotes = [82.41, 98.0, 110.0, 116.54, 123.47, 110.0, 98.0, 82.41];
    let time = 0;
    let noteIdx = 0;
    while (time < duration) {
      this.playBassPluck(ctx, bassNotes[noteIdx % bassNotes.length], time, beatSec * 0.9, 'triangle', 0.4);
      // Hi-hat shuffle swing
      this.playNoisePercussion(ctx, time, 0.05, 3000, 0.1);
      this.playNoisePercussion(ctx, time + beatSec * 0.66, 0.04, 4000, 0.06); // swing triplet
      if (noteIdx % 2 === 1) {
        // Snare on 2 and 4
        this.playNoisePercussion(ctx, time, 0.12, 1200, 0.22);
      }
      // Guitar bent lick every 2 bars
      if (noteIdx % 8 === 4) {
        this.playGuitarTone(ctx, 329.63, time, beatSec * 1.5, true); // E4 bend
      } else if (noteIdx % 8 === 6) {
        this.playGuitarTone(ctx, 293.66, time, beatSec * 1.2, false); // D4
      }
      time += beatSec;
      noteIdx++;
    }
  }

  private static renderClassical(ctx: OfflineAudioContext, duration: number) {
    const bpm = 72;
    const beatSec = 60 / bpm;
    // Baroque style string arpeggio: Dm -> Gm -> A7 -> Dm
    const chordNotes = [
      [146.83, 220.0, 261.63, 349.23, 440.0], // Dm
      [196.0, 233.08, 293.66, 392.0, 466.16], // Gm
      [220.0, 277.18, 329.63, 440.0, 554.37], // A7
      [146.83, 220.0, 293.66, 349.23, 587.33], // Dm
    ];
    let time = 0;
    let chordIdx = 0;
    while (time < duration) {
      const chord = chordNotes[chordIdx % chordNotes.length];
      // Cello pedal note
      this.playSustainedString(ctx, chord[0] / 2, time, beatSec * 4, 0.35);
      // Arpeggiated violin notes (16th notes)
      for (let step = 0; step < 16; step++) {
        const stepTime = time + step * (beatSec / 4);
        if (stepTime >= duration) break;
        const note = chord[step % chord.length];
        this.playStringNote(ctx, note, stepTime, beatSec * 0.3, 0.18);
      }
      time += beatSec * 4;
      chordIdx++;
    }
  }

  private static renderCountry(ctx: OfflineAudioContext, duration: number) {
    const bpm = 112;
    const beatSec = 60 / bpm;
    // Acoustic Travis picking in G Major: G -> C -> D -> G
    const bassPitches = [98.0, 130.81, 146.83, 98.0]; // G2, C3, D3, G2
    const treblePlucks = [196.0, 246.94, 293.66, 392.0]; // G3, B3, D4, G4
    let time = 0;
    let bar = 0;
    while (time < duration) {
      const root = bassPitches[bar % bassPitches.length];
      for (let beat = 0; beat < 4; beat++) {
        const beatTime = time + beat * beatSec;
        if (beatTime >= duration) break;
        // Alternating thumb bass
        const bassPitch = beat % 2 === 0 ? root : root * 1.5;
        this.playAcousticPluck(ctx, bassPitch, beatTime, beatSec * 0.8, 0.35);
        // Syncopated fingerpick pluck on offbeat
        const pluckNote = treblePlucks[(beat + bar) % treblePlucks.length];
        this.playAcousticPluck(ctx, pluckNote, beatTime + beatSec * 0.5, beatSec * 0.4, 0.22);
        // Train beat brush snare
        this.playNoisePercussion(ctx, beatTime, 0.05, 3500, 0.1);
        if (beat === 1 || beat === 3) {
          this.playNoisePercussion(ctx, beatTime, 0.09, 1800, 0.2);
        }
      }
      time += beatSec * 4;
      bar++;
    }
  }

  private static renderDisco(ctx: OfflineAudioContext, duration: number) {
    const bpm = 124;
    const beatSec = 60 / bpm;
    let time = 0;
    let beatCount = 0;
    while (time < duration) {
      // Four on the floor kick
      this.playKickDrum(ctx, time, 0.55);
      // Sizzling open hi-hat on upbeat (&)
      this.playNoisePercussion(ctx, time + beatSec * 0.5, 0.14, 6000, 0.25);
      // Closed hi-hat on downbeat
      this.playNoisePercussion(ctx, time, 0.03, 7000, 0.12);
      // Snare on 2 and 4
      if (beatCount % 2 === 1) {
        this.playSnareDrum(ctx, time, 0.4);
      }
      // Funky octave bass (F1 -> F2 -> F1 -> F2)
      const bassFreq = beatCount % 2 === 0 ? 87.31 : 174.61;
      this.playBassPluck(ctx, bassFreq, time, beatSec * 0.45, 'sawtooth', 0.32);
      // Disco synth stab on beats 2 and 4
      if (beatCount % 2 === 1) {
        this.playSynthChord(ctx, [349.23, 440.0, 523.25], time, 0.2, 0.2); // F major
      }
      time += beatSec;
      beatCount++;
    }
  }

  private static renderHiphop(ctx: OfflineAudioContext, duration: number) {
    const bpm = 88;
    const beatSec = 60 / bpm;
    let time = 0;
    let bar = 0;
    while (time < duration) {
      // Boom-bap pattern: Kick on 1 and 2.5, Snare on 2 and 4
      this.playSub808Kick(ctx, time, 0.65);
      if (time + beatSec * 1.5 < duration) {
        this.playSub808Kick(ctx, time + beatSec * 1.5, 0.55);
      }
      // Snare on 2 and 4
      if (time + beatSec < duration) this.playSnareDrum(ctx, time + beatSec, 0.45);
      if (time + beatSec * 3 < duration) this.playSnareDrum(ctx, time + beatSec * 3, 0.45);

      // Hi-hats with trap/boom-bap triplet rolls
      for (let s = 0; s < 8; s++) {
        const ht = time + s * (beatSec / 2);
        if (ht >= duration) break;
        this.playNoisePercussion(ctx, ht, 0.03, 8000, 0.15);
      }
      // Dark minor Rhodes piano chord
      this.playSynthChord(ctx, [146.83, 174.61, 220.0, 293.66], time, beatSec * 2.5, 0.22); // Dm7

      time += beatSec * 4;
      bar++;
    }
  }

  private static renderJazz(ctx: OfflineAudioContext, duration: number) {
    const bpm = 132;
    const beatSec = 60 / bpm;
    // Jazz ii-V-I progression chords: Dm7 -> G7 -> Cmaj7 -> A7
    const jazzChords = [
      [146.83, 220.0, 261.63, 329.63], // Dm7
      [196.0, 246.94, 293.66, 349.23], // G7
      [130.81, 196.0, 246.94, 329.63], // Cmaj7
      [220.0, 277.18, 329.63, 392.0],  // A7
    ];
    let time = 0;
    let bar = 0;
    while (time < duration) {
      const chord = jazzChords[bar % jazzChords.length];
      // Comping piano chord syncopated
      this.playSynthChord(ctx, chord, time + beatSec * 0.66, beatSec * 1.2, 0.25);
      this.playSynthChord(ctx, chord, time + beatSec * 2.66, beatSec * 0.8, 0.22);

      // Walking acoustic bass 4-to-the-bar
      for (let b = 0; b < 4; b++) {
        const bTime = time + b * beatSec;
        if (bTime >= duration) break;
        const walkPitch = (chord[0] / 2) * (1 + (b * 0.12));
        this.playBassPluck(ctx, walkPitch, bTime, beatSec * 0.85, 'triangle', 0.4);
        // Swing ride cymbal: "Ding - ding-a-ding"
        this.playNoisePercussion(ctx, bTime, 0.15, 5500, 0.16);
        if (b % 2 === 0) {
          this.playNoisePercussion(ctx, bTime + beatSec * 0.66, 0.08, 6500, 0.12);
        }
      }
      time += beatSec * 4;
      bar++;
    }
  }

  private static renderMetal(ctx: OfflineAudioContext, duration: number) {
    const bpm = 148;
    const beatSec = 60 / bpm;
    let time = 0;
    while (time < duration) {
      // Double bass drum machine-gun 16th notes
      for (let s = 0; s < 8; s++) {
        const sTime = time + s * (beatSec / 2);
        if (sTime >= duration) break;
        this.playKickDrum(ctx, sTime, 0.45);
        if (s % 2 === 1) {
          this.playSnareDrum(ctx, sTime, 0.48);
        }
      }
      // Distorted palm-muted power chord chugs (Drop D: D2, F2, G2, G#2)
      this.playDistortedChug(ctx, 73.42, time, beatSec * 0.4, 0.65);
      this.playDistortedChug(ctx, 73.42, time + beatSec * 0.5, beatSec * 0.4, 0.65);
      this.playDistortedChug(ctx, 87.31, time + beatSec * 1.0, beatSec * 0.4, 0.65); // F2
      this.playDistortedChug(ctx, 98.0, time + beatSec * 1.5, beatSec * 0.4, 0.65);  // G2
      this.playDistortedChug(ctx, 103.83, time + beatSec * 2.0, beatSec * 0.4, 0.65); // Ab2
      this.playDistortedChug(ctx, 98.0, time + beatSec * 2.5, beatSec * 0.4, 0.65);
      this.playDistortedChug(ctx, 73.42, time + beatSec * 3.0, beatSec * 0.8, 0.7);

      // Searing crash cymbal
      this.playNoisePercussion(ctx, time, 0.35, 4500, 0.28);
      time += beatSec * 4;
    }
  }

  private static renderPop(ctx: OfflineAudioContext, duration: number) {
    const bpm = 120;
    const beatSec = 60 / bpm;
    // Four chord progression: C -> G -> Am -> F
    const chords = [
      [261.63, 329.63, 392.0], // C
      [196.0, 246.94, 293.66], // G
      [220.0, 261.63, 329.63], // Am
      [174.61, 220.0, 261.63], // F
    ];
    let time = 0;
    let chordIdx = 0;
    while (time < duration) {
      const chord = chords[chordIdx % chords.length];
      for (let b = 0; b < 4; b++) {
        const bTime = time + b * beatSec;
        if (bTime >= duration) break;
        // Kick on 1, 2.5, 3
        if (b === 0 || b === 2) this.playKickDrum(ctx, bTime, 0.5);
        if (b === 1) this.playKickDrum(ctx, bTime + beatSec * 0.5, 0.4);
        // Snappy clap / snare on 2 and 4
        if (b === 1 || b === 3) this.playNoisePercussion(ctx, bTime, 0.12, 2200, 0.35);
        // Bright 16th hats
        this.playNoisePercussion(ctx, bTime, 0.03, 7000, 0.1);
        this.playNoisePercussion(ctx, bTime + beatSec * 0.5, 0.03, 7000, 0.1);
      }
      // Bright supersaw synth pad
      this.playSynthChord(ctx, chord, time, beatSec * 3.8, 0.3);
      // Lead melodic hook
      this.playSynthLead(ctx, chord[2] * 2, time + beatSec * 1.0, beatSec * 0.5, 0.25);
      this.playSynthLead(ctx, chord[1] * 2, time + beatSec * 2.0, beatSec * 0.5, 0.25);
      this.playSynthLead(ctx, chord[0] * 2, time + beatSec * 3.0, beatSec * 0.8, 0.28);

      time += beatSec * 4;
      chordIdx++;
    }
  }

  private static renderReggae(ctx: OfflineAudioContext, duration: number) {
    const bpm = 76;
    const beatSec = 60 / bpm;
    // Reggae in G minor: Gm -> Cm -> D7 -> Gm
    const roots = [98.0, 130.81, 146.83, 98.0];
    let time = 0;
    let bar = 0;
    while (time < duration) {
      const root = roots[bar % roots.length];
      // ONE DROP: Kick drum ONLY on beat 3!
      const beat3Time = time + 2 * beatSec;
      if (beat3Time < duration) {
        this.playKickDrum(ctx, beat3Time, 0.6);
        this.playSnareDrum(ctx, beat3Time, 0.4); // rimshot on 3
      }
      // Skank guitar chops on offbeats (2 and 4)
      this.playReggaeSkank(ctx, [root * 2, root * 2.4, root * 3], time + beatSec * 1, 0.08, 0.4);
      this.playReggaeSkank(ctx, [root * 2, root * 2.4, root * 3], time + beatSec * 3, 0.08, 0.4);

      // Deep dub sub bassline
      this.playBassPluck(ctx, root, time, beatSec * 1.2, 'sine', 0.55);
      this.playBassPluck(ctx, root * 1.5, time + beatSec * 1.5, beatSec * 0.8, 'sine', 0.45);
      this.playBassPluck(ctx, root * 1.33, time + beatSec * 2.5, beatSec * 1.2, 'sine', 0.5);

      time += beatSec * 4;
      bar++;
    }
  }

  private static renderRock(ctx: OfflineAudioContext, duration: number) {
    const bpm = 126;
    const beatSec = 60 / bpm;
    // Power chords: E5 -> G5 -> A5 -> D5
    const powerChords = [
      [82.41, 123.47, 164.81], // E5
      [98.0, 146.83, 196.0],   // G5
      [110.0, 164.81, 220.0],  // A5
      [73.42, 110.0, 146.83],  // D5
    ];
    let time = 0;
    let bar = 0;
    while (time < duration) {
      const chord = powerChords[bar % powerChords.length];
      for (let b = 0; b < 4; b++) {
        const bTime = time + b * beatSec;
        if (bTime >= duration) break;
        // Kick on 1 and 3
        if (b === 0 || b === 2) this.playKickDrum(ctx, bTime, 0.55);
        // Snare on 2 and 4
        if (b === 1 || b === 3) this.playSnareDrum(ctx, bTime, 0.48);
        // Driving rock hi-hats (8th notes)
        this.playNoisePercussion(ctx, bTime, 0.04, 5000, 0.16);
        this.playNoisePercussion(ctx, bTime + beatSec * 0.5, 0.04, 5000, 0.12);
        // Electric power chord rhythm
        this.playOverdriveChord(ctx, chord, bTime, beatSec * 0.4, 0.45);
        this.playOverdriveChord(ctx, chord, bTime + beatSec * 0.5, beatSec * 0.4, 0.35);
      }
      time += beatSec * 4;
      bar++;
    }
  }

  // --- Core Synthesis Building Blocks ---

  private static playKickDrum(ctx: OfflineAudioContext, time: number, volume: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(35, time + 0.15);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.25);
  }

  private static playSub808Kick(ctx: OfflineAudioContext, time: number, volume: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.12);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.65);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.65);
  }

  private static playSnareDrum(ctx: OfflineAudioContext, time: number, volume: number) {
    // Body tone
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(80, time + 0.1);
    oscGain.gain.setValueAtTime(volume * 0.5, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.12);

    // Snare rattle noise
    this.playNoisePercussion(ctx, time, 0.2, 1800, volume * 0.7);
  }

  private static playNoisePercussion(ctx: OfflineAudioContext, time: number, dur: number, cutoffHz: number, volume: number) {
    const bufferSize = ctx.sampleRate * dur;
    const noiseBuffer = ctx.createBuffer(1, Math.max(bufferSize, 100), ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(cutoffHz, time);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    whiteNoise.start(time);
    whiteNoise.stop(time + dur);
  }

  private static playBassPluck(ctx: OfflineAudioContext, freq: number, time: number, dur: number, type: OscillatorType, volume: number) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 3, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.2, time + dur);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur);
  }

  private static playAcousticPluck(ctx: OfflineAudioContext, freq: number, time: number, dur: number, volume: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.5, time + dur);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur);
  }

  private static playGuitarTone(ctx: OfflineAudioContext, freq: number, time: number, dur: number, bend: boolean) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    if (bend) {
      osc.frequency.linearRampToValueAtTime(freq * 1.12, time + dur * 0.4);
    }

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 2, time);
    filter.Q.value = 3;

    gain.gain.setValueAtTime(0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur);
  }

  private static playSustainedString(ctx: OfflineAudioContext, freq: number, time: number, dur: number, volume: number) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, time);

    gain.gain.setValueAtTime(0.01, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.3);
    gain.gain.setValueAtTime(volume, time + dur - 0.3);
    gain.gain.linearRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur);
  }

  private static playStringNote(ctx: OfflineAudioContext, freq: number, time: number, dur: number, volume: number) {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, time);

    gain.gain.setValueAtTime(0.01, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur);
  }

  private static playSynthChord(ctx: OfflineAudioContext, freqs: number[], time: number, dur: number, volume: number) {
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, time);

      gain.gain.setValueAtTime(volume / freqs.length, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + dur);
    });
  }

  private static playSynthLead(ctx: OfflineAudioContext, freq: number, time: number, dur: number, volume: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2500, time);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur);
  }

  private static playDistortedChug(ctx: OfflineAudioContext, freq: number, time: number, dur: number, volume: number) {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(freq * 1.5, time); // power chord fifth

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, time);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur);
    osc2.stop(time + dur);
  }

  private static playOverdriveChord(ctx: OfflineAudioContext, freqs: number[], time: number, dur: number, volume: number) {
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, time);

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200, time);
      filter.Q.value = 1.5;

      gain.gain.setValueAtTime(volume / freqs.length, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + dur);
    });
  }

  private static playReggaeSkank(ctx: OfflineAudioContext, freqs: number[], time: number, dur: number, volume: number) {
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, time);

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(450, time);

      gain.gain.setValueAtTime(volume / freqs.length, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + dur);
    });
  }
}
