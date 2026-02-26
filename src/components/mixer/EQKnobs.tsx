// EQKnobs.tsx — High/Mid/Low knobs for a channel

import React from 'react';
import Knob from '../ui/Knob';

interface EQKnobsProps {
    high: number;
    mid: number;
    low: number;
    filter: number;
    gain: number;
    color: string;
    onHighChange: (v: number) => void;
    onMidChange: (v: number) => void;
    onLowChange: (v: number) => void;
    onFilterChange: (v: number) => void;
    onGainChange: (v: number) => void;
}

const EQKnobs: React.FC<EQKnobsProps> = ({
    high, mid, low, filter, gain, color,
    onHighChange, onMidChange, onLowChange, onFilterChange, onGainChange,
}) => {
    return (
        <div className="flex flex-col items-center gap-2">
            <Knob value={gain} onChange={onGainChange} size={36} label="Gain" color={color} />
            <Knob value={high} onChange={onHighChange} size={36} label="Hi" color={color} />
            <Knob value={mid} onChange={onMidChange} size={36} label="Mid" color={color} />
            <Knob value={low} onChange={onLowChange} size={36} label="Lo" color={color} />
            <Knob value={filter} onChange={onFilterChange} size={36} label="Filter" color="#ffd700" />
        </div>
    );
};

export default EQKnobs;
