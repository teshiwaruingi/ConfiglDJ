// Waveform.tsx — Scrolling canvas waveform with beat grid, hot cues, loop highlight

import React, { useEffect, useRef } from 'react';

interface WaveformProps {
    peaks: number[];
    position: number;
    duration: number;
    color: string;
    hotCues: (number | null)[];
    loopStart: number | null;
    loopEnd: number | null;
    loopActive: boolean;
    bpm: number;
    isPlaying: boolean;
}

const Waveform: React.FC<WaveformProps> = ({
    peaks,
    position,
    duration,
    color,
    hotCues,
    loopStart,
    loopEnd,
    loopActive,
    bpm,
    isPlaying,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const overviewRef = useRef<HTMLCanvasElement>(null);
    const rafId = useRef<number>(0);

    // Draw overview waveform (static)
    useEffect(() => {
        const canvas = overviewRef.current;
        if (!canvas || peaks.length === 0) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Background
        ctx.fillStyle = '#0a0a0f';
        ctx.fillRect(0, 0, w, h);

        // Draw peaks
        const step = peaks.length / w;
        ctx.fillStyle = `${color}40`;
        for (let i = 0; i < w; i++) {
            const idx = Math.floor(i * step);
            const peak = peaks[idx] || 0;
            const barH = peak * h * 0.9;
            ctx.fillRect(i, (h - barH) / 2, 1, barH);
        }
    }, [peaks, color]);

    // Animate scrolling waveform
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || peaks.length === 0 || duration === 0) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const draw = () => {
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);

            // Background
            ctx.fillStyle = '#0a0a0f';
            ctx.fillRect(0, 0, w, h);

            const progress = position / duration;
            const peakIndex = Math.floor(progress * peaks.length);
            const visiblePeaks = Math.floor(w / 2); // peaks visible in view
            const startPeak = Math.max(0, peakIndex - visiblePeaks);
            const endPeak = Math.min(peaks.length, peakIndex + visiblePeaks);

            // Beat grid lines
            if (bpm > 0) {
                const beatDuration = 60 / bpm;
                const pixelsPerSecond = (w / 2) / ((visiblePeaks / peaks.length) * duration);
                ctx.strokeStyle = '#ffd70015';
                ctx.lineWidth = 1;
                const startTime = (startPeak / peaks.length) * duration;
                const firstBeat = Math.ceil(startTime / beatDuration) * beatDuration;
                for (let t = firstBeat; t < (endPeak / peaks.length) * duration; t += beatDuration) {
                    const x = (t - (startPeak / peaks.length) * duration) * pixelsPerSecond;
                    ctx.beginPath();
                    ctx.moveTo(x, 0);
                    ctx.lineTo(x, h);
                    ctx.stroke();
                }
            }

            // Loop region highlight
            if (loopActive && loopStart !== null && loopEnd !== null) {
                const loopStartPeak = Math.floor((loopStart / duration) * peaks.length);
                const loopEndPeak = Math.floor((loopEnd / duration) * peaks.length);
                const startX = ((loopStartPeak - startPeak) / (endPeak - startPeak)) * w;
                const endX = ((loopEndPeak - startPeak) / (endPeak - startPeak)) * w;
                ctx.fillStyle = '#ffd70015';
                ctx.fillRect(startX, 0, endX - startX, h);
                ctx.strokeStyle = '#ffd70060';
                ctx.lineWidth = 2;
                ctx.strokeRect(startX, 0, endX - startX, h);
            }

            // Draw waveform peaks
            for (let i = startPeak; i < endPeak; i++) {
                const x = ((i - startPeak) / (endPeak - startPeak)) * w;
                const peak = peaks[i] || 0;
                const barH = peak * h * 0.85;
                const isPast = i < peakIndex;

                ctx.fillStyle = isPast ? `${color}30` : `${color}90`;
                ctx.fillRect(x, (h - barH) / 2, Math.max(1, w / (endPeak - startPeak)), barH);
            }

            // Hot cue markers
            const cueColors = ['#ff3d3d', '#00ff88', '#00d4ff', '#ffd700'];
            hotCues.forEach((cue, idx) => {
                if (cue === null || duration === 0) return;
                const cuePeak = Math.floor((cue / duration) * peaks.length);
                if (cuePeak >= startPeak && cuePeak <= endPeak) {
                    const x = ((cuePeak - startPeak) / (endPeak - startPeak)) * w;
                    ctx.fillStyle = cueColors[idx];
                    ctx.beginPath();
                    ctx.moveTo(x, 0);
                    ctx.lineTo(x + 6, 0);
                    ctx.lineTo(x, 10);
                    ctx.closePath();
                    ctx.fill();
                    ctx.strokeStyle = cueColors[idx];
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(x, 0);
                    ctx.lineTo(x, h);
                    ctx.stroke();
                }
            });

            // Playhead (center line)
            const centerX = w / 2;
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(centerX, 0);
            ctx.lineTo(centerX, h);
            ctx.stroke();
            ctx.shadowBlur = 0;

            if (isPlaying) {
                rafId.current = requestAnimationFrame(draw);
            }
        };

        draw();
        return () => cancelAnimationFrame(rafId.current);
    }, [peaks, position, duration, color, hotCues, loopStart, loopEnd, loopActive, bpm, isPlaying]);

    // Draw position indicator on overview
    useEffect(() => {
        const canvas = overviewRef.current;
        if (!canvas || duration === 0) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Redraw overview with position marker
        const w = canvas.width;
        const h = canvas.height;

        // Redraw peaks
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#0a0a0f';
        ctx.fillRect(0, 0, w, h);

        const step = peaks.length / w;
        for (let i = 0; i < w; i++) {
            const idx = Math.floor(i * step);
            const peak = peaks[idx] || 0;
            const barH = peak * h * 0.9;
            const posX = (position / duration) * w;
            ctx.fillStyle = i < posX ? `${color}30` : `${color}40`;
            ctx.fillRect(i, (h - barH) / 2, 1, barH);
        }

        // Position marker
        const posX = (position / duration) * w;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(posX, 0);
        ctx.lineTo(posX, h);
        ctx.stroke();
    }, [peaks, position, duration, color]);

    return (
        <div className="flex flex-col gap-1 w-full">
            {/* Overview */}
            <canvas
                ref={overviewRef}
                width={400}
                height={24}
                className="w-full rounded-sm"
                style={{ height: 24, imageRendering: 'pixelated' }}
            />
            {/* Main scrolling waveform */}
            <canvas
                ref={canvasRef}
                width={400}
                height={80}
                className="w-full rounded"
                style={{ height: 80, imageRendering: 'pixelated' }}
            />
        </div>
    );
};

export default Waveform;
