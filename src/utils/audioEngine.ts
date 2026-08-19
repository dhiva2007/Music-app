import { Track, EqualizerPreset } from '../types';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private bassFilter: BiquadFilterNode | null = null;
  private lowMidFilter: BiquadFilterNode | null = null;
  private midFilter: BiquadFilterNode | null = null;
  private highMidFilter: BiquadFilterNode | null = null;
  private trebleFilter: BiquadFilterNode | null = null;

  // Media Element playback
  private audioElement: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;

  // Procedural Synth playback
  private isProceduralPlaying = false;
  private proceduralInterval: number | null = null;
  private proceduralStep = 0;
  private proceduralTrackType: string | null = null;
  private proceduralStartTime = 0;
  private proceduralPausedAt = 0;
  private proceduralDuration = 180; // 3 minutes standard loop
  private activeNodes: (AudioNode | AudioScheduledSourceNode)[] = [];

  // State
  private volume = 0.8;
  private isMuted = false;
  private playbackRate = 1.0;
  private onTimeUpdateCallback?: (currentTime: number, duration: number) => void;
  private onEndedCallback?: () => void;
  private timerInterval: number | null = null;

  constructor() {
    // Lazy initialized on first user interaction
  }

  public init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AudioCtx();

    // Setup Analyser
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.8;

    // Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.isMuted ? 0 : this.volume;

    // Equalizer chain
    this.bassFilter = this.ctx.createBiquadFilter();
    this.bassFilter.type = 'lowshelf';
    this.bassFilter.frequency.value = 100;

    this.lowMidFilter = this.ctx.createBiquadFilter();
    this.lowMidFilter.type = 'peaking';
    this.lowMidFilter.frequency.value = 400;
    this.lowMidFilter.Q.value = 1;

    this.midFilter = this.ctx.createBiquadFilter();
    this.midFilter.type = 'peaking';
    this.midFilter.frequency.value = 1000;
    this.midFilter.Q.value = 1;

    this.highMidFilter = this.ctx.createBiquadFilter();
    this.highMidFilter.type = 'peaking';
    this.highMidFilter.frequency.value = 3000;
    this.highMidFilter.Q.value = 1;

    this.trebleFilter = this.ctx.createBiquadFilter();
    this.trebleFilter.type = 'highshelf';
    this.trebleFilter.frequency.value = 8000;

    // Connect EQ chain: bass -> lowMid -> mid -> highMid -> treble -> masterGain -> analyser -> destination
    this.bassFilter
      .connect(this.lowMidFilter)
      .connect(this.midFilter)
      .connect(this.highMidFilter)
      .connect(this.trebleFilter)
      .connect(this.masterGain)
      .connect(this.analyser)
      .connect(this.ctx.destination);
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public setCallbacks(
    onTimeUpdate: (currentTime: number, duration: number) => void,
    onEnded: () => void
  ) {
    this.onTimeUpdateCallback = onTimeUpdate;
    this.onEndedCallback = onEnded;
  }

  public async playTrack(track: Track, startTime = 0) {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.stop();

    if (track.isProcedural || !track.audioUrl) {
      this.playProcedural(track, startTime);
    } else {
      this.playMediaElement(track.audioUrl, startTime);
    }

    this.startTimer(track.duration);
  }

  private playMediaElement(url: string, startTime: number) {
    if (!this.ctx || !this.bassFilter) return;

    if (!this.audioElement) {
      this.audioElement = new Audio();
      this.audioElement.crossOrigin = 'anonymous';
      this.mediaSource = this.ctx.createMediaElementSource(this.audioElement);
      this.mediaSource.connect(this.bassFilter);
    }

    this.audioElement.src = url;
    this.audioElement.playbackRate = this.playbackRate;
    this.audioElement.currentTime = startTime;
    this.audioElement.play().catch((err) => {
      console.warn('Audio element play failed, will fallback to synthesized audio:', err);
    });

    this.audioElement.onended = () => {
      if (this.onEndedCallback) this.onEndedCallback();
    };
  }

  private playProcedural(track: Track, startTime: number) {
    if (!this.ctx || !this.bassFilter) return;

    this.isProceduralPlaying = true;
    this.proceduralTrackType = track.proceduralType || 'lofi';
    this.proceduralDuration = track.duration || 180;
    this.proceduralStartTime = this.ctx.currentTime - startTime;
    this.proceduralPausedAt = startTime;
    this.proceduralStep = Math.floor((startTime * 1000) / 250);

    // Start beat scheduler at ~120ms or 250ms interval (16th notes / 8th notes)
    const bpm = this.getBpmForType(this.proceduralTrackType);
    const stepDurationMs = (60 / bpm / 4) * 1000;

    this.proceduralInterval = window.setInterval(() => {
      if (!this.isProceduralPlaying || !this.ctx || !this.bassFilter) return;
      this.synthesizeStep(this.proceduralTrackType!, this.proceduralStep);
      this.proceduralStep++;
    }, stepDurationMs / this.playbackRate);
  }

  private getBpmForType(type: string): number {
    switch (type) {
      case 'synthwave': return 110;
      case 'groove': return 120;
      case 'ambient': return 65;
      case 'meditation': return 50;
      case 'chillhop': return 85;
      case 'lofi':
      default: return 75;
    }
  }

  private synthesizeStep(type: string, step: number) {
    if (!this.ctx || !this.bassFilter) return;
    const now = this.ctx.currentTime;

    const beat16 = step % 16;
    const bar = Math.floor(step / 16);

    // LOFI & CHILLHOP SYNTHESIS
    if (type === 'lofi' || type === 'chillhop') {
      // Warm Vinyl/Tape Texture pulse on beat 0
      if (beat16 === 0 && Math.random() > 0.4) {
        this.playNoiseGrain(now, 0.08, 0.015);
      }

      // Kick on 0, 10
      if (beat16 === 0 || beat16 === 10) {
        this.playDrumKick(now, 55, 0.25);
      }

      // Snare / Rimshot on 4, 12
      if (beat16 === 4 || beat16 === 12) {
        this.playDrumSnare(now, 0.18, 0.2);
      }

      // Hi-hats with swing
      if (beat16 % 2 === 0 || (beat16 % 4 === 3 && Math.random() > 0.3)) {
        const vel = beat16 % 4 === 0 ? 0.08 : 0.04;
        this.playDrumHiHat(now, 0.04, vel);
      }

      // Jazzy 7th/9th Chord progression (Dm9 -> G13 -> Cmaj7 -> A7b9)
      if (beat16 === 0 || beat16 === 6) {
        const chords = [
          [293.66, 349.23, 440.0, 523.25, 659.25], // Dm9
          [392.00, 493.88, 587.33, 659.25, 698.46], // G13
          [261.63, 329.63, 392.00, 493.88, 587.33], // Cmaj9
          [220.00, 277.18, 329.63, 415.30, 523.25], // A7b9
        ];
        const chordIndex = bar % chords.length;
        this.playWarmRhodesChord(now, chords[chordIndex], 1.4, 0.12);
      }

      // Melodic lofi pluck / saxophone chime
      if (beat16 === 4 || beat16 === 8 || beat16 === 14) {
        if (Math.random() > 0.3) {
          const melodyScale = [440, 493.88, 523.25, 587.33, 659.25, 783.99, 880];
          const note = melodyScale[(step + bar * 2) % melodyScale.length];
          this.playLofiPluck(now, note, 0.5, 0.07);
        }
      }

      // Sub bassline
      if (beat16 === 0 || beat16 === 6 || beat16 === 10) {
        const bassNotes = [73.42, 98.00, 65.41, 55.00];
        const bassNote = bassNotes[bar % bassNotes.length];
        this.playSubBass(now, bassNote, 0.8, 0.22);
      }
    }

    // SYNTHWAVE & RETROWAVE
    else if (type === 'synthwave' || type === 'groove') {
      // Four on the floor kick
      if (beat16 % 4 === 0) {
        this.playDrumKick(now, 65, 0.35);
      }

      // Big gated 80s Snare on 4, 12
      if (beat16 === 4 || beat16 === 12) {
        this.playSynthwaveSnare(now, 0.28, 0.28);
      }

      // 16th note rolling synth bass (Arp)
      const synthwaveBassRoot = [110, 98, 87.31, 73.42]; // A, G, F, D
      const root = synthwaveBassRoot[bar % synthwaveBassRoot.length];
      const oct = (step % 2 === 0) ? 1 : 2;
      this.playSynthwaveBass(now, root * (oct === 1 ? 0.5 : 1), 0.12, 0.18);

      // 80s Brass / SuperSaw chord stab
      if (beat16 === 0 || beat16 === 3 || beat16 === 8 || beat16 === 11) {
        const chordRoots = [
          [220, 261.63, 329.63, 440], // Am
          [196, 246.94, 293.66, 392], // G
          [174.61, 220, 261.63, 349.23], // F
          [146.83, 174.61, 220, 293.66], // Dm
        ];
        const synthChord = chordRoots[bar % chordRoots.length];
        this.playSuperSawChord(now, synthChord, 0.35, 0.12);
      }

      // Arpeggiator Lead
      if (beat16 % 2 === 0) {
        const leadScale = [440, 523.25, 659.25, 880, 659.25, 523.25, 440, 329.63];
        const leadNote = leadScale[(step) % leadScale.length];
        this.playLeadSynth(now, leadNote, 0.18, 0.08);
      }
    }

    // AMBIENT & MEDITATION
    else if (type === 'ambient' || type === 'meditation') {
      // Ethereal lush singing bowl & sine pads on bar changes
      if (beat16 === 0) {
        const ambientChords = [
          [130.81, 196.00, 261.63, 329.63, 392.00], // C maj9
          [146.83, 220.00, 261.63, 349.23, 440.00], // Dm9
          [164.81, 246.94, 329.63, 392.00, 493.88], // Em7
          [174.61, 261.63, 329.63, 392.00, 523.25], // F maj7#11
        ];
        const ambChord = ambientChords[bar % ambientChords.length];
        this.playAmbientPad(now, ambChord, 3.8, 0.16);
      }

      // Gentle droplet / crystal chime
      if ((beat16 === 4 || beat16 === 10) && Math.random() > 0.3) {
        const crystalFrequencies = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
        const f = crystalFrequencies[Math.floor(Math.random() * crystalFrequencies.length)];
        this.playCrystalChime(now, f, 1.8, 0.06);
      }
    }
  }

  // --- SYNTH INSTRUMENTS ---

  private playDrumKick(time: number, startFreq = 65, gainVal = 0.3) {
    if (!this.ctx || !this.bassFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.frequency.setValueAtTime(startFreq + 60, time);
    osc.frequency.exponentialRampToValueAtTime(30, time + 0.15);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(gain);
    gain.connect(this.bassFilter);

    osc.start(time);
    osc.stop(time + 0.25);
  }

  private playDrumSnare(time: number, duration = 0.2, gainVal = 0.2) {
    if (!this.ctx || !this.bassFilter) return;
    // Tone component
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, time);
    osc.frequency.exponentialRampToValueAtTime(80, time + 0.1);
    oscGain.gain.setValueAtTime(gainVal * 0.5, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    osc.connect(oscGain);
    oscGain.connect(this.bassFilter);
    osc.start(time);
    osc.stop(time + 0.12);

    // Noise component
    this.playNoiseGrain(time, duration, gainVal, 1200);
  }

  private playSynthwaveSnare(time: number, duration = 0.3, gainVal = 0.25) {
    if (!this.ctx || !this.bassFilter) return;
    // Noise with slight low-pass & body
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, time);
    osc.frequency.exponentialRampToValueAtTime(90, time + 0.18);
    oscGain.gain.setValueAtTime(gainVal * 0.4, time);
    oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
    osc.connect(oscGain);
    oscGain.connect(this.bassFilter);
    osc.start(time);
    osc.stop(time + 0.2);

    this.playNoiseGrain(time, duration, gainVal * 1.2, 2800);
  }

  private playDrumHiHat(time: number, duration = 0.05, gainVal = 0.05) {
    if (!this.ctx || !this.bassFilter) return;
    this.playNoiseGrain(time, duration, gainVal, 7500, 'highpass');
  }

  private playNoiseGrain(time: number, duration: number, gainVal: number, filterFreq = 2000, filterType: BiquadFilterType = 'bandpass') {
    if (!this.ctx || !this.bassFilter) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterFreq;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.bassFilter);

    whiteNoise.start(time);
    whiteNoise.stop(time + duration);
  }

  private playWarmRhodesChord(time: number, frequencies: number[], duration: number, gainVal: number) {
    if (!this.ctx || !this.bassFilter) return;
    frequencies.forEach((freq, idx) => {
      if (!this.ctx || !this.bassFilter) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      // Subtle vibrato
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 4.5;
      lfoGain.gain.value = 1.2;
      lfo.connect(osc.frequency);
      lfo.start(time);
      lfo.stop(time + duration);

      const noteGain = (gainVal / frequencies.length) * 1.5;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(noteGain, time + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gain);
      gain.connect(this.bassFilter);

      osc.start(time);
      osc.stop(time + duration);
    });
  }

  private playLofiPluck(time: number, freq: number, duration: number, gainVal: number) {
    if (!this.ctx || !this.bassFilter) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, time);
    filter.frequency.exponentialRampToValueAtTime(300, time + duration);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bassFilter);

    osc.start(time);
    osc.stop(time + duration);
  }

  private playSubBass(time: number, freq: number, duration: number, gainVal: number) {
    if (!this.ctx || !this.bassFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(gain);
    gain.connect(this.bassFilter);

    osc.start(time);
    osc.stop(time + duration);
  }

  private playSynthwaveBass(time: number, freq: number, duration: number, gainVal: number) {
    if (!this.ctx || !this.bassFilter) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, time);
    filter.frequency.exponentialRampToValueAtTime(150, time + duration);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bassFilter);

    osc.start(time);
    osc.stop(time + duration);
  }

  private playSuperSawChord(time: number, frequencies: number[], duration: number, gainVal: number) {
    if (!this.ctx || !this.bassFilter) return;
    frequencies.forEach((freq) => {
      if (!this.ctx || !this.bassFilter) return;
      [-4, 0, 4].forEach((detune) => {
        if (!this.ctx || !this.bassFilter) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(detune * 3, time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, time);

        const individualGain = (gainVal / (frequencies.length * 3)) * 1.3;
        gain.gain.setValueAtTime(individualGain, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.bassFilter);

        osc.start(time);
        osc.stop(time + duration);
      });
    });
  }

  private playLeadSynth(time: number, freq: number, duration: number, gainVal: number) {
    if (!this.ctx || !this.bassFilter) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, time);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bassFilter);

    osc.start(time);
    osc.stop(time + duration);
  }

  private playAmbientPad(time: number, frequencies: number[], duration: number, gainVal: number) {
    if (!this.ctx || !this.bassFilter) return;
    frequencies.forEach((freq) => {
      if (!this.ctx || !this.bassFilter) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      const noteGain = gainVal / frequencies.length;
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(noteGain, time + 1.2);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gain);
      gain.connect(this.bassFilter);

      osc.start(time);
      osc.stop(time + duration);
    });
  }

  private playCrystalChime(time: number, freq: number, duration: number, gainVal: number) {
    if (!this.ctx || !this.bassFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(gainVal, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(gain);
    gain.connect(this.bassFilter);

    osc.start(time);
    osc.stop(time + duration);
  }

  // --- CONTROLS ---

  private startTimer(duration: number) {
    if (this.timerInterval) clearInterval(this.timerInterval);

    this.timerInterval = window.setInterval(() => {
      let current = 0;
      if (this.audioElement && !this.audioElement.paused) {
        current = this.audioElement.currentTime;
      } else if (this.isProceduralPlaying && this.ctx) {
        current = (this.ctx.currentTime - this.proceduralStartTime) * this.playbackRate;
        if (current >= duration) {
          this.stop();
          if (this.onEndedCallback) this.onEndedCallback();
          return;
        }
      }

      if (this.onTimeUpdateCallback) {
        this.onTimeUpdateCallback(current, duration);
      }
    }, 200);
  }

  public pause() {
    if (this.audioElement) {
      this.audioElement.pause();
    }
    if (this.isProceduralPlaying && this.ctx) {
      this.isProceduralPlaying = false;
      if (this.proceduralInterval) {
        clearInterval(this.proceduralInterval);
        this.proceduralInterval = null;
      }
      this.proceduralPausedAt = (this.ctx.currentTime - this.proceduralStartTime) * this.playbackRate;
    }
  }

  public resume(track: Track) {
    if (this.audioElement && this.audioElement.src) {
      this.audioElement.play().catch(console.error);
    } else {
      this.playTrack(track, this.proceduralPausedAt);
    }
  }

  public stop() {
    if (this.audioElement) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
    }
    this.isProceduralPlaying = false;
    if (this.proceduralInterval) {
      clearInterval(this.proceduralInterval);
      this.proceduralInterval = null;
    }
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  public seek(seconds: number, track: Track) {
    if (this.audioElement && this.audioElement.src) {
      this.audioElement.currentTime = seconds;
    } else {
      this.playTrack(track, seconds);
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
  }

  public setPlaybackRate(rate: number) {
    this.playbackRate = rate;
    if (this.audioElement) {
      this.audioElement.playbackRate = rate;
    }
  }

  public applyEqualizer(eq: EqualizerPreset) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.bassFilter) this.bassFilter.gain.setValueAtTime(eq.bass, now);
    if (this.lowMidFilter) this.lowMidFilter.gain.setValueAtTime(eq.lowMid, now);
    if (this.midFilter) this.midFilter.gain.setValueAtTime(eq.mid, now);
    if (this.highMidFilter) this.highMidFilter.gain.setValueAtTime(eq.highMid, now);
    if (this.trebleFilter) this.trebleFilter.gain.setValueAtTime(eq.treble, now);
  }
}

export const audioEngine = new AudioEngine();
