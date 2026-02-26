// useWaveform.ts — Hook for waveform position updates

import { useEffect, useRef } from 'react';
import { useDeckStore } from '../store/deckStore';
import type { DeckPlayer } from '../engine/DeckPlayer';

export function useWaveformUpdater(deckA: DeckPlayer | null, deckB: DeckPlayer | null) {
    const rafId = useRef<number>(0);

    useEffect(() => {
        const update = () => {
            const { updateDeckA, updateDeckB } = useDeckStore.getState();

            if (deckA && deckA.isPlaying) {
                updateDeckA({ position: deckA.getCurrentPosition() });
            }
            if (deckB && deckB.isPlaying) {
                updateDeckB({ position: deckB.getCurrentPosition() });
            }

            rafId.current = requestAnimationFrame(update);
        };

        rafId.current = requestAnimationFrame(update);
        return () => cancelAnimationFrame(rafId.current);
    }, [deckA, deckB]);
}
