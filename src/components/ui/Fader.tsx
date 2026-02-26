// Fader.tsx — Reusable vertical/horizontal fader

import React, { useCallback, useRef } from 'react';

interface FaderProps {
    value: number;         // 0-127
    onChange: (value: number) => void;
    orientation?: 'vertical' | 'horizontal';
    length?: number;
    width?: number;
    color?: string;
    label?: string;
}

const Fader: React.FC<FaderProps> = ({
    value,
    onChange,
    orientation = 'vertical',
    length = 120,
    width = 32,
    color = '#00d4ff',
    label,
}) => {
    const trackRef = useRef<HTMLDivElement>(null);
    const normalized = value / 127;

    const handleInteraction = useCallback((clientX: number, clientY: number) => {
        if (!trackRef.current) return;
        const rect = trackRef.current.getBoundingClientRect();

        let newNorm: number;
        if (orientation === 'vertical') {
            newNorm = 1 - (clientY - rect.top) / rect.height;
        } else {
            newNorm = (clientX - rect.left) / rect.width;
        }

        newNorm = Math.max(0, Math.min(1, newNorm));
        onChange(Math.round(newNorm * 127));
    }, [onChange, orientation]);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        handleInteraction(e.clientX, e.clientY);

        const handleMove = (e: MouseEvent) => {
            handleInteraction(e.clientX, e.clientY);
        };
        const handleUp = () => {
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleUp);
        };
        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleUp);
    }, [handleInteraction]);

    const isVertical = orientation === 'vertical';

    return (
        <div className="flex flex-col items-center gap-1">
            <div
                ref={trackRef}
                className="relative rounded-full cursor-pointer"
                style={{
                    width: isVertical ? width : length,
                    height: isVertical ? length : width,
                    background: '#1e1e2e',
                    border: '1px solid #2a2a40',
                }}
                onMouseDown={handleMouseDown}
            >
                {/* Fill */}
                <div
                    className="absolute rounded-full transition-all duration-75"
                    style={isVertical ? {
                        bottom: 0,
                        left: '15%',
                        right: '15%',
                        height: `${normalized * 100}%`,
                        background: `linear-gradient(to top, ${color}20, ${color}60)`,
                    } : {
                        left: 0,
                        top: '15%',
                        bottom: '15%',
                        width: `${normalized * 100}%`,
                        background: `linear-gradient(to right, ${color}20, ${color}60)`,
                    }}
                />

                {/* Thumb */}
                <div
                    className="absolute rounded-sm transition-all duration-75"
                    style={isVertical ? {
                        bottom: `calc(${normalized * 100}% - 8px)`,
                        left: '10%',
                        right: '10%',
                        height: 16,
                        background: '#404060',
                        border: `1px solid ${color}80`,
                        boxShadow: `0 0 8px ${color}30`,
                    } : {
                        left: `calc(${normalized * 100}% - 8px)`,
                        top: '10%',
                        bottom: '10%',
                        width: 16,
                        background: '#404060',
                        border: `1px solid ${color}80`,
                        boxShadow: `0 0 8px ${color}30`,
                    }}
                />
            </div>
            {label && (
                <span className="text-[10px] text-text-dim uppercase tracking-wider">{label}</span>
            )}
        </div>
    );
};

export default Fader;
