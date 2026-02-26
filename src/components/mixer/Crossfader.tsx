// Crossfader.tsx — Horizontal crossfader

import React from 'react';
import Fader from '../ui/Fader';

interface CrossfaderProps {
    value: number;
    onChange: (value: number) => void;
}

const Crossfader: React.FC<CrossfaderProps> = ({ value, onChange }) => {
    return (
        <div className="flex flex-col items-center gap-1 w-full px-2">
            <div className="flex items-center justify-between w-full px-4">
                <span className="text-[9px] text-accent-a font-bold">A</span>
                <span className="text-[9px] text-text-dim uppercase tracking-wider">Crossfader</span>
                <span className="text-[9px] text-accent-b font-bold">B</span>
            </div>
            <Fader
                value={value}
                onChange={onChange}
                orientation="horizontal"
                length={200}
                width={24}
                color="#6b6b88"
            />
        </div>
    );
};

export default Crossfader;
