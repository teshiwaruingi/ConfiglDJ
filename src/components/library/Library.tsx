// Library.tsx — Track browser panel (collapsible bottom)

import React, { useCallback, useRef } from 'react';
import { useLibraryStore, type TrackInfo } from '../../store/libraryStore';
import TrackList from './TrackList';
import type { DeckPlayer } from '../../engine/DeckPlayer';
import { useDeckStore } from '../../store/deckStore';

interface LibraryProps {
    deckA: DeckPlayer | null;
    deckB: DeckPlayer | null;
}

const Library: React.FC<LibraryProps> = ({ deckA, deckB }) => {
    const {
        tracks, selectedIndex, searchFilter, isOpen,
        addTracks, setSelectedIndex, setSearchFilter, toggleOpen, sortColumn, sortDirection, setSortColumn,
    } = useLibraryStore();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const updateDeckA = useDeckStore(s => s.updateDeckA);
    const updateDeckB = useDeckStore(s => s.updateDeckB);

    // Sort tracks
    const sortedTracks = [...tracks].sort((a, b) => {
        let cmp = 0;
        switch (sortColumn) {
            case 'name': cmp = a.name.localeCompare(b.name); break;
            case 'artist': cmp = (a.artist || '').localeCompare(b.artist || ''); break;
            case 'bpm': cmp = a.bpm - b.bpm; break;
            case 'duration': cmp = a.duration - b.duration; break;
            default: cmp = 0;
        }
        return sortDirection === 'asc' ? cmp : -cmp;
    });

    // Filter
    const filteredTracks = searchFilter
        ? sortedTracks.filter(t =>
            t.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
            t.artist.toLowerCase().includes(searchFilter.toLowerCase())
        )
        : sortedTracks;

    const handleAddFiles = useCallback(() => {
        fileInputRef.current?.click();
    }, []);

    const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const newTracks: TrackInfo[] = [];
        for (const file of Array.from(files)) {
            const track: TrackInfo = {
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                file,
                name: file.name.replace(/\.[^/.]+$/, ''),
                artist: '',
                album: '',
                bpm: 0,
                key: '',
                duration: 0,
            };
            newTracks.push(track);
        }
        addTracks(newTracks);
        e.target.value = '';
    }, [addTracks]);

    const handleLoadDeck = useCallback(async (track: TrackInfo, deck: 'A' | 'B') => {
        const player = deck === 'A' ? deckA : deckB;
        const updateDeck = deck === 'A' ? updateDeckA : updateDeckB;
        if (!player) return;

        await player.load(track.file);
        updateDeck({
            trackName: player.trackName,
            duration: player.duration,
            bpm: player.bpm,
            waveformPeaks: player.waveformPeaks,
            hotCues: [...player.hotCues],
            position: 0,
            isPlaying: false,
        });
    }, [deckA, deckB, updateDeckA, updateDeckB]);

    // File drop on library area
    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        const newTracks: TrackInfo[] = [];
        for (const file of Array.from(files)) {
            if (!file.type.startsWith('audio/') && !/\.(mp3|wav|flac|ogg|m4a|aiff)$/i.test(file.name)) {
                continue;
            }
            newTracks.push({
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                file,
                name: file.name.replace(/\.[^/.]+$/, ''),
                artist: '',
                album: '',
                bpm: 0,
                key: '',
                duration: 0,
            });
        }
        if (newTracks.length > 0) addTracks(newTracks);
    }, [addTracks]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    }, []);

    const sortCols = [
        { key: 'name' as const, label: 'Title', flex: 'flex-1' },
        { key: 'artist' as const, label: 'Artist', width: 'w-24' },
        { key: 'bpm' as const, label: 'BPM', width: 'w-12' },
        { key: 'duration' as const, label: 'Time', width: 'w-12' },
    ];

    return (
        <div
            className="glass-panel flex flex-col overflow-hidden transition-all duration-300"
            style={{ height: isOpen ? 200 : 36 }}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/5 shrink-0">
                <button
                    className="text-xs text-text-dim hover:text-text-primary transition-colors flex items-center gap-1.5"
                    onClick={toggleOpen}
                >
                    <span style={{ transform: isOpen ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.2s', display: 'inline-block' }}>
                        ▶
                    </span>
                    <span className="font-bold uppercase tracking-wider">Library</span>
                    <span className="text-text-dim/60 ml-1">({tracks.length})</span>
                </button>

                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchFilter}
                        onChange={(e) => setSearchFilter(e.target.value)}
                        className="px-2 py-0.5 text-xs bg-bg-primary border border-white/10 rounded text-text-primary placeholder-text-dim/40 focus:outline-none focus:border-accent-a/40 w-36"
                    />
                    <button
                        className="px-2 py-0.5 text-[10px] rounded border border-accent-a/30 text-accent-a hover:bg-accent-a/10 transition-colors font-bold"
                        onClick={handleAddFiles}
                    >
                        + Add Files
                    </button>
                </div>
            </div>

            {/* Column headers */}
            {isOpen && (
                <div className="flex items-center gap-2 px-3 py-1 text-[10px] text-text-dim uppercase tracking-wider border-b border-white/5 shrink-0">
                    <span className="w-6">#</span>
                    {sortCols.map(col => (
                        <span
                            key={col.key}
                            className={`${col.flex || col.width} cursor-pointer hover:text-text-primary transition-colors`}
                            onClick={() => setSortColumn(col.key)}
                        >
                            {col.label}
                            {sortColumn === col.key && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
                        </span>
                    ))}
                    <span className="w-10 text-center">Key</span>
                    <span className="w-16 text-center">Load</span>
                </div>
            )}

            {/* Track list */}
            {isOpen && (
                <TrackList
                    tracks={filteredTracks}
                    selectedIndex={selectedIndex}
                    onSelect={setSelectedIndex}
                    onLoadA={(track) => handleLoadDeck(track, 'A')}
                    onLoadB={(track) => handleLoadDeck(track, 'B')}
                />
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.flac,.ogg,.m4a,.aiff"
                multiple
                className="hidden"
                onChange={handleFileSelect}
            />
        </div>
    );
};

export default Library;
