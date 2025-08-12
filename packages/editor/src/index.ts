// =========================
// Editor Core
// =========================
export { PPTEditor } from './editor/PPTEditor';
export { EditorProvider, useEditor } from './context/EditorContext';

// =========================
// Canvas
// =========================
export { Canvas } from './canvas/Canvas';
export { CanvasProvider } from './canvas/CanvasProvider';

// =========================
// Stores
// =========================
export { useEditorStore } from './store/editorStore';
export { useCanvasStore } from './store/canvasStore';
export { useHistoryStore } from './store/historyStore';

// =========================
// Hooks
// =========================
export { useSelection } from './hooks/useSelection';
export { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
export { useDragAndDrop } from './hooks/useDragAndDrop';
export { useUndoRedo } from './hooks/useUndoRedo';

// =========================
// Utils
// =========================
export * from './utils/canvasUtils';
export * from './utils/editorUtils';
export * from './utils/exportUtils';

// =========================
// Types
// =========================
export * from './types/editor';
export * from './types/canvas';
