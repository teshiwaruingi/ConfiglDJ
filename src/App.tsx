// App.tsx — Root layout, Engine + MIDI init, 3-column layout

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AudioEngine } from './engine/AudioEngine';
import { DeckPlayer } from './engine/DeckPlayer';
import { Mixer } from './engine/Mixer';
import { useMidi } from './hooks/useMidi';
import { useWaveformUpdater } from './hooks/useWaveform';
import TopBar from './components/layout/TopBar';
import BottomBar from './components/layout/BottomBar';
import Deck from './components/deck/Deck';
import MixerPanel from './components/mixer/MixerPanel';
import FXPanel from './components/effects/FXPanel';
import Library from './components/library/Library';

const App: React.FC = () => {
  const [initialized, setInitialized] = useState(false);
  const engineRef = useRef<AudioEngine | null>(null);
  const deckARef = useRef<DeckPlayer | null>(null);
  const deckBRef = useRef<DeckPlayer | null>(null);
  const mixerRef = useRef<Mixer | null>(null);

  const initAudio = useCallback(async () => {
    if (initialized) return;

    const engine = AudioEngine.getInstance();
    await engine.init();
    engineRef.current = engine;

    const deckA = new DeckPlayer(0);
    const deckB = new DeckPlayer(1);
    const mixer = new Mixer();

    deckARef.current = deckA;
    deckBRef.current = deckB;
    mixerRef.current = mixer;

    setInitialized(true);
  }, [initialized]);

  // Auto-init on first user interaction
  useEffect(() => {
    const handleInteraction = () => {
      initAudio();
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
    };
    document.addEventListener('click', handleInteraction);
    document.addEventListener('keydown', handleInteraction);
    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
    };
  }, [initAudio]);

  // MIDI hook
  useMidi(deckARef.current, deckBRef.current, mixerRef.current);

  // Waveform position updater
  useWaveformUpdater(deckARef.current, deckBRef.current);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      engineRef.current?.close();
    };
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen bg-bg-primary overflow-hidden select-none">
      <TopBar />

      {/* Startup overlay */}
      {!initialized && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-bg-primary/90 backdrop-blur-md">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-accent-a to-accent-b flex items-center justify-center shadow-lg shadow-accent-a/20">
              <span className="text-3xl font-black text-white">DJ</span>
            </div>
            <h1 className="text-2xl font-bold text-text-primary mb-2">
              Personal<span className="text-accent-a">DJ</span>
            </h1>
            <p className="text-text-dim text-sm mb-6">
              Hercules DJControl Inpulse 200 MK2
            </p>
            <button
              className="px-8 py-3 rounded-xl text-sm font-bold uppercase tracking-wider
                bg-gradient-to-r from-accent-a to-accent-b text-white
                hover:shadow-lg hover:shadow-accent-a/20 transition-all duration-300
                active:scale-95"
              onClick={initAudio}
            >
              Click to Start
            </button>
            <p className="text-[10px] text-text-dim/40 mt-4">
              Requires Chrome 86+ • Web MIDI + Web Audio API
            </p>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 min-h-0 p-2 gap-2">
        {/* Deck A */}
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          <Deck deck="A" player={deckARef.current} />
          <FXPanel deck="A" player={deckARef.current} color="#00d4ff" />
        </div>

        {/* Mixer */}
        <MixerPanel
          deckA={deckARef.current}
          deckB={deckBRef.current}
          mixer={mixerRef.current}
          engine={engineRef.current}
        />

        {/* Deck B */}
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          <Deck deck="B" player={deckBRef.current} />
          <FXPanel deck="B" player={deckBRef.current} color="#ff3d6e" />
        </div>
      </div>

      {/* Library */}
      <div className="px-2 pb-2">
        <Library deckA={deckARef.current} deckB={deckBRef.current} />
      </div>

      <BottomBar />
    </div>
  );
};

export default App;
