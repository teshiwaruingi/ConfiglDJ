// ChannelStrip.tsx — Volume fader + EQ knobs + VU meter per channel

import React from 'react';
import Fader from '../ui/Fader';
import VUMeter from '../ui/VUMeter';
import EQKnobs from './EQKnobs';

interface ChannelStripProps {
    label: string;
    color: string;
    volume: number;
    high: number;
    mid: number;
    low: number;
    filter: number;
    gain: number;
    analyser: AnalyserNode | null;
    onVolumeChange: (v: number) => void;
    onHighChange: (v: number) => void;
    onMidChange: (v: number) => void;
    onLowChange: (v: number) => void;
    onFilterChange: (v: number) => void;
    onGainChange: (v: number) => void;
}

const ChannelStrip: React.FC<ChannelStripProps> = ({
    label, color,
    volume, high, mid, low, filter, gain,
    analyser,
    onVolumeChange,
    onHighChange, onMidChange, onLowChange, onFilterChange, onGainChange,
}) => {
    return (
        <div className="flex flex-col items-center gap-2">
            <span
                className="text-[10px] font-bold tracking-wider"
                style={{ color }}
            >
                {label}
            </span>

            <EQKnobs
                high={high}
                mid={mid}
                low={low}
                filter={filter}
                gain={gain}
                color={color}
                onHighChange={onHighChange}
                onMidChange={onMidChange}
                onLowChange={onLowChange}
                onFilterChange={onFilterChange}
                onGainChange={onGainChange}
            />

            <div className="flex items-end gap-1">
                <Fader
                    value={volume}
                    onChange={onVolumeChange}
                    orientation="vertical"
                    length={100}
                    width={18}
                    color={color}
                />
                <VUMeter
                    analyser={analyser}
                    height={100}
                    width={8}
                />
            </div>
        </div>
    );
};

export default ChannelStrip;
