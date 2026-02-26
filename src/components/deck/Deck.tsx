// Deck.tsx — Full deck panel wrapper

import React, { useCallback, useRef } from 'react';
import { useDeckStore } from '../../store/deckStore';
import Waveform from './Waveform';
import JogWheel from './JogWheel';
import TransportBar from './TransportBar';
import LoopSection from './LoopSection';
import HotCuePads from './HotCuePads';
import PitchSlider from './PitchSlider';
import DeckInfo from './DeckInfo';
import type { DeckPlayer } from '../../engine/DeckPlayer';

interface DeckProps {
    deck: 'A' | 'B';
    player: DeckPlayer | null;
}

const Deck: React.FC<DeckProps> = ({ deck, player }) => {
    const color = deck === 'A' ? '#00d4ff' : '#ff3d6e';
    const glowClass = deck === 'A' ? 'glow-a' : 'glow-b';
    const deckState = useDeckStore(state => deck === 'A' ? state.deckA : state.deckB);
    const updateDeck = useDeckStore(state => deck === 'A' ? state.updateDeckA : state.updateDeckB);
    const dropRef = useRef<HTMLDivElement>(null);

    const handlePlay = useCallback(() => {
        if (!player) return;
        if (player.isPlaying) player.pause();
        else player.play();
        updateDeck({ isPlaying: player.isPlaying });
    }, [player, updateDeck]);

    const handleCue = useCallback(() => {
        if (!player) return;
        player.cue();
        updateDeck({ isPlaying: player.isPlaying, position: player.getCurrentPosition() });
    }, [player, updateDeck]);

    const handleSync = useCallback(() => {
        // Sync handled by MIDI or by app-level BPM sync
    }, []);

    const handleToggleLoop = useCallback(() => {
        if (!player) return;
        player.toggleLoop();
        updateDeck({
            loopActive: player.loopActive,
            loopStart: player.loopStart,
            loopEnd: player.loopEnd,
            loopBeats: player.loopBeats,
        });
    }, [player, updateDeck]);

    const handleHalveLoop = useCallback(() => {
        if (!player) return;
        player.halveLoop();
        updateDeck({ loopBeats: player.loopBeats, loopEnd: player.loopEnd });
    }, [player, updateDeck]);

    const handleDoubleLoop = useCallback(() => {
        if (!player) return;
        player.doubleLoop();
        updateDeck({ loopBeats: player.loopBeats, loopEnd: player.loopEnd });
    }, [player, updateDeck]);

    const handleSetCue = useCallback((index: number) => {
        if (!player) return;
        player.setHotCue(index);
        updateDeck({ hotCues: [...player.hotCues] });
    }, [player, updateDeck]);

    const handleClearCue = useCallback((index: number) => {
        if (!player) return;
        player.clearHotCue(index);
        updateDeck({ hotCues: [...player.hotCues] });
    }, [player, updateDeck]);

    const handlePitchChange = useCallback((value: number) => {
        if (!player) return;
        player.setRate(value);
        updateDeck({ pitchValue: value, playbackRate: player.playbackRate });
    }, [player, updateDeck]);

    const handleScratch = useCallback((value: number) => {
        if (!player) return;
        player.scratch(value);
    }, [player]);

    const handleBend = useCallback((value: number) => {
        if (!player) return;
        player.bend(value);
    }, [player]);

    const handleTouchStart = useCallback(() => {
        if (!player) return;
        player.scratchEnabled = true;
        updateDeck({ scratchEnabled: true });
    }, [player, updateDeck]);

    const handleTouchEnd = useCallback(() => {
        if (!player) return;
        player.scratchEnabled = false;
        updateDeck({ scratchEnabled: false });
    }, [player, updateDeck]);

    // File drop handler
    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files[0];
        if (file && player) {
            await player.load(file);
            updateDeck({
                trackName: player.trackName,
                duration: player.duration,
                bpm: player.bpm,
                waveformPeaks: player.waveformPeaks,
                hotCues: [...player.hotCues],
                position: 0,
                isPlaying: false,
            });
        }
    }, [player, updateDeck]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    }, []);

    return (
        <div
            ref={dropRef}
            className={`glass-panel ${glowClass} flex flex-col gap-2 p-3 h-full`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            style={{ minWidth: 320 }}
        >
            {/* Deck label */}
            <div className="flex items-center justify-between">
                <span
                    className="text-lg font-bold tracking-wider"
                    style={{ color }}
                >
                    DECK {deck}
                </span>
                {deckState.scratchEnabled && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: `${color}20`, color }}>
                        VINYL
                    </span>
                )}
            </div>

            {/* Track info */}
            <DeckInfo
                trackName={deckState.trackName}
                bpm={deckState.bpm}
                duration={deckState.duration}
                position={deckState.position}
                color={color}
            />

            {/* Waveform */}
            <Waveform
                peaks={deckState.waveformPeaks}
                position={deckState.position}
                duration={deckState.duration}
                color={color}
                hotCues={deckState.hotCues}
                loopStart={deckState.loopStart}
                loopEnd={deckState.loopEnd}
                loopActive={deckState.loopActive}
                bpm={deckState.bpm}
                isPlaying={deckState.isPlaying}
            />

            {/* Jog wheel + Pitch slider row */}
            <div className="flex items-center justify-center gap-4">
                <JogWheel
                    isPlaying={deckState.isPlaying}
                    scratchEnabled={deckState.scratchEnabled}
                    bpm={deckState.bpm}
                    color={color}
                    onScratch={handleScratch}
                    onBend={handleBend}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                />
                <PitchSlider
                    value={deckState.pitchValue}
                    playbackRate={deckState.playbackRate}
                    color={color}
                    onChange={handlePitchChange}
                />
            </div>

            {/* Transport + Loop */}
            <div className="flex items-center justify-between">
                <TransportBar
                    isPlaying={deckState.isPlaying}
                    color={color}
                    onPlay={handlePlay}
                    onCue={handleCue}
                    onSync={handleSync}
                />
                <LoopSection
                    loopActive={deckState.loopActive}
                    loopBeats={deckState.loopBeats}
                    color={color}
                    onToggleLoop={handleToggleLoop}
                    onHalve={handleHalveLoop}
                    onDouble={handleDoubleLoop}
                />
            </div>

            {/* Hot Cue Pads */}
            <div className="flex items-center justify-center">
                <HotCuePads
                    hotCues={deckState.hotCues}
                    color={color}
                    onSetCue={handleSetCue}
                    onClearCue={handleClearCue}
                />
            </div>

            {/* Drop zone overlay when no track loaded */}
            {!deckState.trackName && (
                <div className="flex items-center justify-center py-2">
                    <span className="text-xs text-text-dim italic">
                        Drop audio file here or load from library
                    </span>
                </div>
            )}
        </div>
    );
};

export default Deck;
