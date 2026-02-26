// PitchSlider.tsx — Vertical pitch/rate fader with soft takeover indicator

import React from 'react';
import Fader from '../ui/Fader';

interface PitchSliderProps {
    value: number;       // 0-127
    playbackRate: number;
    color: string;
    onChange: (value: number) => void;
}

const PitchSlider: React.FC<PitchSliderProps> = ({
    value,
    playbackRate,
    color,
    onChange,
}) => {
    const percentChange = ((playbackRate - 1) * 100).toFixed(1);
    const sign = parseFloat(percentChange) >= 0 ? '+' : '';

    return (
        <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] text-text-dim uppercase tracking-wider">Pitch</span>
            <Fader
                value={value}
                onChange={onChange}
                orientation="vertical"
                length={100}
                width={20}
                color={color}
            />
            <span
                className="text-[11px] font-mono"
                style={{ color: Math.abs(playbackRate - 1) > 0.001 ? color : '#6b6b88' }}
            >
                {sign}{percentChange}%
            </span>
        </div>
    );
};

export default PitchSlider;
