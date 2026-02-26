// DeckPlayer.ts — Per-deck playback engine with scratch, pitch, loops, hot cues

import { AudioEngine } from './AudioEngine';
import { EQFilter } from './EQFilter';
import { EffectsChain } from './Effects';

export class SoftTakeover {
    private softwareValue: number = 0;
    private engaged: boolean = false;

    update(hardwareValue: number): number | null {
        const normalized = hardwareValue / 127;
        if (!this.engaged) {
            const threshold = 0.02;
            if (Math.abs(normalized - this.softwareValue) < threshold) {
                this.engaged = true;
            } else {
                return null;
            }
        }
        this.softwareValue = normalized;
        return normalized;
    }

    setSoftwareValue(value: number): void {
        this.softwareValue = value;
        this.engaged = false;
    }

    reset(): void {
        this.engaged = false;
    }
}

export class DeckPlayer {
    private engine: AudioEngine;
    private deckIndex: 0 | 1; // 0 = A, 1 = B

    // Audio nodes
    audioBuffer: AudioBuffer | null = null;
    private sourceNode: AudioBufferSourceNode | null = null;
    private volumeGain: GainNode;
    private channelGain: GainNode;
    analyser: AnalyserNode;
    eq: EQFilter;
    effects: EffectsChain;

    // Playback state
    isPlaying: boolean = false;
    playbackRate: number = 1.0;
    private _position: number = 0; // seconds
    private startTime: number = 0; // ctx time when playback started
    private startOffset: number = 0; // position offset when playback started
    cuePoint: number = 0;

    // Loop
    loopStart: number | null = null;
    loopEnd: number | null = null;
    loopActive: boolean = false;
    loopBeats: number = 4;

    // Hot cues
    hotCues: (number | null)[] = [null, null, null, null];

    // Scratch
    scratchEnabled: boolean = false;
    private scratchTimeout: ReturnType<typeof setTimeout> | null = null;

    // Pitch soft takeover
    pitchSoftTakeover: SoftTakeover = new SoftTakeover();

    // Track info
    trackName: string = '';
    duration: number = 0;
    bpm: number = 0;
    waveformPeaks: number[] = [];

    // Callbacks
    onStateChange?: () => void;

    constructor(deckIndex: 0 | 1) {
        this.engine = AudioEngine.getInstance();
        this.deckIndex = deckIndex;
        const ctx = this.engine.ctx;

        // Create audio graph: volume → EQ → effects → channelGain → crossfader
        this.volumeGain = ctx.createGain();
        this.eq = new EQFilter(ctx);
        this.effects = new EffectsChain(ctx);
        this.channelGain = ctx.createGain();
        this.analyser = ctx.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.smoothingTimeConstant = 0.85;

        // Connect chain
        this.volumeGain.connect(this.eq.input);
        this.eq.output.connect(this.effects.input);
        this.effects.output.connect(this.channelGain);
        this.channelGain.connect(this.analyser);

        // Route to crossfader
        const crossfaderGain = deckIndex === 0
            ? this.engine.crossfaderGainA
            : this.engine.crossfaderGainB;
        this.analyser.connect(crossfaderGain);
    }

    async load(file: File): Promise<void> {
        this.stop();
        const arrayBuffer = await file.arrayBuffer();
        this.audioBuffer = await this.engine.ctx.decodeAudioData(arrayBuffer);
        this.trackName = file.name.replace(/\.[^/.]+$/, '');
        this.duration = this.audioBuffer.duration;
        this._position = 0;
        this.startOffset = 0;
        this.cuePoint = 0;
        this.hotCues = [null, null, null, null];
        this.loopActive = false;
        this.loopStart = null;
        this.loopEnd = null;
        this.waveformPeaks = this.buildWaveformPeaks(this.audioBuffer);
        this.bpm = this.detectBPM(this.audioBuffer);
        this.onStateChange?.();
    }

