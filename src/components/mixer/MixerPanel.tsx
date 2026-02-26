// MixerPanel.tsx — Center mixer column

import React, { useCallback } from 'react';
import { useMixerStore } from '../../store/mixerStore';
import ChannelStrip from './ChannelStrip';
import Crossfader from './Crossfader';
import VUMeter from '../ui/VUMeter';
import type { DeckPlayer } from '../../engine/DeckPlayer';
import type { Mixer } from '../../engine/Mixer';
import type { AudioEngine } from '../../engine/AudioEngine';

interface MixerPanelProps {
    deckA: DeckPlayer | null;
    deckB: DeckPlayer | null;
    mixer: Mixer | null;
    engine: AudioEngine | null;
}

const MixerPanel: React.FC<MixerPanelProps> = ({ deckA, deckB, mixer, engine }) => {
    const { crossfader, channelA, channelB, setCrossfader, setChannelA, setChannelB } = useMixerStore();

    const handleCrossfader = useCallback((value: number) => {
        mixer?.setCrossfader(value);
        setCrossfader(value);
    }, [mixer, setCrossfader]);

    // Channel A handlers
    const handleVolumeA = useCallback((v: number) => {
        deckA?.setVolume(v);
        setChannelA({ volume: v });
    }, [deckA, setChannelA]);

    const handleHighA = useCallback((v: number) => {
        deckA?.eq.setHigh(v);
        setChannelA({ high: v });
    }, [deckA, setChannelA]);

    const handleMidA = useCallback((v: number) => {
        deckA?.eq.setMid(v);
        setChannelA({ mid: v });
    }, [deckA, setChannelA]);

    const handleLowA = useCallback((v: number) => {
        deckA?.eq.setLow(v);
        setChannelA({ low: v });
    }, [deckA, setChannelA]);

    const handleFilterA = useCallback((v: number) => {
        deckA?.eq.setFilter(v);
        setChannelA({ filter: v });
    }, [deckA, setChannelA]);

    const handleGainA = useCallback((v: number) => {
        deckA?.setGain(v);
        setChannelA({ gain: v });
    }, [deckA, setChannelA]);

    // Channel B handlers
    const handleVolumeB = useCallback((v: number) => {
        deckB?.setVolume(v);
        setChannelB({ volume: v });
    }, [deckB, setChannelB]);

    const handleHighB = useCallback((v: number) => {
        deckB?.eq.setHigh(v);
        setChannelB({ high: v });
    }, [deckB, setChannelB]);

    const handleMidB = useCallback((v: number) => {
        deckB?.eq.setMid(v);
        setChannelB({ mid: v });
    }, [deckB, setChannelB]);

    const handleLowB = useCallback((v: number) => {
        deckB?.eq.setLow(v);
        setChannelB({ low: v });
    }, [deckB, setChannelB]);

    const handleFilterB = useCallback((v: number) => {
        deckB?.eq.setFilter(v);
        setChannelB({ filter: v });
    }, [deckB, setChannelB]);

    const handleGainB = useCallback((v: number) => {
        deckB?.setGain(v);
        setChannelB({ gain: v });
    }, [deckB, setChannelB]);

    return (
        <div className="glass-panel flex flex-col items-center gap-3 p-3 h-full" style={{ minWidth: 200 }}>
            <span className="text-xs text-text-dim font-bold uppercase tracking-widest">Mixer</span>

            {/* Channel strips */}
            <div className="flex items-start gap-4 flex-1">
                <ChannelStrip
                    label="CH A"
                    color="#00d4ff"
                    volume={channelA.volume}
                    high={channelA.high}
                    mid={channelA.mid}
                    low={channelA.low}
                    filter={channelA.filter}
                    gain={channelA.gain}
                    analyser={deckA?.analyser ?? null}
                    onVolumeChange={handleVolumeA}
                    onHighChange={handleHighA}
                    onMidChange={handleMidA}
                    onLowChange={handleLowA}
                    onFilterChange={handleFilterA}
                    onGainChange={handleGainA}
                />

                {/* Master VU */}
                <div className="flex flex-col items-center gap-1 mt-6">
                    <span className="text-[9px] text-text-dim uppercase">Master</span>
                    <VUMeter
                        analyser={engine?.masterAnalyser ?? null}
                        height={140}
                        width={10}
                    />
                </div>

                <ChannelStrip
                    label="CH B"
                    color="#ff3d6e"
                    volume={channelB.volume}
                    high={channelB.high}
                    mid={channelB.mid}
                    low={channelB.low}
                    filter={channelB.filter}
                    gain={channelB.gain}
                    analyser={deckB?.analyser ?? null}
                    onVolumeChange={handleVolumeB}
                    onHighChange={handleHighB}
                    onMidChange={handleMidB}
                    onLowChange={handleLowB}
                    onFilterChange={handleFilterB}
                    onGainChange={handleGainB}
                />
            </div>

            {/* Crossfader */}
            <Crossfader value={crossfader} onChange={handleCrossfader} />
        </div>
    );
};

export default MixerPanel;
