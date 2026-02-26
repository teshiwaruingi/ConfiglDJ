// Knob.tsx — Reusable SVG rotary knob with click+drag

import React, { useCallback, useRef, useState } from 'react';

interface KnobProps {
    value: number;        // 0-127
    onChange: (value: number) => void;
    size?: number;
    label?: string;
    color?: string;
    min?: number;
    max?: number;
}

const Knob: React.FC<KnobProps> = ({
    value,
    onChange,
    size = 48,
    label,
    color = '#00d4ff',
    min = 0,
    max = 127,
}) => {
    const [isDragging, setIsDragging] = useState(false);
    const [showTooltip, setShowTooltip] = useState(false);
    const dragStartY = useRef(0);
    const dragStartValue = useRef(0);

    const normalized = (value - min) / (max - min);
    const angle = -135 + normalized * 270; // -135° to +135°
    const radius = size / 2 - 4;
    const center = size / 2;

    // Arc path for the indicator
    const startAngle = -135;
    const endAngle = angle;
    const arcPath = describeArc(center, center, radius - 2, startAngle, endAngle);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
        dragStartY.current = e.clientY;
        dragStartValue.current = value;

        const handleMouseMove = (e: MouseEvent) => {
            const delta = (dragStartY.current - e.clientY) * 0.5;
            const newValue = Math.round(Math.max(min, Math.min(max, dragStartValue.current + delta)));
            onChange(newValue);
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    }, [value, onChange, min, max]);

    const isCenter = Math.abs(value - 64) < 3;

    return (
        <div className="flex flex-col items-center gap-1" style={{ userSelect: 'none' }}>
            <div
                className="relative cursor-ns-resize"
                onMouseDown={handleMouseDown}
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
            >
                <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                    {/* Background track */}
                    <path
                        d={describeArc(center, center, radius - 2, -135, 135)}
                        fill="none"
                        stroke="#1e1e2e"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                    {/* Value arc */}
                    {normalized > 0.01 && (
                        <path
                            d={arcPath}
                            fill="none"
                            stroke={isCenter ? '#6b6b88' : color}
                            strokeWidth="3"
                            strokeLinecap="round"
                            style={{
                                filter: !isCenter ? `drop-shadow(0 0 4px ${color}40)` : 'none',
                            }}
                        />
                    )}
                    {/* Knob body */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius - 8}
                        fill="#1a1a28"
                        stroke="#2a2a40"
                        strokeWidth="1.5"
                    />
                    {/* Indicator line */}
                    <line
                        x1={center}
                        y1={center - radius + 14}
                        x2={center}
                        y2={center - radius + 20}
                        stroke={color}
                        strokeWidth="2"
                        strokeLinecap="round"
                        transform={`rotate(${angle}, ${center}, ${center})`}
                    />
                </svg>

                {/* Tooltip */}
                {(showTooltip || isDragging) && (
                    <div
                        className="absolute -top-7 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[10px] font-mono whitespace-nowrap"
                        style={{
                            background: '#2a2a40',
                            color: '#f0f0f8',
                            border: `1px solid ${color}40`,
                        }}
                    >
                        {value}
                    </div>
                )}
            </div>
            {label && (
                <span className="text-[10px] text-text-dim uppercase tracking-wider">{label}</span>
            )}
        </div>
    );
};

// Helper to describe SVG arc path
function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
        x: cx + r * Math.cos(rad),
        y: cy + r * Math.sin(rad),
    };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

export default Knob;