    loadBuffer(buffer: AudioBuffer, name: string): void {
        this.stop();
        this.audioBuffer = buffer;
        this.trackName = name;
        this.duration = buffer.duration;
        this._position = 0;
        this.startOffset = 0;
        this.cuePoint = 0;
        this.hotCues = [null, null, null, null];
        this.loopActive = false;
        this.waveformPeaks = this.buildWaveformPeaks(buffer);
        this.bpm = this.detectBPM(buffer);
        this.onStateChange?.();
    }

    play(): void {
        if (!this.audioBuffer || this.isPlaying) return;
        this.engine.resume();

        this.sourceNode = this.engine.ctx.createBufferSource();
        this.sourceNode.buffer = this.audioBuffer;
        this.sourceNode.playbackRate.value = this.playbackRate;
        this.sourceNode.connect(this.volumeGain);

        // Handle looping
        if (this.loopActive && this.loopStart !== null && this.loopEnd !== null) {
            this.sourceNode.loopStart = this.loopStart;
            this.sourceNode.loopEnd = this.loopEnd;
            this.sourceNode.loop = true;
        }

        this.startTime = this.engine.ctx.currentTime;
        this.startOffset = this._position;
        this.sourceNode.start(0, this._position);

        this.sourceNode.onended = () => {
            if (this.isPlaying && !this.loopActive) {
                this.isPlaying = false;
                this._position = 0;
                this.onStateChange?.();
            }
        };

        this.isPlaying = true;
        this.onStateChange?.();
    }

    pause(): void {
        if (!this.isPlaying) return;
        this._position = this.getCurrentPosition();
        this.stopSource();
        this.isPlaying = false;
        this.onStateChange?.();
    }

    stop(): void {
        this.stopSource();
        this.isPlaying = false;
        this._position = 0;
        this.startOffset = 0;
        this.onStateChange?.();
    }

    private stopSource(): void {
        if (this.sourceNode) {
            try {
                this.sourceNode.onended = null;
                this.sourceNode.stop();
                this.sourceNode.disconnect();
            } catch (_e) { /* ignore */ }
            this.sourceNode = null;
        }
    }

    cue(): void {
        if (this.isPlaying) {
            // While playing, set cue point at current position, then pause
            this.cuePoint = this.getCurrentPosition();
            this.pause();
            this._position = this.cuePoint;
        } else {
            // While paused, jump to cue point
            this._position = this.cuePoint;
        }
        this.onStateChange?.();
    }

    seek(seconds: number): void {
        const wasPlaying = this.isPlaying;
        if (wasPlaying) this.stopSource();
        this._position = Math.max(0, Math.min(seconds, this.duration));
        this.startOffset = this._position;
        if (wasPlaying) {
            this.isPlaying = false;
            this.play();
        }
        this.onStateChange?.();
    }

    getCurrentPosition(): number {
        if (!this.isPlaying) return this._position;
        const elapsed = (this.engine.ctx.currentTime - this.startTime) * this.playbackRate;
        let pos = this.startOffset + elapsed;

        // Handle loop wrapping
        if (this.loopActive && this.loopStart !== null && this.loopEnd !== null) {
            const loopLen = this.loopEnd - this.loopStart;
            if (loopLen > 0 && pos > this.loopEnd) {
                pos = this.loopStart + ((pos - this.loopStart) % loopLen);
            }
        }

        return Math.min(pos, this.duration);
    }

    setRate(midiValue: number): void {
        // Map 0→+8%, 64→0%, 127→-8%
        const normalized = (64 - midiValue) / 64;
        const rate = 1.0 + normalized * 0.08;
        this.playbackRate = rate;
        if (this.sourceNode) {
            this.sourceNode.playbackRate.setTargetAtTime(rate, this.engine.ctx.currentTime, 0.01);
        }
        this.onStateChange?.();
    }

