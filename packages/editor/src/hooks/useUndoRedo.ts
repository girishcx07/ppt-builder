import { useCallback, useEffect, useRef } from 'react';
import { useEditor } from '../context/EditorContext';
import { useHistoryStore } from '../store/historyStore';
import type { Presentation } from '@ppt-builder/types';

export interface UndoRedoState {
  canUndo: boolean;
  canRedo: boolean;
  historyLength: number;
  currentIndex: number;
}

export interface UndoRedoActions {
  undo: () => void;
  redo: () => void;
  saveState: () => void;
  clearHistory: () => void;
  createSnapshot: (description?: string) => void;
  restoreSnapshot: (index: number) => void;
}

interface HistoryEntry {
  presentation: Presentation;
  timestamp: number;
  description: string;
}

export const useUndoRedo = () => {
  const { editor } = useEditor();
  const historyStore = useHistoryStore();
  const lastSavedState = useRef<string>('');
  const isUndoRedo = useRef(false);

  // Create a deep copy of presentation for history
  const clonePresentation = useCallback((presentation: Presentation): Presentation => {
    return JSON.parse(JSON.stringify(presentation));
  }, []);

  // Save current state to history
  const saveState = useCallback((description = 'Action') => {
    if (!editor.state.presentation || isUndoRedo.current) return;

    const presentationStr = JSON.stringify(editor.state.presentation);
    
    // Only save if state actually changed
    if (presentationStr !== lastSavedState.current) {
      const clonedPresentation = clonePresentation(editor.state.presentation);
      historyStore.saveState(clonedPresentation);
      lastSavedState.current = presentationStr;
    }
  }, [editor.state.presentation, historyStore, clonePresentation]);

  // Undo last action
  const undo = useCallback(() => {
    if (!historyStore.canUndo) return;

    isUndoRedo.current = true;
    
    try {
      historyStore.undo();
      
      if (historyStore.present) {
        const restoredPresentation = clonePresentation(historyStore.present);
        editor.loadPresentation(restoredPresentation);
        lastSavedState.current = JSON.stringify(restoredPresentation);
      }
    } finally {
      // Reset flag after a tick to allow state updates
      setTimeout(() => {
        isUndoRedo.current = false;
      }, 0);
    }
  }, [historyStore, editor, clonePresentation]);

  // Redo last undone action
  const redo = useCallback(() => {
    if (!historyStore.canRedo) return;

    isUndoRedo.current = true;
    
    try {
      historyStore.redo();
      
      if (historyStore.present) {
        const restoredPresentation = clonePresentation(historyStore.present);
        editor.loadPresentation(restoredPresentation);
        lastSavedState.current = JSON.stringify(restoredPresentation);
      }
    } finally {
      // Reset flag after a tick to allow state updates
      setTimeout(() => {
        isUndoRedo.current = false;
      }, 0);
    }
  }, [historyStore, editor, clonePresentation]);

  // Clear all history
  const clearHistory = useCallback(() => {
    historyStore.clear();
    lastSavedState.current = '';
  }, [historyStore]);

  // Create named snapshot
  const createSnapshot = useCallback((description = 'Snapshot') => {
    saveState();
  }, [saveState]);

  // Restore to specific snapshot (not implemented in basic store)
  const restoreSnapshot = useCallback((index: number) => {
    // This would require an enhanced history store with indexed access
    console.warn('restoreSnapshot not implemented with basic history store');
  }, []);

  // Auto-save state on presentation changes
  useEffect(() => {
    if (!editor.state.presentation || isUndoRedo.current) return;

    // Debounce state saving to avoid too many history entries
    const timeoutId = setTimeout(() => {
      saveState();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [
    editor.state.presentation,
    editor.state.currentSlideIndex,
    saveState,
  ]);

  // Save state on specific actions
  useEffect(() => {
    const unsubscribe = editor.state.presentation ? 
      // This would require implementing event emitters in the store
      // For now, we'll rely on the general useEffect above
      () => {} 
      : () => {};

    return unsubscribe;
  }, [editor]);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;
      
      if (isCtrl) {
        switch (e.key.toLowerCase()) {
          case 'z':
            if (e.shiftKey) {
              e.preventDefault();
              redo();
            } else {
              e.preventDefault();
              undo();
            }
            break;
          case 'y':
            e.preventDefault();
            redo();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const state: UndoRedoState = {
    canUndo: historyStore.canUndo,
    canRedo: historyStore.canRedo,
    historyLength: historyStore.past.length + (historyStore.present ? 1 : 0) + historyStore.future.length,
    currentIndex: historyStore.past.length,
  };

  const actions: UndoRedoActions = {
    undo,
    redo,
    saveState,
    clearHistory,
    createSnapshot,
    restoreSnapshot,
  };

  return {
    ...state,
    ...actions,
  };
};