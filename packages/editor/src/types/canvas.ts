import type { Position, Size } from '@ppt-builder/types';

export interface CanvasState {
  scale: number;
  panOffset: Position;
  isDragging: boolean;
  isResizing: boolean;
  dragStart: Position | null;
  selectionBounds: SelectionBounds | null;
  cursor: CanvasCursor;
}

export interface SelectionBounds {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

export interface CanvasTransform {
  x: number;
  y: number;
  scale: number;
}

export interface ViewportBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export type CanvasCursor =
  | 'default'
  | 'pointer'
  | 'move'
  | 'grab'
  | 'grabbing'
  | 'crosshair'
  | 'text'
  | 'nw-resize'
  | 'ne-resize'
  | 'sw-resize'
  | 'se-resize'
  | 'n-resize'
  | 's-resize'
  | 'e-resize'
  | 'w-resize';

export interface DragOperation {
  type: 'move' | 'resize' | 'rotate';
  elementId: string;
  startPosition: Position;
  startSize?: Size;
  startRotation?: number;
  currentPosition: Position;
  currentSize?: Size;
  currentRotation?: number;
}

export interface ResizeHandle {
  type: 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';
  position: Position;
  cursor: CanvasCursor;
}

export interface CanvasEvent {
  type:
    | 'mousedown'
    | 'mousemove'
    | 'mouseup'
    | 'click'
    | 'dblclick'
    | 'wheel'
    | 'keydown'
    | 'keyup';
  position: Position;
  elementId?: string;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  altKey?: boolean;
  metaKey?: boolean;
  delta?: number;
  preventDefault: () => void;
  stopPropagation: () => void;
}

export interface CanvasActions {
  // Transform
  setScale: (scale: number) => void;
  setPanOffset: (offset: Position) => void;
  resetTransform: () => void;
  fitToScreen: () => void;

  // Selection (names match editor.ts)
  beginSelection: (position: Position) => void;
  updateSelectionBounds: (position: Position) => void;
  completeSelection: () => void;

  // Drag & Drop
  startDrag: (operation: DragOperation) => void;
  updateDrag: (position: Position) => void;
  endDrag: () => void;

  // Cursor
  setCursor: (cursor: CanvasCursor) => void;

  // Viewport
  getViewportBounds: () => ViewportBounds;
  screenToCanvas: (screenPosition: Position) => Position;
  canvasToScreen: (canvasPosition: Position) => Position;
}

export interface GridConfig {
  enabled: boolean;
  size: number;
  color: string;
  opacity: number;
  snapEnabled: boolean;
  snapTolerance: number;
}

export interface RulerConfig {
  enabled: boolean;
  unit: 'px' | 'cm' | 'in';
  color: string;
  backgroundColor: string;
  height: number;
}
