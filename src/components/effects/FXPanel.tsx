// FXPanel.tsx — Effect unit per deck

import React, { useCallback, useState } from 'react';
import FXPad from './FXPad';
import type { DeckPlayer } from '../../engine/DeckPlayer';

interface FXPanelProps {
    deck: 'A' | 'B';
    player: DeckPlayer | null;
    color: string;
}

const effectNames = ['Echo', 'Filter', 'Reverb'];

const FXPanel: React.FC<FXPanelProps> = ({ deck, player, color }) => {
    const [activeEffects, setActiveEffects] = useState([false, false, false]);

    const toggleEffect = useCallback((index: number) => {
        if (!player) return;
        player.effects.toggleEffect(index);
        setActiveEffects(prev => {
            const next = [...prev];
            next[index] = !next[index];
            return next;
        });
    }, [player]);

    return (
        <div className="flex flex-col items-center gap-1.5">
            <span className="text-[9px] text-text-dim uppercase tracking-wider">
                FX {deck}
            </span>
            <div className="flex gap-1.5">
                {effectNames.map((name, i) => (
                    <FXPad
                        key={i}
                        name={name}
                        active={activeEffects[i]}
                        color={color}
                        onClick={() => toggleEffect(i)}
                    />
                ))}
            </div>
        </div>
    );
};

export default FXPanel;
