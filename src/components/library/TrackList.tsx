// TrackList.tsx — Scrollable track list

import React from 'react';
import TrackRow from './TrackRow';
import type { TrackInfo } from '../../store/libraryStore';

interface TrackListProps {
    tracks: TrackInfo[];
    selectedIndex: number;
    onSelect: (index: number) => void;
    onLoadA: (track: TrackInfo) => void;
    onLoadB: (track: TrackInfo) => void;
}

const TrackList: React.FC<TrackListProps> = ({
    tracks, selectedIndex, onSelect, onLoadA, onLoadB,
}) => {
    if (tracks.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-text-dim text-sm">
                <div className="text-center">
                    <div className="text-2xl mb-2">🎵</div>
                    <div>Drop audio files here or click "Add Files" to load tracks</div>
                    <div className="text-xs mt-1 text-text-dim/60">Supports MP3, WAV, FLAC, OGG, M4A, AIFF</div>
                </div>
            </div>
        );
    }

    return (
        <div className="overflow-y-auto flex-1">
            {tracks.map((track, i) => (
                <TrackRow
                    key={track.id}
                    track={track}
                    index={i}
                    isSelected={i === selectedIndex}
                    onSelect={() => onSelect(i)}
                    onLoadA={() => onLoadA(track)}
                    onLoadB={() => onLoadB(track)}
                />
            ))}
        </div>
    );
};

export default TrackList;
