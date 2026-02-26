// Mixer.ts — Crossfader and channel routing logic

import { AudioEngine } from './AudioEngine';

export class Mixer {
    private engine: AudioEngine;

    constructor() {
        this.engine = AudioEngine.getInstance();
    }

    setCrossfader(midiValue: number): void {
        // 0 = full left (Deck A), 127 = full right (Deck B)
        const value = midiValue / 127;
        this.engine.setCrossfader(value);
    }

    setMasterVolume(value: number): void {
        this.engine.setMasterVolume(value);
    }
}
