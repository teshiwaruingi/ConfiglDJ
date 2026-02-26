// VUMeter.tsx — Animated level meter with peak hold

import React, { useEffect, useRef, useState } from 'react';

interface VUMeterProps {
    analyser: AnalyserNode | null;
    height?: number;
    width?: number;
    orientation?: 'vertical' | 'horizontal';
}

const VUMeter: React.FC<VUMeterProps> = ({
    analyser,
    height = 120,
    width = 12,
    orientation = 'vertical',
}) => {
    const [level, setLevel] = useState(0);
    const [peakLevel, setPeakLevel] = useState(0);
    const peakDecay = useRef(0);
    const peakHoldTimer = useRef(0);
    const rafId = useRef<number>(0);
    const dataArray = useRef<Uint8Array | null>(null);

    useEffect(() => {
        if (!analyser) return;
        dataArray.current = new Uint8Array(analyser.frequencyBinCount);

        const update = () => {
            if (!analyser || !dataArray.current) return;
            analyser.getByteTimeDomainData(dataArray.current);

            let sum = 0;
            for (let i = 0; i < dataArray.current.length; i++) {
                const v = (dataArray.current[i] - 128) / 128;
                sum += v * v;
            }
            const rms = Math.sqrt(sum / dataArray.current.length);
            const db = Math.max(0, Math.min(1, rms * 3)); // Scale to 0-1

            setLevel(db);

            // Peak hold
            if (db > peakDecay.current) {
                peakDecay.current = db;
                peakHoldTimer.current = 60; // ~2s at 30fps
            } else if (peakHoldTimer.current > 0) {
                peakHoldTimer.current--;
            } else {
                peakDecay.current *= 0.95;
            }
            setPeakLevel(peakDecay.current);

            rafId.current = requestAnimationFrame(update);
        };

        rafId.current = requestAnimationFrame(update);
        return () => cancelAnimationFrame(rafId.current);
    }, [analyser]);

    const segments = 16;
    const isVertical = orientation === 'vertical';

    return (
        <div
            className="flex gap-[1px] rounded overflow-hidden"
            style={{
                flexDirection: isVertical ? 'column-reverse' : 'row',
                width: isVertical ? width : height,
                height: isVertical ? height : width,
            }}
        >
            {Array.from({ length: segments }, (_, i) => {
                const segNorm = (i + 1) / segments;
                const isActive = level >= segNorm;
                const isPeak = Math.abs(peakLevel - segNorm) < 1 / segments && peakLevel > 0.05;

                let segColor = '#1a1a28';
                if (isActive || isPeak) {
                    if (segNorm > 0.85) segColor = '#ff3d3d';
                    else if (segNorm > 0.6) segColor = '#ffd700';
                    else segColor = '#00ff88';
                }

                return (
                    <div
                        key={i}
                        className="rounded-[1px] transition-colors duration-75"
                        style={{
                            flex: 1,
                            background: segColor,
                            opacity: isActive ? 1 : isPeak ? 0.9 : 0.15,
                            boxShadow: isActive && segNorm > 0.85 ? '0 0 4px #ff3d3d60' : 'none',
                        }}
                    />
                );
            })}
        </div>
    );
};

export default VUMeter;
