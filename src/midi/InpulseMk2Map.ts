// InpulseMk2Map.ts — Complete MIDI map for Hercules DJControl Inpulse 200 MK2

import { DeckPlayer } from '../engine/DeckPlayer';
import { Mixer } from '../engine/Mixer';
import { useDeckStore } from '../store/deckStore';
import { useMixerStore } from '../store/mixerStore';
import { useMidiStore } from '../store/midiStore';
import { useLibraryStore } from '../store/libraryStore';
import type { MidiOutput } from './MidiController';

export interface MidiMapEntry {
    action: string;
    handler: (value: number, deckA: DeckPlayer, deckB: DeckPlayer, mixer: Mixer, output: MidiOutput | null) => void;
}

type MidiMap = Record<string, MidiMapEntry>;

function syncDeckState(deck: DeckPlayer, which: 'A' | 'B') {
    useDeckStore.getState().updateDeck(which, {
        isPlaying: deck.isPlaying,
        bpm: deck.bpm,
        position: deck.getCurrentPosition(),
        duration: deck.duration,
        trackName: deck.trackName,
        waveformPeaks: deck.waveformPeaks,
        hotCues: [...deck.hotCues],
        loopActive: deck.loopActive,
        loopStart: deck.loopStart,
        loopEnd: deck.loopEnd,
        loopBeats: deck.loopBeats,
        playbackRate: deck.playbackRate,
        scratchEnabled: deck.scratchEnabled,
    });
}

// LED helpers
function sendLED(output: MidiOutput | null, status: number, control: number, value: number) {
    if (output) output.send([status, control, value]);
}

