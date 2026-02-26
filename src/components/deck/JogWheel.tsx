// JogWheel.tsx — Animated SVG jog wheel with scratch zone

import React, { useCallback, useRef } from 'react';

interface JogWheelProps {
    isPlaying: boolean;
    scratchEnabled: boolean;
    bpm: number;
    color: string;
    onScratch: (value: number) => void;
    onBend: (value: number) => void;
    onTouchStart: () => void;
    onTouchEnd: () => void;
}

const JogWheel: React.FC<JogWheelProps> = ({
    isPlaying,
    scratchEnabled,
    bpm,
    color,
    onScratch,
    onBend,
    onTouchStart,
    onTouchEnd,
}) => {
    const lastAngle = useRef<number | null>(null);
    const isDragging = useRef(false);
    const centerRef = useRef({ x: 0, y: 0 });

    const size = 180;
    const center = size / 2;
    const outerRadius = 85;
    const innerRadius = 60;
    const rotationSpeed = bpm > 0 ? 60 / bpm : 0.5; // seconds per beat

    const getAngle = (clientX: number, clientY: number): number => {
        const dx = clientX - centerRef.current.x;
        const dy = clientY - centerRef.current.y;
        return Math.atan2(dy, dx);
    };

    const handleMouseDown = useCallback((e: React.MouseEvent<SVGElement>) => {
        e.preventDefault();
        const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
        centerRef.current = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
        };

        const dx = e.clientX - centerRef.current.x;
        const dy = e.clientY - centerRef.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const isInner = dist < innerRadius;

        isDragging.current = true;
        lastAngle.current = getAngle(e.clientX, e.clientY);

        if (isInner) {
            onTouchStart();
        }

        const handleMove = (e: MouseEvent) => {
            if (!isDragging.current) return;
            const angle = getAngle(e.clientX, e.clientY);
            if (lastAngle.current !== null) {
                let delta = angle - lastAngle.current;
                if (delta > Math.PI) delta -= 2 * Math.PI;
                if (delta < -Math.PI) delta += 2 * Math.PI;

                // CW = positive = 0x01, CCW = negative = 0x7F
                const midiValue = delta > 0 ? 0x01 : 0x7F;

                if (isInner && scratchEnabled) {
                    onScratch(midiValue);
                } else {
                    onBend(midiValue);
                }
            }
            lastAngle.current = angle;
        };

        const handleUp = () => {
            isDragging.current = false;
            lastAngle.current = null;
            if (isInner) {
                onTouchEnd();
            }
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleUp);
        };

        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleUp);
    }, [scratchEnabled, onScratch, onBend, onTouchStart, onTouchEnd]);

    return (
        <div className="relative flex items-center justify-center">
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="cursor-pointer select-none"
                onMouseDown={handleMouseDown}
            >
                {/* Outer glow ring */}
                <circle
                    cx={center}
                    cy={center}
                    r={outerRadius}
                    fill="none"
                    stroke={isPlaying || scratchEnabled ? `${color}30` : '#1a1a2820'}
                    strokeWidth="2"
                    style={{
                        filter: isPlaying ? `drop-shadow(0 0 8px ${color}40)` : 'none',
                        transition: 'all 0.3s ease',
                    }}
                />

                {/* Outer ring (bend zone) */}
                <circle
                    cx={center}
                    cy={center}
                    r={outerRadius}
                    fill="none"
                    stroke="#2a2a40"
                    strokeWidth="20"
                    opacity={0.5}
                />

                {/* Outer ring ticks */}
                {Array.from({ length: 24 }, (_, i) => {
                    const angle = (i * 15 * Math.PI) / 180;
                    const x1 = center + (outerRadius - 12) * Math.cos(angle);
                    const y1 = center + (outerRadius - 12) * Math.sin(angle);
                    const x2 = center + (outerRadius - 4) * Math.cos(angle);
                    const y2 = center + (outerRadius - 4) * Math.sin(angle);
                    return (
                        <line
                            key={i}
                            x1={x1} y1={y1} x2={x2} y2={y2}
                            stroke="#404060"
                            strokeWidth="1"
                        />
                    );
                })}

                {/* Inner disc (scratch zone) */}
                <g style={{
                    animation: isPlaying ? `spin ${rotationSpeed * 4}s linear infinite` : 'none',
                    transformOrigin: `${center}px ${center}px`,
                }}>
                    <circle
                        cx={center}
                        cy={center}
                        r={innerRadius}
                        fill="#12121a"
                        stroke="#2a2a40"
                        strokeWidth="1"
                    />

                    {/* Vinyl grooves */}
                    {[0.85, 0.7, 0.55, 0.4].map((scale, i) => (
                        <circle
                            key={i}
                            cx={center}
                            cy={center}
                            r={innerRadius * scale}
                            fill="none"
                            stroke="#1e1e2e"
                            strokeWidth="0.5"
                        />
                    ))}

                    {/* Center label dot */}
                    <circle cx={center} cy={center} r={12} fill="#1a1a28" stroke="#2a2a40" strokeWidth="1" />
                    <circle cx={center} cy={center} r={3} fill={color} opacity={0.8} />

                    {/* Position indicator */}
                    <line
                        x1={center}
                        y1={center - innerRadius + 10}
                        x2={center}
                        y2={center - innerRadius + 25}
                        stroke={color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        opacity={0.8}
                    />
                </g>

                {/* Scratch mode indicator */}
                {scratchEnabled && (
                    <circle
                        cx={center}
                        cy={center}
                        r={outerRadius + 4}
                        fill="none"
                        stroke={color}
                        strokeWidth="1"
                        opacity={0.6}
                        className="animate-pulse-glow"
                    />
                )}
            </svg>

            {/* CSS animation for rotation */}
            <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export default JogWheel;
