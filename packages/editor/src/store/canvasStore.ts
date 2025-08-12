import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { 
  CanvasState, 
  CanvasActions, 
  DragOperation, 
  CanvasCursor,
  ViewportBounds,
} from '../types/canvas';
import type { Position } from '@ppt-builder/types';

interface CanvasStore extends CanvasState, CanvasActions {}

export const useCanvasStore = create<CanvasStore>()(
  immer((set, get) => ({
    // Initial State
    scale: 1,
    panOffset: { x: 0, y: 0 },
    isDragging: false,
    isResizing: false,
    dragStart: null,
    selectionBounds: null,
    cursor: 'default',

    // Transform Actions
    setScale: (scale) => set((state) => {
      state.scale = Math.max(0.1, Math.min(5, scale));
    }),

    setPanOffset: (offset) => set((state) => {
      state.panOffset = offset;
    }),

    resetTransform: () => set((state) => {
      state.scale = 1;
      state.panOffset = { x: 0, y: 0 };
    }),

    fitToScreen: () => {
      // This would need viewport dimensions passed in
      // For now, just reset to default
      get().resetTransform();
    },

    // Selection Actions (renamed to match interface)
    beginSelection: (position: Position) => set((state) => {
      state.selectionBounds = {
        x: position.x,
        y: position.y,
        width: 0,
        height: 0,
      };
      state.dragStart = position;
    }),

    updateSelectionBounds: (position: Position) => set((state) => {
      if (!state.dragStart || !state.selectionBounds) return;
      
      const start = state.dragStart;
      state.selectionBounds.x = Math.min(start.x, position.x);
      state.selectionBounds.y = Math.min(start.y, position.y);
      state.selectionBounds.width = Math.abs(position.x - start.x);
      state.selectionBounds.height = Math.abs(position.y - start.y);
    }),

    completeSelection: () => set((state) => {
      state.selectionBounds = null;
      state.dragStart = null;
    }),

    // Drag & Drop Actions
    startDrag: (operation: DragOperation) => set((state) => {
      state.isDragging = operation.type === 'move';
      state.isResizing = operation.type === 'resize';
      state.dragStart = operation.startPosition;
    }),

    updateDrag: (position: Position) => {
      // Placeholder: actual logic should be in consuming components
    },

    endDrag: () => set((state) => {
      state.isDragging = false;
      state.isResizing = false;
      state.dragStart = null;
    }),

    // Cursor Actions
    setCursor: (cursor: CanvasCursor) => set((state) => {
      state.cursor = cursor;
    }),

    // Viewport Utilities
    getViewportBounds: (): ViewportBounds => {
      const { scale, panOffset } = get();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      return {
        left: -panOffset.x / scale,
        top: -panOffset.y / scale,
        right: (-panOffset.x + viewportWidth) / scale,
        bottom: (-panOffset.y + viewportHeight) / scale,
      };
    },

    screenToCanvas: (screenPosition: Position): Position => {
      const { scale, panOffset } = get();
      return {
        x: (screenPosition.x - panOffset.x) / scale,
        y: (screenPosition.y - panOffset.y) / scale,
      };
    },

    canvasToScreen: (canvasPosition: Position): Position => {
      const { scale, panOffset } = get();
      return {
        x: canvasPosition.x * scale + panOffset.x,
        y: canvasPosition.y * scale + panOffset.y,
      };
    },
  }))
);
