// LoopSection.tsx — Loop activate, halve, double controls

import React from 'react';
import LEDButton from '../ui/LEDButton';

interface LoopSectionProps {
    loopActive: boolean;
    loopBeats: number;
    color: string;
    onToggleLoop: () => void;
    onHalve: () => void;
    onDouble: () => void;
}

const LoopSection: React.FC<LoopSectionProps> = ({
    loopActive,
    loopBeats,
    color,
    onToggleLoop,
    onHalve,
    onDouble,
}) => {
    return (
        <div className="flex items-center gap-1.5">
            <LEDButton
                label="LOOP"
                active={loopActive}
                color={color}
                onClick={onToggleLoop}
                size="sm"
            />
            <LEDButton
                label="½"
                active={false}
                color={color}
                onClick={onHalve}
                size="sm"
            />
            <span className="text-[10px] font-mono text-text-dim px-1">
                {loopBeats}
            </span>
            <LEDButton
                label="×2"
                active={false}
                color={color}
                onClick={onDouble}
                size="sm"
            />
        </div>
    );
};

export default LoopSection;
