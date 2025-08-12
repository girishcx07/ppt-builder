import type { 
  SlideElement, 
  Presentation,
  Position,
  Size 
} from '@ppt-builder/types';
import type {
  CanvasState,
  CanvasCursor,
  SelectionBounds,
  DragOperation,
  ViewportBounds
} from '../types/canvas'; // or '@ppt-builder/types' if moved to shared

export interface EditorState {
  presentation: Presentation | null;
  currentSlideIndex: number;
  selectedElements: string[];
  clipboard: SlideElement[];
  isPlaying: boolean;
  zoom: number;
  canvasSize: Size;
  gridEnabled: boolean;
  snapToGrid: boolean;
  rulers: boolean;

  // Canvas integration
  canvasState: CanvasState;
  selectionBounds: SelectionBounds | null;
  cursor: CanvasCursor;
}

export interface EditorActions {
  // Presentation
  createPresentation: (title: string) => void;
  loadPresentation: (presentation: Presentation) => void;
  savePresentation: () => Promise<void>;
  
  // Slides
  addSlide: (index?: number) => void;
  deleteSlide: (index: number) => void;
  duplicateSlide: (index: number) => void;
  moveSlide: (fromIndex: number, toIndex: number) => void;
  setCurrentSlide: (index: number) => void;
  
  // Elements
  addElement: (element: Omit<SlideElement, 'id'>) => void;
  updateElement: (id: string, updates: Partial<SlideElement>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  moveElement: (id: string, position: Position) => void;
  resizeElement: (id: string, size: Size) => void;
  
  // Selection (updated names to match canvas)
  beginSelection: (position: Position) => void;
  updateSelectionBounds: (position: Position) => void;
  completeSelection: () => void;
  selectElement: (id: string, multi?: boolean) => void;
  selectElements: (ids: string[]) => void;
  clearSelection: () => void;
  
  // Clipboard
  copyElements: (elementIds: string[]) => void;
  pasteElements: () => void;
  
  // View
  setZoom: (zoom: number) => void;
  resetZoom: () => void;
  toggleGrid: () => void;
  toggleSnapToGrid: () => void;
  toggleRulers: () => void;
  
  // Playback
  startPlayback: () => void;
  stopPlayback: () => void;

  // Canvas integration
  setCanvasCursor: (cursor: CanvasCursor) => void;
  startCanvasDrag: (operation: DragOperation) => void;
  updateCanvasDrag: (position: Position) => void;
  endCanvasDrag: () => void;
  getCanvasViewport: () => ViewportBounds;
  screenToCanvas: (screenPosition: Position) => Position;
  canvasToScreen: (canvasPosition: Position) => Position;
}

export interface EditorConfig {
  canvasWidth: number;
  canvasHeight: number;
  gridSize: number;
  snapTolerance: number;
  historyLimit: number;
  autoSave: boolean;
  autoSaveInterval: number;
}

export interface EditorEventHandlers {
  onPresentationChange?: (presentation: Presentation) => void;
  onSlideChange?: (slideIndex: number) => void;
  onSelectionChange?: (selectedElements: string[]) => void;
  onElementAdd?: (element: SlideElement) => void;
  onElementUpdate?: (element: SlideElement) => void;
  onElementDelete?: (elementId: string) => void;
  onError?: (error: Error) => void;

  // Canvas events
  onCanvasTransform?: (state: CanvasState) => void;
  onCanvasCursorChange?: (cursor: CanvasCursor) => void;
}

export interface EditorPlugin {
  name: string;
  version: string;
  initialize: (editor: EditorActions) => void;
  destroy?: () => void;
}

export type EditorMode = 'edit' | 'present' | 'preview';

export interface EditorTheme {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    border: string;
    text: string;
    textSecondary: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
  borderRadius: {
    sm: string;
    md: string;
    lg: string;
  };
}
