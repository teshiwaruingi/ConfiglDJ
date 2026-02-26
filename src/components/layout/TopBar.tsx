// TopBar.tsx — Logo, BPM master, clock, MIDI status

import React, { useEffect, useState } from 'react';
import { useMidiStore } from '../../store/midiStore';
import { useDeckStore } from '../../store/deckStore';

const TopBar: React.FC = () => {
    const midiConnected = useMidiStore(s => s.connected);
    const deviceName = useMidiStore(s => s.deviceName);
    const bpmA = useDeckStore(s => s.deckA.bpm);
    const bpmB = useDeckStore(s => s.deckB.bpm);
    const [clock, setClock] = useState('');

    useEffect(() => {
        const update = () => {
            const now = new Date();
            setClock(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        };
        update();
        const id = setInterval(update, 1000);
        return () => clearInterval(id);
    }, []);

    const masterBPM = bpmA > 0 ? bpmA : bpmB > 0 ? bpmB : 0;

    return (
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-bg-surface/50 backdrop-blur-sm">
            {/* Logo */}
            <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent-a to-accent-b flex items-center justify-center">
                    <span className="text-white text-sm font-black">DJ</span>
                </div>
                <span className="text-sm font-bold tracking-wider text-text-primary">
                    Personal<span className="text-accent-a">DJ</span>
                </span>
            </div>

            {/* Master BPM */}
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-text-dim uppercase">Master</span>
                    <span className="text-lg font-mono font-bold text-accent-gold">
                        {masterBPM > 0 ? masterBPM.toFixed(1) : '---'}
                    </span>
                    <span className="text-[10px] text-text-dim">BPM</span>
                </div>
            </div>

            {/* Clock + MIDI Status */}
            <div className="flex items-center gap-4">
                <span className="text-xs font-mono text-text-dim">{clock}</span>

                <div className="flex items-center gap-1.5">
                    <span
                        className="w-2 h-2 rounded-full"
                        style={{
                            background: midiConnected ? '#00ff88' : '#ff3d3d',
                            boxShadow: midiConnected ? '0 0 6px #00ff88' : '0 0 6px #ff3d3d',
                        }}
                    />
                    <span className="text-[10px] text-text-dim">
                        {midiConnected ? deviceName : 'No MIDI'}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default TopBar;
