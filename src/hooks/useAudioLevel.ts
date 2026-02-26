// useAudioLevel.ts — Poll AnalyserNode for VU meter rendering

import { useEffect, useRef, useState } from 'react';

export function useAudioLevel(analyser: AnalyserNode | null) {
    const [level, setLevel] = useState(0);
    const dataArray = useRef<Uint8Array | null>(null);
    const rafId = useRef<number>(0);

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
            setLevel(Math.min(1, rms * 3));
            rafId.current = requestAnimationFrame(update);
        };

        rafId.current = requestAnimationFrame(update);
        return () => cancelAnimationFrame(rafId.current);
    }, [analyser]);

    return level;
}