    setVolume(midiValue: number): void {
        const vol = midiValue / 127;
        this.volumeGain.gain.setTargetAtTime(vol, this.engine.ctx.currentTime, 0.01);
        this.onStateChange?.();
    }

    setGain(midiValue: number): void {
        // Gain: 0 = 0, 64 = 1.0, 127 = 2.0
        const gain = (midiValue / 127) * 2;
        this.channelGain.gain.setTargetAtTime(gain, this.engine.ctx.currentTime, 0.01);
        this.onStateChange?.();
    }

    // Hot cues
    setHotCue(index: number): void {
        if (index < 0 || index > 3) return;
        if (this.hotCues[index] === null) {
            this.hotCues[index] = this.getCurrentPosition();
        } else {
            this.jumpHotCue(index);
        }
        this.onStateChange?.();
    }

    jumpHotCue(index: number): void {
        if (index < 0 || index > 3) return;
        const pos = this.hotCues[index];
        if (pos !== null) {
            this.seek(pos);
            if (!this.isPlaying) this.play();
        }
    }

    clearHotCue(index: number): void {
        if (index < 0 || index > 3) return;
        this.hotCues[index] = null;
        this.onStateChange?.();
    }

    // Loops
    toggleLoop(): void {
        if (this.loopActive) {
            this.loopActive = false;
            if (this.sourceNode) {
                this.sourceNode.loop = false;
            }
        } else {
            const pos = this.getCurrentPosition();
            const beatDuration = this.bpm > 0 ? 60 / this.bpm : 0.5;
            this.loopStart = pos;
            this.loopEnd = pos + beatDuration * this.loopBeats;
            this.loopActive = true;

            // Must restart source with loop params
            if (this.isPlaying) {
                this._position = this.getCurrentPosition();
                this.stopSource();
                this.isPlaying = false;
                this.play();
            }
        }
        this.onStateChange?.();
    }

    halveLoop(): void {
        if (this.loopBeats > 0.25) {
            this.loopBeats /= 2;
            if (this.loopActive && this.loopStart !== null) {
                const beatDuration = this.bpm > 0 ? 60 / this.bpm : 0.5;
                this.loopEnd = this.loopStart + beatDuration * this.loopBeats;
                if (this.isPlaying) {
                    this._position = this.getCurrentPosition();
                    this.stopSource();
                    this.isPlaying = false;
                    this.play();
                }
            }
        }
        this.onStateChange?.();
    }

    doubleLoop(): void {
        if (this.loopBeats < 64) {
            this.loopBeats *= 2;
            if (this.loopActive && this.loopStart !== null) {
                const beatDuration = this.bpm > 0 ? 60 / this.bpm : 0.5;
                this.loopEnd = this.loopStart + beatDuration * this.loopBeats;
                if (this.isPlaying) {
                    this._position = this.getCurrentPosition();
                    this.stopSource();
                    this.isPlaying = false;
                    this.play();
                }
            }
        }
        this.onStateChange?.();
    }

    reloop(): void {
        if (this.loopStart !== null && this.loopEnd !== null) {
            this.loopActive = true;
            this.seek(this.loopStart);
            if (!this.isPlaying) this.play();
        }
        this.onStateChange?.();
    }

    // Scratch
    scratch(value: number): void {
        if (!this.isPlaying || !this.sourceNode) return;
        const direction = value < 0x40 ? 1 : -1;
        const scratchRate = this.playbackRate + direction * 0.3;
        this.sourceNode.playbackRate.linearRampToValueAtTime(
            Math.max(0.1, scratchRate),
            this.engine.ctx.currentTime + 0.01
        );

        // Ramp back to normal after brief delay
        if (this.scratchTimeout) clearTimeout(this.scratchTimeout);
        this.scratchTimeout = setTimeout(() => {
            if (this.sourceNode && this.isPlaying) {
                this.sourceNode.playbackRate.linearRampToValueAtTime(
                    this.playbackRate,
                    this.engine.ctx.currentTime + 0.05
                );
            }
        }, 50);
    }

