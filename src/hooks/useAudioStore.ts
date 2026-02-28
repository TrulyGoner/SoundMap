import { create } from 'zustand';
import type { Sound } from '../types/sound';

interface AudioStore {
  sounds: Sound[];
  currentlyPlaying: string | null;
  addSound: (sound: Sound) => void;
  removeSound: (id: string) => void;
  setCurrentlyPlaying: (id: string | null) => void;
  updateSoundLikes: (id: string) => void;
  getAllSounds: () => Sound[];
}

const demoSounds: Sound[] = [
  {
    id: 'demo-1',
    title: 'Звуки центра города',
    author: 'Воронеж Sound',
    tags: ['город', 'день', 'улица'],
    coordinates: {
      lat: 51.66,
      lng: 39.20,
    },
    audioUrl: '/sounds/car.mp3',
    duration: 10,
    likes: 5,
    createdAt: new Date(),
  },
  {
    id: 'demo-2',
    title: 'Парк имени Петровского',
    author: 'Nature Sounds',
    tags: ['птицы', 'природа', 'парк'],
    coordinates: {
      lat: 51.65,
      lng: 39.18,
    },
    audioUrl: '/sounds/bird.mp3',
    duration: 8,
    likes: 12,
    createdAt: new Date(),
  },
  {
    id: 'demo-3',
    title: 'Музыка у фонтана',
    author: 'Street Music',
    tags: ['музыка', 'фонтан', 'живое'],
    coordinates: {
      lat: 51.67,
      lng: 39.22,
    },
    audioUrl: '/sounds/street.mp3',
    duration: 12,
    likes: 8,
    createdAt: new Date(),
  },
];

export const useAudioStore = create<AudioStore>((set, get) => ({
  sounds: demoSounds,
  currentlyPlaying: null,

  addSound: (sound: Sound) =>
    set((state) => ({
      sounds: [...state.sounds, sound],
    })),

  removeSound: (id: string) =>
    set((state) => ({
      sounds: state.sounds.filter((s) => s.id !== id),
    })),

  setCurrentlyPlaying: (id: string | null) =>
    set(() => ({
      currentlyPlaying: id,
    })),

  updateSoundLikes: (id: string) =>
    set((state) => ({
      sounds: state.sounds.map((s) =>
        s.id === id ? { ...s, likes: s.likes + 1 } : s
      ),
    })),

  getAllSounds: () => get().sounds,
}));
