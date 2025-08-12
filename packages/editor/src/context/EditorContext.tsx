import React, { createContext, useContext, useEffect, ReactNode } from 'react';
import { useEditorStore } from '../store/editorStore';
import { useCanvasStore } from '../store/canvasStore';
import { useHistoryStore } from '../store/historyStore';
import type { EditorConfig, EditorEventHandlers, EditorActions } from '../types/editor';
import type { CanvasActions } from '../types/canvas';

type EditorWithConfig = EditorActions & {
  config: EditorConfig;
  state: ReturnType<typeof useEditorStore.getState>;
};


interface EditorContextValue {
   editor: EditorWithConfig;
  canvas: CanvasActions & {
    state: ReturnType<typeof useCanvasStore.getState>;
  };
  history: {
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;
  };
}

const EditorContext = createContext<EditorContextValue | null>(null);

export interface EditorProviderProps {
  children: ReactNode;
  config?: Partial<EditorConfig>;
  eventHandlers?: EditorEventHandlers;
}

export const EditorProvider: React.FC<EditorProviderProps> = ({
  children,
  config,
  eventHandlers,
}) => {
  const editorStore = useEditorStore();
  const canvasStore = useCanvasStore();
  const historyStore = useHistoryStore();

  // Apply configuration
  useEffect(() => {
    if (config) {
      editorStore.setConfig(config);
    }
  }, [config, editorStore]);

  // Setup event handlers
  useEffect(() => {
    if (!eventHandlers) return;

    const unsubscribers: (() => void)[] = [];

   // Listen to presentation changes
if (eventHandlers?.onPresentationChange) {
  const unsubscribe = useEditorStore.subscribe(
    (state) => state.presentation,
    // eventHandlers.onPresentationChange
  );
  unsubscribers.push(unsubscribe);
}

// Listen to slide changes
if (eventHandlers?.onSlideChange) {
  const unsubscribe = useEditorStore.subscribe(
    (state) => state.currentSlideIndex,
    // eventHandlers.onSlideChange
  );
  unsubscribers.push(unsubscribe);
}

// Listen to selection changes
if (eventHandlers?.onSelectionChange) {
  const unsubscribe = useEditorStore.subscribe(
    (state) => state.selectedElements,
    // eventHandlers.onSelectionChange
  );
  unsubscribers.push(unsubscribe);
}

    return () => {
      unsubscribers.forEach(fn => fn());
    };
  }, [eventHandlers]);

  // Auto-save functionality
  useEffect(() => {
    if (!editorStore.config.autoSave) return;

    const interval = setInterval(() => {
      editorStore.savePresentation();
    }, editorStore.config.autoSaveInterval);

    return () => clearInterval(interval);
  }, [editorStore]);

  const contextValue: EditorContextValue = {
    editor: {
      ...editorStore,
      state: editorStore,
    },
    canvas: {
      ...canvasStore,
      state: canvasStore,
    },
    history: {
      undo: historyStore.undo,
      redo: historyStore.redo,
      canUndo: historyStore.canUndo,
      canRedo: historyStore.canRedo,
    },
  };

  return (
    <EditorContext.Provider value={contextValue}>
      {children}
    </EditorContext.Provider>
  );
};

export const useEditor = (): EditorContextValue => {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
};