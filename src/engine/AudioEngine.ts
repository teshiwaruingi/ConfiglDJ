// AudioEngine.ts — Singleton AudioContext manager with master routing

export class AudioEngine {
    private static instance: AudioEngine | null = null;
    ctx!: AudioContext;
    masterGain!: GainNode;
    masterAnalyser!: AnalyserNode;
    crossfaderGainA!: GainNode;
    crossfaderGainB!: GainNode;
    private _crossfaderValue: number = 0.5;

    private constructor() { }

    static getInstance(): AudioEngine {
        if (!AudioEngine.instance) {
            AudioEngine.instance = new AudioEngine();
        }
        return AudioEngine.instance;
    }

    async init(): Promise<void> {
        if (this.ctx) return;
        this.ctx = new AudioContext({ sampleRate: 44100 });

        // Master output chain
        this.masterAnalyser = this.ctx.createAnalyser();
        this.masterAnalyser.fftSize = 2048;
        this.masterAnalyser.smoothingTimeConstant = 0.8;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 1.0;

        // Crossfader gains for each deck
        this.crossfaderGainA = this.ctx.createGain();
        this.crossfaderGainB = this.ctx.createGain();

        // Route: crossfader gains → master gain → analyser → destination
        this.crossfaderGainA.connect(this.masterGain);
        this.crossfaderGainB.connect(this.masterGain);
        this.masterGain.connect(this.masterAnalyser);
        this.masterAnalyser.connect(this.ctx.destination);

        this.setCrossfader(0.5);

        if (this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }
    }

    // Constant power crossfade curve
    setCrossfader(value: number): void {
        this._crossfaderValue = value;
        const angle = value * Math.PI * 0.5;
        this.crossfaderGainA.gain.setTargetAtTime(Math.cos(angle), this.ctx.currentTime, 0.01);
        this.crossfaderGainB.gain.setTargetAtTime(Math.sin(angle), this.ctx.currentTime, 0.01);
    }

    getCrossfaderValue(): number {
        return this._crossfaderValue;
    }

    setMasterVolume(value: number): void {
        this.masterGain.gain.setTargetAtTime(value, this.ctx.currentTime, 0.01);
    }

    async resume(): Promise<void> {
        if (this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }
    }

    async close(): Promise<void> {
        if (this.ctx && this.ctx.state !== 'closed') {
            await this.ctx.close();
        }
    }
}
