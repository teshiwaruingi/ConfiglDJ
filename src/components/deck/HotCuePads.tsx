// HotCuePads.tsx — 4 hot cue pads in a 2×2 grid

import React from 'react';

interface HotCuePadsProps {
    hotCues: (number | null)[];
    color: string;
    onSetCue: (index: number) => void;
    onClearCue: (index: number) => void;
}

const cueColors = ['#ff3d3d', '#00ff88', '#00d4ff', '#ffd700'];

const HotCuePads: React.FC<HotCuePadsProps> = ({
    hotCues,
    onSetCue,
    onClearCue,
}) => {
    return (
        <div className="grid grid-cols-4 gap-1.5">
            {hotCues.map((cue, i) => {
                const isSet = cue !== null;
                const padColor = cueColors[i];
                return (
                    <button
                        key={i}
                        className="relative rounded-md transition-all duration-100 active:scale-90"
                        style={{
                            width: 40,
                            height: 36,
                            background: isSet ? `${padColor}25` : '#1a1a28',
                            border: `1px solid ${isSet ? padColor : '#2a2a40'}`,
                            boxShadow: isSet ? `0 0 10px ${padColor}30, inset 0 0 6px ${padColor}15` : 'none',
                        }}
                        onClick={() => onSetCue(i)}
                        onContextMenu={(e) => {
                            e.preventDefault();
                            onClearCue(i);
                        }}
                    >
                        <span
                            className="absolute top-0.5 left-1 text-[8px] font-bold"
                            style={{ color: isSet ? padColor : '#6b6b88' }}
                        >
                            {i + 1}
                        </span>
                        {isSet && (
                            <span
                                className="absolute bottom-0.5 left-0 right-0 text-center text-[7px] font-mono"
                                style={{ color: `${padColor}aa` }}
                            >
                                {formatTime(cue)}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
};

function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

export default HotCuePads;
