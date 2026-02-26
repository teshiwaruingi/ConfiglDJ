// useMidi.ts — MIDI listener hook

import { useEffect, useRef } from 'react';
import { MidiController } from '../midi/MidiController';
import type { DeckPlayer } from '../engine/DeckPlayer';
import type { Mixer } from '../engine/Mixer';

export function useMidi(
    deckA: DeckPlayer | null,
    deckB: DeckPlayer | null,
    mixer: Mixer | null,
) {
    const controllerRef = useRef<MidiController | null>(null);

    useEffect(() => {
        if (!deckA || !deckB || !mixer) return;

        const controller = new MidiController(deckA, deckB, mixer);
        controllerRef.current = controller;
        controller.init();

        return () => {
            controller.destroy();
            controllerRef.current = null;
        };
    }, [deckA, deckB, mixer]);

    return controllerRef.current;
}
