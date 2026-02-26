// TransportBar.tsx — Play, Cue, Sync buttons with LED indicators

import React from 'react';
import LEDButton from '../ui/LEDButton';

interface TransportBarProps {
    isPlaying: boolean;
    isSynced?: boolean;
    color: string;
    onPlay: () => void;
    onCue: () => void;
    onSync: () => void;
}

const TransportBar: React.FC<TransportBarProps> = ({
    isPlaying,
    isSynced = false,
    color,
    onPlay,
    onCue,
    onSync,
}) => {
    return (
        <div className="flex items-center gap-2">
            <LEDButton
                label="▶"
                active={isPlaying}
                color={color}
                onClick={onPlay}
                size="lg"
            />
            <LEDButton
                label="CUE"
                active={false}
                color="#ffd700"
                onClick={onCue}
                size="md"
            />
            <LEDButton
                label="SYNC"
                active={isSynced}
                color="#00ff88"
                onClick={onSync}
                size="md"
            />
        </div>
    );
};

export default TransportBar;
