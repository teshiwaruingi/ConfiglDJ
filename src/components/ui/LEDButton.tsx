// LEDButton.tsx — Button with LED indicator

import React from 'react';

interface LEDButtonProps {
    label: string;
    active?: boolean;
    color?: string;
    onClick: () => void;
    size?: 'sm' | 'md' | 'lg';
}

const LEDButton: React.FC<LEDButtonProps> = ({
    label,
    active = false,
    color = '#00ff88',
    onClick,
    size = 'md',
}) => {
    const sizeClasses = {
        sm: 'px-2 py-1 text-[10px]',
        md: 'px-3 py-1.5 text-xs',
        lg: 'px-4 py-2 text-sm',
    };

    return (
        <button
            className={`
        relative rounded-md font-semibold uppercase tracking-wider
        transition-all duration-150 active:scale-95
        ${sizeClasses[size]}
      `}
            style={{
                background: active ? `${color}20` : '#1a1a28',
                border: `1px solid ${active ? color : '#2a2a40'}`,
                color: active ? color : '#6b6b88',
                boxShadow: active ? `0 0 12px ${color}30, inset 0 0 8px ${color}10` : 'none',
            }}
            onClick={onClick}
        >
            {/* LED dot */}
            <span
                className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
                style={{
                    background: active ? color : '#1a1a28',
                    boxShadow: active ? `0 0 6px ${color}` : 'none',
                }}
            />
            {label}
        </button>
    );
};

export default LEDButton;
