// libraryStore.ts — Track list state

import { create } from 'zustand';

export interface TrackInfo {
    id: string;
    file: File;
    name: string;
    artist: string;
    album: string;
    bpm: number;
    key: string;
    duration: number;
}

type SortColumn = 'name' | 'artist' | 'bpm' | 'key' | 'duration';
type SortDirection = 'asc' | 'desc';

interface LibraryStoreState {
    tracks: TrackInfo[];
    selectedIndex: number;
    searchFilter: string;
    sortColumn: SortColumn;
    sortDirection: SortDirection;
    recentlyPlayed: string[];
    isOpen: boolean;
    addTracks: (tracks: TrackInfo[]) => void;
    removeTrack: (id: string) => void;
    setSelectedIndex: (index: number) => void;
    setSearchFilter: (filter: string) => void;
    setSortColumn: (column: SortColumn) => void;
    addRecentlyPlayed: (id: string) => void;
    toggleOpen: () => void;
}

export const useLibraryStore = create<LibraryStoreState>((set) => ({
    tracks: [],
    selectedIndex: -1,
    searchFilter: '',
    sortColumn: 'name',
    sortDirection: 'asc',
    recentlyPlayed: [],
    isOpen: true,
    addTracks: (tracks) => set((state) => ({ tracks: [...state.tracks, ...tracks] })),
    removeTrack: (id) => set((state) => ({ tracks: state.tracks.filter(t => t.id !== id) })),
    setSelectedIndex: (index) => set({ selectedIndex: index }),
    setSearchFilter: (filter) => set({ searchFilter: filter }),
    setSortColumn: (column) => set((state) => ({
        sortColumn: column,
        sortDirection: state.sortColumn === column && state.sortDirection === 'asc' ? 'desc' : 'asc',
    })),
    addRecentlyPlayed: (id) => set((state) => ({
        recentlyPlayed: [id, ...state.recentlyPlayed.filter(r => r !== id)].slice(0, 20),
    })),
    toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
}));
