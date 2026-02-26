// EQFilter.ts — 3-band EQ (lowshelf, peaking, highshelf) + filter knob (HPF/LPF sweep)

export class EQFilter {
    low: BiquadFilterNode;
    mid: BiquadFilterNode;
    high: BiquadFilterNode;
    filter: BiquadFilterNode;
    private ctx: AudioContext;

    constructor(ctx: AudioContext) {
        this.ctx = ctx;

        // Low shelf: 100 Hz
        this.low = ctx.createBiquadFilter();
        this.low.type = 'lowshelf';
        this.low.frequency.value = 100;
        this.low.gain.value = 0;

        // Mid peaking: 1000 Hz, Q = 1.0
        this.mid = ctx.createBiquadFilter();
        this.mid.type = 'peaking';
        this.mid.frequency.value = 1000;
        this.mid.Q.value = 1.0;
        this.mid.gain.value = 0;

        // High shelf: 10000 Hz
        this.high = ctx.createBiquadFilter();
        this.high.type = 'highshelf';
        this.high.frequency.value = 10000;
        this.high.gain.value = 0;

        // Filter knob (HPF/LPF sweep)
        this.filter = ctx.createBiquadFilter();
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 20000;
        this.filter.Q.value = 1.0;

        // Chain: low → mid → high → filter
        this.low.connect(this.mid);
        this.mid.connect(this.high);
        this.high.connect(this.filter);
    }

    get input(): AudioNode {
        return this.low;
    }

    get output(): AudioNode {
        return this.filter;
    }

    // value: 0 = -∞, 64 = 0dB, 127 = +6dB
    setLow(midiValue: number): void {
        const gain = this.midiToGain(midiValue);
        this.low.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.01);
    }

    setMid(midiValue: number): void {
        const gain = this.midiToGain(midiValue);
        this.mid.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.01);
    }

    setHigh(midiValue: number): void {
        const gain = this.midiToGain(midiValue);
        this.high.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.01);
    }

    // Filter knob: 0 = full HPF, 64 = off, 127 = full LPF
    setFilter(midiValue: number): void {
        const normalized = midiValue / 127;
        if (normalized < 0.45) {
            // HPF mode: sweep from 20Hz to 5000Hz
            this.filter.type = 'highpass';
            const freq = 20 + (1 - normalized / 0.45) * 4980;
            this.filter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.02);
        } else if (normalized > 0.55) {
            // LPF mode: sweep from 20000Hz to 500Hz
            this.filter.type = 'lowpass';
            const freq = 20000 - ((normalized - 0.55) / 0.45) * 19500;
            this.filter.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.02);
        } else {
            // Dead zone — filter off
            this.filter.type = 'lowpass';
            this.filter.frequency.setTargetAtTime(20000, this.ctx.currentTime, 0.02);
        }
    }

    private midiToGain(value: number): number {
        if (value === 0) return -40; // effectively -∞
        if (value <= 64) {
            // 0→-40dB, 64→0dB
            return ((value / 64) - 1) * 40;
        }
        // 64→0dB, 127→+6dB
        return ((value - 64) / 63) * 6;
    }
}