export function buildMidiMap(): MidiMap {
    const map: MidiMap = {};

    // ─── GLOBAL / BROWSER ───
    // Browser button
    map['144-0'] = {
        action: 'Browser button',
        handler: (_v, _da, _db, _m, _o) => {
            useLibraryStore.getState().toggleOpen();
        },
    };

    // Browse encoder rotate — scroll track list
    map['176-0'] = {
        action: 'Browse encoder rotate',
        handler: (value) => {
            const dir = value < 0x40 ? -1 : 1;
            const store = useLibraryStore.getState();
            const newIdx = Math.max(0, Math.min(store.tracks.length - 1, store.selectedIndex + dir));
            store.setSelectedIndex(newIdx);
        },
    };

    // Crossfader
    map['176-8'] = {
        action: 'Crossfader',
        handler: (value, _da, _db, mixer) => {
            mixer.setCrossfader(value);
            useMixerStore.getState().setCrossfader(value);
        },
    };

    // ─── DECK A — NORMAL (0x91 = 145) ───
    // Play/Pause
    map['145-7'] = {
        action: 'Deck A — Play/Pause',
        handler: (value, deckA, _db, _m, output) => {
            if (value === 0) return; // Note off
            if (deckA.isPlaying) deckA.pause();
            else deckA.play();
            syncDeckState(deckA, 'A');
            sendLED(output, 0x91, 0x07, deckA.isPlaying ? 0x7F : 0x00);
        },
    };

    // Cue
    map['145-6'] = {
        action: 'Deck A — Cue',
        handler: (value, deckA, _db, _m, _o) => {
            if (value === 0) return;
            deckA.cue();
            syncDeckState(deckA, 'A');
        },
    };

    // Sync
    map['145-5'] = {
        action: 'Deck A — Sync',
        handler: (value, deckA, deckB, _m, output) => {
            if (value === 0) return;
            if (deckB.bpm > 0 && deckA.bpm > 0) {
                const rate = deckB.bpm / deckA.bpm;
                deckA.playbackRate = rate;
                if (deckA.isPlaying) {
                    deckA.seek(deckA.getCurrentPosition()); // Restart with new rate
                }
            }
            syncDeckState(deckA, 'A');
            sendLED(output, 0x91, 0x05, 0x7F);
        },
    };

    // PFL (headphone)
    map['145-12'] = {
        action: 'Deck A — PFL',
        handler: () => { /* PFL toggle — stub */ },
    };

    // Load track
    map['145-13'] = {
        action: 'Deck A — Load track',
        handler: () => {
            const store = useLibraryStore.getState();
            if (store.selectedIndex >= 0 && store.selectedIndex < store.tracks.length) {
                // Load handled via UI — trigger load event
                const track = store.tracks[store.selectedIndex];
                store.addRecentlyPlayed(track.id);
            }
        },
    };

    // Beat Loop activate
    map['145-3'] = {
        action: 'Deck A — Loop',
        handler: (value, deckA, _db, _m, _o) => {
            if (value === 0) return;
            deckA.toggleLoop();
            syncDeckState(deckA, 'A');
        },
    };

    // Loop Halve
    map['145-9'] = {
        action: 'Deck A — Loop Halve',
        handler: (value, deckA) => {
            if (value === 0) return;
            deckA.halveLoop();
            syncDeckState(deckA, 'A');
        },
    };

    // Loop Double
    map['145-10'] = {
        action: 'Deck A — Loop Double',
        handler: (value, deckA) => {
            if (value === 0) return;
            deckA.doubleLoop();
            syncDeckState(deckA, 'A');
        },
    };

    // Jog wheel touch
    map['145-8'] = {
        action: 'Deck A — Jog touch',
        handler: (value, deckA) => {
            deckA.scratchEnabled = value > 0;
            syncDeckState(deckA, 'A');
        },
    };

    // ─── DECK B — NORMAL (0x92 = 146) ───
    map['146-7'] = {
        action: 'Deck B — Play/Pause',
        handler: (value, _da, deckB, _m, output) => {
            if (value === 0) return;
            if (deckB.isPlaying) deckB.pause();
            else deckB.play();
            syncDeckState(deckB, 'B');
            sendLED(output, 0x92, 0x07, deckB.isPlaying ? 0x7F : 0x00);
        },
    };

    map['146-6'] = {
        action: 'Deck B — Cue',
        handler: (value, _da, deckB) => {
            if (value === 0) return;
            deckB.cue();
            syncDeckState(deckB, 'B');
        },
    };

    map['146-5'] = {
        action: 'Deck B — Sync',
        handler: (value, deckA, deckB, _m, output) => {
            if (value === 0) return;
            if (deckA.bpm > 0 && deckB.bpm > 0) {
                const rate = deckA.bpm / deckB.bpm;
                deckB.playbackRate = rate;
                if (deckB.isPlaying) {
                    deckB.seek(deckB.getCurrentPosition());
                }
            }
            syncDeckState(deckB, 'B');
            sendLED(output, 0x92, 0x05, 0x7F);
        },
    };

    map['146-12'] = { action: 'Deck B — PFL', handler: () => { } };

    map['146-13'] = {
        action: 'Deck B — Load track',
        handler: () => {
            const store = useLibraryStore.getState();
            if (store.selectedIndex >= 0 && store.selectedIndex < store.tracks.length) {
                const track = store.tracks[store.selectedIndex];
                store.addRecentlyPlayed(track.id);
            }
        },
    };

    map['146-3'] = {
        action: 'Deck B — Loop',
        handler: (value, _da, deckB) => {
            if (value === 0) return;
            deckB.toggleLoop();
            syncDeckState(deckB, 'B');
        },
    };

    map['146-9'] = {
        action: 'Deck B — Loop Halve',
        handler: (value, _da, deckB) => {
            if (value === 0) return;
            deckB.halveLoop();
            syncDeckState(deckB, 'B');
        },
    };

    map['146-10'] = {
        action: 'Deck B — Loop Double',
        handler: (value, _da, deckB) => {
            if (value === 0) return;
            deckB.doubleLoop();
            syncDeckState(deckB, 'B');
        },
    };

    map['146-8'] = {
        action: 'Deck B — Jog touch',
        handler: (value, _da, deckB) => {
            deckB.scratchEnabled = value > 0;
            syncDeckState(deckB, 'B');
        },
    };

    // ─── DECK A — SHIFT (0x94 = 148) ───
    map['148-7'] = {
        action: 'Deck A — Play Stutter',
        handler: (value, deckA) => {
            if (value === 0) return;
            deckA.playStutter();
            syncDeckState(deckA, 'A');
        },
    };

    map['148-6'] = {
        action: 'Deck A — Rewind to start',
        handler: (value, deckA) => {
            if (value === 0) return;
            deckA.rewindToStart();
            syncDeckState(deckA, 'A');
        },
    };

    map['148-5'] = {
        action: 'Deck A — Sync Master',
        handler: () => { /* Set this deck as tempo master — stub */ },
    };

    map['148-3'] = {
        action: 'Deck A — Vinyl toggle',
        handler: (value, deckA, _db, _m, output) => {
            if (value === 0) return;
            deckA.scratchEnabled = !deckA.scratchEnabled;
            syncDeckState(deckA, 'A');
            sendLED(output, 0x94, 0x03, deckA.scratchEnabled ? 0x7F : 0x00);
        },
    };

    map['148-9'] = {
        action: 'Deck A — Beatloop 4',
        handler: (value, deckA) => {
            if (value === 0) return;
            deckA.loopBeats = 4;
            deckA.toggleLoop();
            syncDeckState(deckA, 'A');
        },
    };

    map['148-10'] = {
        action: 'Deck A — Reloop',
        handler: (value, deckA) => {
            if (value === 0) return;
            deckA.reloop();
            syncDeckState(deckA, 'A');
        },
    };

    map['148-8'] = {
        action: 'Deck A — Jog Seek mode',
        handler: (value, deckA) => {
            // Shift + jog touch = seek mode
            deckA.scratchEnabled = value > 0;
        },
    };

    // ─── DECK B — SHIFT (0x95 = 149) ───
    map['149-7'] = {
        action: 'Deck B — Play Stutter',
        handler: (value, _da, deckB) => {
            if (value === 0) return;
            deckB.playStutter();
            syncDeckState(deckB, 'B');
        },
    };

    map['149-6'] = {
        action: 'Deck B — Rewind to start',
        handler: (value, _da, deckB) => {
            if (value === 0) return;
            deckB.rewindToStart();
            syncDeckState(deckB, 'B');
        },
    };

    map['149-5'] = { action: 'Deck B — Sync Master', handler: () => { } };

    map['149-3'] = {
        action: 'Deck B — Vinyl toggle',
        handler: (value, _da, deckB, _m, output) => {
            if (value === 0) return;
            deckB.scratchEnabled = !deckB.scratchEnabled;
            syncDeckState(deckB, 'B');
            sendLED(output, 0x95, 0x03, deckB.scratchEnabled ? 0x7F : 0x00);
        },
    };

    map['149-9'] = {
        action: 'Deck B — Beatloop 4',
        handler: (value, _da, deckB) => {
            if (value === 0) return;
            deckB.loopBeats = 4;
            deckB.toggleLoop();
            syncDeckState(deckB, 'B');
        },
    };

    map['149-10'] = {
        action: 'Deck B — Reloop',
        handler: (value, _da, deckB) => {
            if (value === 0) return;
            deckB.reloop();
            syncDeckState(deckB, 'B');
        },
    };

    map['149-8'] = {
        action: 'Deck B — Jog Seek mode',
        handler: (value, _da, deckB) => {
            deckB.scratchEnabled = value > 0;
        },
    };

    // ─── DECK A — PADS (0x96 = 150) ───
    // Hot Cue mode
    for (let i = 0; i < 4; i++) {
        map[`150-${i}`] = {
            action: `Deck A — Hot Cue ${i + 1}`,
            handler: (value, deckA, _db, _m, output) => {
                if (value === 0) return;
                deckA.setHotCue(i);
                syncDeckState(deckA, 'A');
                if (deckA.hotCues[i] !== null) {
                    sendLED(output, 0x96, i, 0x7E);
                }
            },
        };

        // SHIFT + Pad = Clear hot cue
        map[`150-${8 + i}`] = {
            action: `Deck A — Clear Hot Cue ${i + 1}`,
            handler: (value, deckA, _db, _m, output) => {
                if (value === 0) return;
                deckA.clearHotCue(i);
                syncDeckState(deckA, 'A');
                sendLED(output, 0x96, i, 0x00);
            },
        };
    }

    // Loop Roll mode
    const loopRollBeats = [1, 2, 4, 8];
    for (let i = 0; i < 4; i++) {
        map[`150-${0x10 + i}`] = {
            action: `Deck A — Loop Roll ${loopRollBeats[i]}`,
            handler: (value, deckA, _db, _m, output) => {
                if (value > 0) {
                    deckA.loopBeats = loopRollBeats[i];
                    if (!deckA.loopActive) deckA.toggleLoop();
                    sendLED(output, 0x96, 0x10 + i, 0x7F);
                } else {
                    deckA.loopActive = false;
                    sendLED(output, 0x96, 0x10 + i, 0x00);
                }
                syncDeckState(deckA, 'A');
            },
        };
    }

    // FX mode
    for (let i = 0; i < 3; i++) {
        map[`150-${0x20 + i}`] = {
            action: `Deck A — FX ${i + 1}`,
            handler: (value, deckA, _db, _m, output) => {
                if (value === 0) return;
                deckA.effects.toggleEffect(i);
                const enabled = deckA.effects.isEffectEnabled(i);
                sendLED(output, 0x96, 0x20 + i, enabled ? 0x7F : 0x00);
            },
        };
    }

    // Sampler mode (pads 0x30-0x33)
    for (let i = 0; i < 4; i++) {
        map[`150-${0x30 + i}`] = {
            action: `Deck A — Sampler ${i + 1}`,
            handler: (_value, _da, _db, _m, output) => {
                // Sampler stub
                sendLED(output, 0x96, 0x30 + i, 0x7F);
            },
        };
    }

    // ─── DECK B — PADS (0x97 = 151) ───
    for (let i = 0; i < 4; i++) {
        map[`151-${i}`] = {
            action: `Deck B — Hot Cue ${i + 1}`,
            handler: (value, _da, deckB, _m, output) => {
                if (value === 0) return;
                deckB.setHotCue(i);
                syncDeckState(deckB, 'B');
                if (deckB.hotCues[i] !== null) {
                    sendLED(output, 0x97, i, 0x7E);
                }
            },
        };

        map[`151-${8 + i}`] = {
            action: `Deck B — Clear Hot Cue ${i + 1}`,
            handler: (value, _da, deckB, _m, output) => {
                if (value === 0) return;
                deckB.clearHotCue(i);
                syncDeckState(deckB, 'B');
                sendLED(output, 0x97, i, 0x00);
            },
        };
    }

    for (let i = 0; i < 4; i++) {
        map[`151-${0x10 + i}`] = {
            action: `Deck B — Loop Roll ${loopRollBeats[i]}`,
            handler: (value, _da, deckB, _m, output) => {
                if (value > 0) {
                    deckB.loopBeats = loopRollBeats[i];
                    if (!deckB.loopActive) deckB.toggleLoop();
                    sendLED(output, 0x97, 0x10 + i, 0x7F);
                } else {
                    deckB.loopActive = false;
                    sendLED(output, 0x97, 0x10 + i, 0x00);
                }
                syncDeckState(deckB, 'B');
            },
        };
    }

    for (let i = 0; i < 3; i++) {
        map[`151-${0x20 + i}`] = {
            action: `Deck B — FX ${i + 1}`,
            handler: (value, _da, deckB, _m, output) => {
                if (value === 0) return;
                deckB.effects.toggleEffect(i);
                const enabled = deckB.effects.isEffectEnabled(i);
                sendLED(output, 0x97, 0x20 + i, enabled ? 0x7F : 0x00);
            },
        };
    }

    for (let i = 0; i < 4; i++) {
        map[`151-${0x30 + i}`] = {
            action: `Deck B — Sampler ${i + 5}`,
            handler: (_value, _da, _db, _m, output) => {
                sendLED(output, 0x97, 0x30 + i, 0x7F);
            },
        };
    }

    // ─── CONTINUOUS CONTROLS (CC) ───

    // Deck A jog wheel (0xB1 = 177)
    map['177-34'] = {
        action: 'Deck A — Jog rotation',
        handler: (value, deckA) => {
            if (deckA.scratchEnabled) {
                deckA.scratch(value);
            } else {
                deckA.bend(value);
            }
        },
    };

    map['177-33'] = {
        action: 'Deck A — Jog edge (bend)',
        handler: (value, deckA) => {
            deckA.bend(value);
        },
    };

    // Deck A jog shift (0xB4 = 180) — seek
    map['180-34'] = {
        action: 'Deck A — Jog seek',
        handler: (value, deckA) => {
            deckA.seekFast(value);
            syncDeckState(deckA, 'A');
        },
    };

    map['180-33'] = {
        action: 'Deck A — Jog edge seek',
        handler: (value, deckA) => {
            deckA.seekFast(value);
            syncDeckState(deckA, 'A');
        },
    };

    // Deck B jog wheel (0xB2 = 178)
    map['178-34'] = {
        action: 'Deck B — Jog rotation',
        handler: (value, _da, deckB) => {
            if (deckB.scratchEnabled) {
                deckB.scratch(value);
            } else {
                deckB.bend(value);
            }
        },
    };

    map['178-33'] = {
        action: 'Deck B — Jog edge (bend)',
        handler: (value, _da, deckB) => {
            deckB.bend(value);
        },
    };

    // Deck B jog shift (0xB5 = 181)
    map['181-34'] = {
        action: 'Deck B — Jog seek',
        handler: (value, _da, deckB) => {
            deckB.seekFast(value);
            syncDeckState(deckB, 'B');
        },
    };

    map['181-33'] = {
        action: 'Deck B — Jog edge seek',
        handler: (value, _da, deckB) => {
            deckB.seekFast(value);
            syncDeckState(deckB, 'B');
        },
    };

    // Pitch sliders
    map['177-1'] = {
        action: 'Deck A — Pitch',
        handler: (value, deckA) => {
            const applied = deckA.pitchSoftTakeover.update(value);
            if (applied !== null) {
                deckA.setRate(value);
                useDeckStore.getState().updateDeckA({ pitchValue: value, playbackRate: deckA.playbackRate });
            }
        },
    };

    map['178-1'] = {
        action: 'Deck B — Pitch',
        handler: (value, _da, deckB) => {
            const applied = deckB.pitchSoftTakeover.update(value);
            if (applied !== null) {
                deckB.setRate(value);
                useDeckStore.getState().updateDeckB({ pitchValue: value, playbackRate: deckB.playbackRate });
            }
        },
    };

    // Volume faders
    map['177-2'] = {
        action: 'Deck A — Volume',
        handler: (value, deckA) => {
            deckA.setVolume(value);
            useMixerStore.getState().setChannelA({ volume: value });
        },
    };

    map['178-2'] = {
        action: 'Deck B — Volume',
        handler: (value, _da, deckB) => {
            deckB.setVolume(value);
            useMixerStore.getState().setChannelB({ volume: value });
        },
    };

    // EQ knobs
    map['177-7'] = {
        action: 'Deck A — High EQ',
        handler: (value, deckA) => {
            deckA.eq.setHigh(value);
            useMixerStore.getState().setChannelA({ high: value });
        },
    };

    map['177-8'] = {
        action: 'Deck A — Mid EQ',
        handler: (value, deckA) => {
            deckA.eq.setMid(value);
            useMixerStore.getState().setChannelA({ mid: value });
        },
    };

    map['177-9'] = {
        action: 'Deck A — Low EQ',
        handler: (value, deckA) => {
            deckA.eq.setLow(value);
            useMixerStore.getState().setChannelA({ low: value });
        },
    };

    map['178-7'] = {
        action: 'Deck B — High EQ',
        handler: (value, _da, deckB) => {
            deckB.eq.setHigh(value);
            useMixerStore.getState().setChannelB({ high: value });
        },
    };

    map['178-8'] = {
        action: 'Deck B — Mid EQ',
        handler: (value, _da, deckB) => {
            deckB.eq.setMid(value);
            useMixerStore.getState().setChannelB({ mid: value });
        },
    };

    map['178-9'] = {
        action: 'Deck B — Low EQ',
        handler: (value, _da, deckB) => {
            deckB.eq.setLow(value);
            useMixerStore.getState().setChannelB({ low: value });
        },
    };

    // Gain knobs
    map['177-10'] = {
        action: 'Deck A — Gain',
        handler: (value, deckA) => {
            deckA.setGain(value);
            useMixerStore.getState().setChannelA({ gain: value });
        },
    };

    map['178-10'] = {
        action: 'Deck B — Gain',
        handler: (value, _da, deckB) => {
            deckB.setGain(value);
            useMixerStore.getState().setChannelB({ gain: value });
        },
    };

    // Filter knobs
    map['177-6'] = {
        action: 'Deck A — Filter',
        handler: (value, deckA) => {
            deckA.eq.setFilter(value);
            useMixerStore.getState().setChannelA({ filter: value });
        },
    };

    map['178-6'] = {
        action: 'Deck B — Filter',
        handler: (value, _da, deckB) => {
            deckB.eq.setFilter(value);
            useMixerStore.getState().setChannelB({ filter: value });
        },
    };

    return map;
}
