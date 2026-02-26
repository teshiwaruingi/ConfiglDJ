// MidiController.ts — Web MIDI init, port detection, startup/shutdown sequences

import { DeckPlayer } from '../engine/DeckPlayer';
import { Mixer } from '../engine/Mixer';
import { buildMidiMap, type MidiMapEntry } from './InpulseMk2Map';
import { useMidiStore } from '../store/midiStore';

export interface MidiOutput {
    send: (data: number[]) => void;
}

export class MidiController {
    private midiAccess: MIDIAccess | null = null;
    private input: MIDIInput | null = null;
    private output: MIDIOutput | null = null;
    private midiMap: Record<string, MidiMapEntry> = {};
    private deckA: DeckPlayer;
    private deckB: DeckPlayer;
    private mixer: Mixer;
    private reconnectInterval: ReturnType<typeof setInterval> | null = null;

    constructor(deckA: DeckPlayer, deckB: DeckPlayer, mixer: Mixer) {
        this.deckA = deckA;
        this.deckB = deckB;
        this.mixer = mixer;
        this.midiMap = buildMidiMap();
    }

    async init(): Promise<boolean> {
        try {
            if (!navigator.requestMIDIAccess) {
                console.warn('Web MIDI API not supported');
                return false;
            }

            this.midiAccess = await navigator.requestMIDIAccess({ sysex: false });

            // Listen for connect/disconnect
            this.midiAccess.onstatechange = (e) => {
                const port = (e as MIDIConnectionEvent).port;
                if (port) {
                    console.log(`MIDI port ${port.name} ${port.state}`);
                    if (port.state === 'disconnected') {
                        this.handleDisconnect();
                    } else if (port.state === 'connected') {
                        this.findAndConnect();
                    }
                }
            };

            return this.findAndConnect();
        } catch (err) {
            console.error('MIDI init failed:', err);
            return false;
        }
    }

    private findAndConnect(): boolean {
        if (!this.midiAccess) return false;

        // Find Inpulse 200 MK2
        const inputs = [...this.midiAccess.inputs.values()];
        const outputs = [...this.midiAccess.outputs.values()];

        this.input = inputs.find(i =>
            i.name?.toLowerCase().includes('inpulse') ||
            i.name?.toLowerCase().includes('hercules')
        ) || null;

        this.output = outputs.find(o =>
            o.name?.toLowerCase().includes('inpulse') ||
            o.name?.toLowerCase().includes('hercules')
        ) || null;

        if (this.input) {
            this.input.onmidimessage = this.handleMessage.bind(this);
            useMidiStore.getState().setConnected(true, this.input.name || 'Hercules DJControl');
            this.sendStartupSequence();

            if (this.reconnectInterval) {
                clearInterval(this.reconnectInterval);
                this.reconnectInterval = null;
            }

            console.log(`MIDI connected: ${this.input.name}`);
            return true;
        }

        useMidiStore.getState().setConnected(false);
        return false;
    }

    private handleMessage(event: MIDIMessageEvent): void {
        if (!event.data || event.data.length < 3) return;
        const [status, control, value] = event.data;
        const key = `${status}-${control}`;
        const entry = this.midiMap[key];

        if (entry) {
            const outputWrapper: MidiOutput | null = this.output
                ? { send: (data: number[]) => this.output!.send(data) }
                : null;
            entry.handler(value, this.deckA, this.deckB, this.mixer, outputWrapper);
        }
    }

    private sendStartupSequence(): void {
        if (!this.output) return;

        // Request all current values from controller
        this.output.send([0xB0, 0x7F, 0x7F]);

        // Vinyl LED on for both decks
        this.output.send([0x94, 0x03, 0x7F]);
        this.output.send([0x95, 0x03, 0x7F]);

        // Browser button LED on
        this.output.send([0x90, 0x04, 0x05]);
    }

    sendShutdownSequence(): void {
        if (!this.output) return;

        // Signal app closed
        this.output.send([0xB0, 0x7F, 0x7E]);
        // Browser LED off
        this.output.send([0x90, 0x04, 0x00]);
    }

    private handleDisconnect(): void {
        useMidiStore.getState().setConnected(false);
        this.input = null;
        this.output = null;

        // Start reconnect polling
        if (!this.reconnectInterval) {
            this.reconnectInterval = setInterval(() => {
                this.findAndConnect();
            }, 2000);
        }
    }

    sendLED(status: number, control: number, value: number): void {
        if (this.output) {
            this.output.send([status, control, value]);
        }
    }

    destroy(): void {
        this.sendShutdownSequence();
        if (this.input) {
            this.input.onmidimessage = null;
        }
        if (this.reconnectInterval) {
            clearInterval(this.reconnectInterval);
        }
    }
}
