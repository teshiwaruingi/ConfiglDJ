// BottomBar.tsx — Status bar with messages

import React from 'react';
import { useMidiStore } from '../../store/midiStore';

const BottomBar: React.FC = () => {
    const connected = useMidiStore(s => s.connected);

    return (
        <div className="flex items-center justify-between px-4 py-1 border-t border-white/5 bg-bg-surface/30">
            <span className="text-[10px] text-text-dim">
                {connected
                    ? '✓ MIDI Controller Connected — All controls active'
                    : '⚠ Connect your Hercules DJControl Inpulse 200 MK2 via USB'
                }
            </span>
            <span className="text-[10px] text-text-dim/40">
                Chrome 86+ required • Web MIDI + Web Audio API
            </span>
        </div>
    );
};

export default BottomBar;
