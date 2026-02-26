// TrackRow.tsx — Single track row in the library

import React from 'react';
import type { TrackInfo } from '../../store/libraryStore';

interface TrackRowProps {
    track: TrackInfo;
    index: number;
    isSelected: boolean;
    onSelect: () => void;
    onLoadA: () => void;
    onLoadB: () => void;
}

const TrackRow: React.FC<TrackRowProps> = ({
    track, index, isSelected, onSelect, onLoadA, onLoadB,
}) => {
    return (
        <div
            className="flex items-center gap-2 px-3 py-1.5 cursor-pointer transition-colors duration-100"
            style={{
                background: isSelected ? '#1a1a2880' : 'transparent',
                borderLeft: isSelected ? '2px solid #00d4ff' : '2px solid transparent',
            }}
            onClick={onSelect}
        >
            <span className="w-6 text-xs text-text-dim text-right font-mono">{index + 1}</span>
            <span className="flex-1 text-sm truncate text-text-primary">{track.name}</span>
            <span className="w-24 text-xs text-text-dim truncate">{track.artist || '—'}</span>
            <span className="w-12 text-xs text-text-dim text-right font-mono">
                {track.bpm > 0 ? track.bpm.toFixed(0) : '—'}
            </span>
            <span className="w-10 text-xs text-text-dim text-center">{track.key || '—'}</span>
            <span className="w-12 text-xs text-text-dim text-right font-mono">
                {formatDuration(track.duration)}
            </span>
            <button
                className="px-2 py-0.5 text-[10px] rounded border border-accent-a/30 text-accent-a hover:bg-accent-a/10 transition-colors"
                onClick={(e) => { e.stopPropagation(); onLoadA(); }}
            >
                A
            </button>
            <button
                className="px-2 py-0.5 text-[10px] rounded border border-accent-b/30 text-accent-b hover:bg-accent-b/10 transition-colors"
                onClick={(e) => { e.stopPropagation(); onLoadB(); }}
            >
                B
            </button>
        </div>
    );
};

function formatDuration(sec: number): string {
    if (sec <= 0) return '—';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
}

export default TrackRow;
