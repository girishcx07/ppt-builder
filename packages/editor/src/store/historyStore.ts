import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { Presentation } from '@ppt-builder/types';

interface HistoryState {
  past: Presentation[];
  present: Presentation | null;
  future: Presentation[];
  canUndo: boolean;
  canRedo: boolean;
}

interface HistoryActions {
  saveState: (presentation: Presentation) => void;
  undo: () => void;
  redo: () => void;
  clear: () => void;
}

export const useHistoryStore = create<HistoryState & HistoryActions>()(
  immer((set, get) => ({
    past: [],
    present: null,
    future: [],
    canUndo: false,
    canRedo: false,

    saveState: (presentation) => set((state) => {
      if (state.present) {
        state.past.push(state.present);
        // Limit history size
        if (state.past.length > 50) {
          state.past.shift();
        }
      }
      state.present = presentation;
      state.future = [];
      state.canUndo = state.past.length > 0;
      state.canRedo = false;
    }),

    undo: () => set((state) => {
      if (state.past.length === 0) return;
      
      const previous = state.past.pop();
      if (previous && state.present) {
        state.future.unshift(state.present);
        state.present = previous;
        state.canUndo = state.past.length > 0;
        state.canRedo = true;
      }
    }),

    redo: () => set((state) => {
      if (state.future.length === 0) return;
      
      const next = state.future.shift();
      if (next && state.present) {
        state.past.push(state.present);
        state.present = next;
        state.canUndo = true;
        state.canRedo = state.future.length > 0;
      }
    }),

    clear: () => set((state) => {
      state.past = [];
      state.future = [];
      state.canUndo = false;
      state.canRedo = false;
    }),
  }))
);