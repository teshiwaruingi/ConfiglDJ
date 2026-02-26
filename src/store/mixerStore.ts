// mixerStore.ts — Crossfader, gains, EQ state

import { create } from 'zustand';

interface EQState {
    high: number;
    mid: number;
    low: number;
    filter: number;
    gain: number;
    volume: number;
}

interface MixerStoreState {
    crossfader: number; // 0-127
    channelA: EQState;
    channelB: EQState;
    masterVolume: number;
    setCrossfader: (value: number) => void;
    setChannelA: (partial: Partial<EQState>) => void;
    setChannelB: (partial: Partial<EQState>) => void;
    setChannel: (ch: 'A' | 'B', partial: Partial<EQState>) => void;
    setMasterVolume: (value: number) => void;
}

const defaultEQ: EQState = {
    high: 64,
    mid: 64,
    low: 64,
    filter: 64,
    gain: 64,
    volume: 100,
};

export const useMixerStore = create<MixerStoreState>((set) => ({
    crossfader: 64,
    channelA: { ...defaultEQ },
    channelB: { ...defaultEQ },
    masterVolume: 1.0,
    setCrossfader: (value) => set({ crossfader: value }),
    setChannelA: (partial) => set((state) => ({ channelA: { ...state.channelA, ...partial } })),
    setChannelB: (partial) => set((state) => ({ channelB: { ...state.channelB, ...partial } })),
    setChannel: (ch, partial) => {
        if (ch === 'A') {
            set((state) => ({ channelA: { ...state.channelA, ...partial } }));
        } else {
            set((state) => ({ channelB: { ...state.channelB, ...partial } }));
        }
    },
    setMasterVolume: (value) => set({ masterVolume: value }),
}));
