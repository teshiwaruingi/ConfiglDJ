// midiStore.ts — MIDI device state

import { create } from 'zustand';

export type PadMode = 'hotcue' | 'looproll' | 'fx' | 'sampler';

interface MidiStoreState {
    connected: boolean;
    deviceName: string;
    shiftActive: boolean;
    padModeA: PadMode;
    padModeB: PadMode;
    setConnected: (connected: boolean, name?: string) => void;
    setShiftActive: (active: boolean) => void;
    setPadMode: (deck: 'A' | 'B', mode: PadMode) => void;
}

export const useMidiStore = create<MidiStoreState>((set) => ({
    connected: false,
    deviceName: '',
    shiftActive: false,
    padModeA: 'hotcue',
    padModeB: 'hotcue',
    setConnected: (connected, name = '') => set({ connected, deviceName: name }),
    setShiftActive: (active) => set({ shiftActive: active }),
    setPadMode: (deck, mode) => {
        if (deck === 'A') set({ padModeA: mode });
        else set({ padModeB: mode });
    },
}));
