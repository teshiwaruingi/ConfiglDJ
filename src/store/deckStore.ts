// deckStore.ts — Zustand store for Deck A & B audio state

import { create } from 'zustand';

export interface DeckState {
    isPlaying: boolean;
    bpm: number;
    position: number;
    duration: number;
    trackName: string;
    waveformPeaks: number[];
    hotCues: (number | null)[];
    loopActive: boolean;
    loopStart: number | null;
    loopEnd: number | null;
    loopBeats: number;
    playbackRate: number;
    scratchEnabled: boolean;
    volume: number;
    pitchValue: number; // 0-127 MIDI value
}

interface DeckStoreState {
    deckA: DeckState;
    deckB: DeckState;
    updateDeckA: (partial: Partial<DeckState>) => void;
    updateDeckB: (partial: Partial<DeckState>) => void;
    updateDeck: (deck: 'A' | 'B', partial: Partial<DeckState>) => void;
}

const defaultDeck: DeckState = {
    isPlaying: false,
    bpm: 0,
    position: 0,
    duration: 0,
    trackName: '',
    waveformPeaks: [],
    hotCues: [null, null, null, null],
    loopActive: false,
    loopStart: null,
    loopEnd: null,
    loopBeats: 4,
    playbackRate: 1.0,
    scratchEnabled: false,
    volume: 1.0,
    pitchValue: 64,
};

export const useDeckStore = create<DeckStoreState>((set) => ({
    deckA: { ...defaultDeck },
    deckB: { ...defaultDeck },
    updateDeckA: (partial) => set((state) => ({ deckA: { ...state.deckA, ...partial } })),
    updateDeckB: (partial) => set((state) => ({ deckB: { ...state.deckB, ...partial } })),
    updateDeck: (deck, partial) => {
        if (deck === 'A') {
            set((state) => ({ deckA: { ...state.deckA, ...partial } }));
        } else {
            set((state) => ({ deckB: { ...state.deckB, ...partial } }));
        }
    },
}));