    bend(value: number): void {
        if (!this.isPlaying || !this.sourceNode) return;
        const direction = value < 0x40 ? 1 : -1;
        const bendRate = this.playbackRate + direction * 0.03;
        this.sourceNode.playbackRate.linearRampToValueAtTime(
            bendRate,
            this.engine.ctx.currentTime + 0.01
        );

        if (this.scratchTimeout) clearTimeout(this.scratchTimeout);
        this.scratchTimeout = setTimeout(() => {
            if (this.sourceNode && this.isPlaying) {
                this.sourceNode.playbackRate.linearRampToValueAtTime(
                    this.playbackRate,
                    this.engine.ctx.currentTime + 0.1
                );
            }
        }, 100);
    }

    seekFast(value: number): void {
        if (!this.audioBuffer) return;
        const direction = value < 0x40 ? 1 : -1;
        const seekAmount = direction * (this.duration * 0.01); // 1% of track
        this.seek(this.getCurrentPosition() + seekAmount);
    }

    playStutter(): void {
        this.seek(this.cuePoint);
        if (!this.isPlaying) this.play();
    }

    rewindToStart(): void {
        this.seek(0);
    }

    // BPM detection (simple peak-based)
    private detectBPM(buffer: AudioBuffer): number {
        const data = buffer.getChannelData(0);
        const sampleRate = buffer.sampleRate;
        const len = Math.min(data.length, sampleRate * 30); // Analyze first 30s

        // Downsample for peak detection
        const step = 512;
        const peaks: number[] = [];
        let maxAmp = 0;

        for (let i = 0; i < len; i += step) {
            let sum = 0;
            const end = Math.min(i + step, len);
            for (let j = i; j < end; j++) {
                sum += Math.abs(data[j]);
            }
            const avg = sum / (end - i);
            if (avg > maxAmp) maxAmp = avg;
            peaks.push(avg);
        }

        // Find peaks above threshold
        const threshold = maxAmp * 0.7;
        const beatPositions: number[] = [];
        let lastPeak = -Infinity;

        for (let i = 1; i < peaks.length - 1; i++) {
            if (peaks[i] > threshold && peaks[i] > peaks[i - 1] && peaks[i] > peaks[i + 1]) {
                const timeSec = (i * step) / sampleRate;
                if (timeSec - lastPeak > 0.2) { // Min 200ms between beats
                    beatPositions.push(timeSec);
                    lastPeak = timeSec;
                }
            }
        }

        if (beatPositions.length < 4) return 120; // Default

        // Average interval
        let totalInterval = 0;
        let count = 0;
        for (let i = 1; i < beatPositions.length; i++) {
            const interval = beatPositions[i] - beatPositions[i - 1];
            if (interval > 0.25 && interval < 1.5) {
                totalInterval += interval;
                count++;
            }
        }

        if (count === 0) return 120;
        const avgInterval = totalInterval / count;
        let bpm = 60 / avgInterval;

        // Normalize to 60-180 range
        while (bpm < 60) bpm *= 2;
        while (bpm > 180) bpm /= 2;

        return Math.round(bpm * 10) / 10;
    }

    // Build waveform peaks for visualization
    private buildWaveformPeaks(buffer: AudioBuffer): number[] {
        const data = buffer.getChannelData(0);
        const samplesPerPeak = 512;
        const numPeaks = Math.ceil(data.length / samplesPerPeak);
        const peaks = new Array(numPeaks);

        for (let i = 0; i < numPeaks; i++) {
            let max = 0;
            const start = i * samplesPerPeak;
            const end = Math.min(start + samplesPerPeak, data.length);
            for (let j = start; j < end; j++) {
                const abs = Math.abs(data[j]);
                if (abs > max) max = abs;
            }
            peaks[i] = max;
        }

        return peaks;
    }
}
