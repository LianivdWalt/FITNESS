import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  selectedHorseId: string | null;
  setSelectedHorseId: (horseId: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      selectedHorseId: null,
      setSelectedHorseId: (horseId) => set({ selectedHorseId: horseId }),
    }),
    { name: 'fitness-tracker-app-store' }
  )
);
