// DeckInfo.tsx — Track name, BPM, key, current time

import React from 'react';

interface DeckInfoProps {
    trackName: string;
    bpm: number;
    duration: number;
    position: number;
    color: string;
}

const DeckInfo: React.FC<DeckInfoProps> = ({
    trackName,
    bpm,
    duration,
    position,
    color,
}) => {
    const remaining = Math.max(0, duration - position);

    return (
        <div className="flex items-center justify-between px-2 py-1">
            <div className="flex-1 min-w-0">
                <div
                    className="text-sm font-semibold truncate"
                    style={{ color: trackName ? '#f0f0f8' : '#6b6b88' }}
                >
                    {trackName || 'No Track Loaded'}
                </div>
            </div>
            <div className="flex items-center gap-3 ml-3">
                <div className="text-right">
                    <span className="text-xs text-text-dim">BPM</span>
                    <span
                        className="ml-1 text-sm font-mono font-bold"
                        style={{ color: bpm > 0 ? color : '#6b6b88' }}
                    >
                        {bpm > 0 ? bpm.toFixed(1) : '---'}
                    </span>
                </div>
                <div className="font-mono text-lg font-bold" style={{ color }}>
                    {formatTime(position)}
                </div>
                <div className="font-mono text-xs text-text-dim">
                    -{formatTime(remaining)}
                </div>
            </div>
        </div>
    );
};

function formatTime(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 100);
    return `${m}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
}

export default DeckInfo;
