// FXPad.tsx — Individual effect pad button

import React from 'react';

interface FXPadProps {
    name: string;
    active: boolean;
    color: string;
    onClick: () => void;
}

const FXPad: React.FC<FXPadProps> = ({ name, active, color, onClick }) => {
    return (
        <button
            className="rounded-md text-[10px] font-bold uppercase tracking-wider transition-all duration-150 active:scale-90"
            style={{
                padding: '6px 10px',
                background: active ? `${color}20` : '#1a1a28',
                border: `1px solid ${active ? color : '#2a2a40'}`,
                color: active ? color : '#6b6b88',
                boxShadow: active ? `0 0 12px ${color}25` : 'none',
            }}
            onClick={onClick}
        >
            {name}
        </button>
    );
};

export default FXPad;
