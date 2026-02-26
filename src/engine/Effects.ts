// Effects.ts — 3-slot FX chain per deck: Echo, Filter, Reverb

export interface FXSlot {
    name: string;
    enabled: boolean;
    node: AudioNode;
    wetGain: GainNode;
    dryGain: GainNode;
}

export class EffectsChain {
    private ctx: AudioContext;
    private inputNode: GainNode;
    private outputNode: GainNode;
    slots: FXSlot[] = [];
    private mixLevel: number = 0.6;

    // Echo nodes
    private delayNode!: DelayNode;
    private feedbackGain!: GainNode;

    // Filter sweep node
    private filterNode!: BiquadFilterNode;

    // Reverb node
    private convolverNode!: ConvolverNode;

    constructor(ctx: AudioContext) {
        this.ctx = ctx;
        this.inputNode = ctx.createGain();
        this.outputNode = ctx.createGain();

        this.createEcho();
        this.createFilter();
        this.createReverb();

        // Default: all effects off, input passes through
        this.inputNode.connect(this.outputNode);
    }

    get input(): AudioNode {
        return this.inputNode;
    }

    get output(): AudioNode {
        return this.outputNode;
    }

    private createEcho(): void {
        this.delayNode = this.ctx.createDelay(2.0);
        this.delayNode.delayTime.value = 0.375; // ~3/8 beat at 120 BPM
        this.feedbackGain = this.ctx.createGain();
        this.feedbackGain.gain.value = 0.4;

        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0;
        const dryGain = this.ctx.createGain();
        dryGain.gain.value = 1;

        // Feedback loop
        this.delayNode.connect(this.feedbackGain);
        this.feedbackGain.connect(this.delayNode);
        this.delayNode.connect(wetGain);

        this.slots.push({
            name: 'Echo',
            enabled: false,
            node: this.delayNode,
            wetGain,
            dryGain,
        });
    }

    private createFilter(): void {
        this.filterNode = this.ctx.createBiquadFilter();
        this.filterNode.type = 'lowpass';
        this.filterNode.frequency.value = 2000;
        this.filterNode.Q.value = 8;

        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0;
        const dryGain = this.ctx.createGain();
        dryGain.gain.value = 1;

        this.filterNode.connect(wetGain);

        this.slots.push({
            name: 'Filter',
            enabled: false,
            node: this.filterNode,
            wetGain,
            dryGain,
        });
    }

    private createReverb(): void {
        this.convolverNode = this.ctx.createConvolver();

        // Generate impulse response for reverb
        const length = this.ctx.sampleRate * 2;
        const impulse = this.ctx.createBuffer(2, length, this.ctx.sampleRate);
        for (let channel = 0; channel < 2; channel++) {
            const data = impulse.getChannelData(channel);
            for (let i = 0; i < length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
            }
        }
        this.convolverNode.buffer = impulse;

        const wetGain = this.ctx.createGain();
        wetGain.gain.value = 0;
        const dryGain = this.ctx.createGain();
        dryGain.gain.value = 1;

        this.convolverNode.connect(wetGain);

        this.slots.push({
            name: 'Reverb',
            enabled: false,
            node: this.convolverNode,
            wetGain,
            dryGain,
        });
    }

    toggleEffect(index: number): void {
        if (index < 0 || index >= this.slots.length) return;
        const slot = this.slots[index];
        slot.enabled = !slot.enabled;
        this.rebuildChain();
    }

    setEffectEnabled(index: number, enabled: boolean): void {
        if (index < 0 || index >= this.slots.length) return;
        this.slots[index].enabled = enabled;
        this.rebuildChain();
    }

    setMix(level: number): void {
        this.mixLevel = Math.max(0, Math.min(1, level));
        this.rebuildChain();
    }

    private rebuildChain(): void {
        // Disconnect everything
        this.inputNode.disconnect();

        const activeSlots = this.slots.filter(s => s.enabled);

        if (activeSlots.length === 0) {
            this.inputNode.connect(this.outputNode);
            return;
        }

        // Dry path
        const dryGain = this.ctx.createGain();
        dryGain.gain.value = 1 - this.mixLevel;
        this.inputNode.connect(dryGain);
        dryGain.connect(this.outputNode);

        // Wet path for each active effect
        for (const slot of activeSlots) {
            slot.wetGain.disconnect();
            slot.wetGain.gain.value = this.mixLevel / activeSlots.length;
            this.inputNode.connect(slot.node);
            slot.wetGain.connect(this.outputNode);
        }
    }

    isEffectEnabled(index: number): boolean {
        return this.slots[index]?.enabled ?? false;
    }
}
