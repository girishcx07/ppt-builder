import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { nanoid } from "nanoid";
import {
  type Presentation,
  type Slide,
  type SlideElement,
  type Position,
  type Size,
  type TextElement,
  type ImageElement,
  type ShapeElement,
  ElementType,
} from "@ppt-builder/types";
import type { EditorState, EditorActions, EditorConfig } from "../types/editor";

// <-- IMPORTANT: import the canvas store so we can delegate canvas-related behavior
import { useCanvasStore } from "./canvasStore";
import { CanvasCursor, DragOperation, ViewportBounds } from "../types/canvas";

const defaultConfig: EditorConfig = {
  canvasWidth: 1920,
  canvasHeight: 1080,
  gridSize: 20,
  snapTolerance: 10,
  historyLimit: 50,
  autoSave: true,
  autoSaveInterval: 30000,
};

const defaultPresentation: Presentation = {
  id: nanoid(),
  title: "New Presentation",
  slides: [
    {
      id: nanoid(),
      title: "Slide 1",
      elements: [],
      background: { type: "color", value: "#ffffff" },
      notes: "",
      order: 0,
      size: { width: 1920, height: 1080 }, // Default size for widescreen
    },
  ],
  theme: {
    id: nanoid(),
    name: "Default Theme",
    spacing: {
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
    },
    colors: {
      primary: "#2563eb",
      secondary: "#64748b",
      background: "#ffffff",
      surface: "#f8fafc",
      border: "#e2e8f0",
      text: "#1e293b",
      textSecondary: "#64748b",
      accent: "#f59e0b",
    },
    fonts: {
      heading: "Inter",
      body: "Georgia",
      monospace: "Courier New",
    },
  },
  author: "Anonymous",
  created: new Date(),
  updated: new Date(),
  version: 1,
};

interface EditorStore extends EditorState, EditorActions {
  config: EditorConfig;
  setConfig: (config: Partial<EditorConfig>) => void;

  // Canvas-related fields (delegated from canvas store)
  // setCanvasCursor: (cursor: CanvasCursor) => void;
  // startCanvasDrag: (op: DragOperation) => void;
  // updateCanvasDrag: (pos: Position) => void;
  // endCanvasDrag: () => void;
  // getCanvasViewport: () => ViewportBounds;
}

export const useEditorStore = create<EditorStore>()(
  immer<EditorStore>((set, get) => {
        // For easy delegation, create short accessors to canvas store's state & actions
    const getCanvas = () => useCanvasStore.getState();

    return {
      // Initial State
      presentation: defaultPresentation,
      currentSlideIndex: 0,
      selectedElements: [],
      clipboard: [],
      isPlaying: false,
      zoom: 1,
      canvasSize: {
        width: defaultConfig.canvasWidth,
        height: defaultConfig.canvasHeight,
      },
      gridEnabled: true,
      snapToGrid: true,
      rulers: false,
      config: defaultConfig,

      // Canvas-related delegated fields (so EditorStore shape matches expected type)
      // These are read-only snapshots / delegations; components should call canvas store directly for reactive updates
      canvasState: getCanvas(), // if your type expects a snapshot object; adjust if the type expects something else
      selectionBounds: getCanvas().selectionBounds,
      cursor: getCanvas().cursor,

      // Required for EditorStore type compatibility
      setCanvasCursor: (cursor: CanvasCursor) => {
        return getCanvas().setCursor(cursor);
      },
      startCanvasDrag: (op: DragOperation) => {
        return getCanvas().startDrag(op);
      },
      updateCanvasDrag: (pos: Position) => {
        return getCanvas().updateDrag(pos);
      },
      endCanvasDrag: () => {
        return getCanvas().endDrag();
      },
      getCanvasViewport: (): ViewportBounds => {
        return getCanvas().getViewportBounds();
      },

      // Configuration
      setConfig: (configUpdates: Partial<EditorConfig>) => {
        set((state) => {
          Object.assign(state.config, configUpdates);
        });
      },

      // Presentation Actions
      createPresentation: (title: string) => {
        set((state) => {
          state.presentation = {
            ...defaultPresentation,
            id: nanoid(),
            title,
          };
          state.currentSlideIndex = 0;
          state.selectedElements = [];
        });
      },

      loadPresentation: (presentation: Presentation) => {
        set((state) => {
          state.presentation = presentation;
          state.currentSlideIndex = 0;
          state.selectedElements = [];
        });
      },

      savePresentation: async () => {
        const p = get().presentation;
        if (!p) return;
        set((state) => {
          if (state.presentation) {
            state.presentation.updated = new Date();
          }
        });
        // implement persistence here + error handling
        console.log("Saving presentation...", p);
      },

      // Slide Actions
      addSlide: (index?: number) => {
        set((state) => {
          if (!state.presentation) return;
          const newSlide: Slide = {
            id: nanoid(),
            title: `Slide ${state.presentation.slides.length + 1}`,
            elements: [],
            background: { type: "color", value: "#ffffff" },
            notes: "",
            order: state.presentation.slides.length,
            size: { width: 1920, height: 1080 }, // Default size for widescreen
          };
          const insertIndex = index ?? state.presentation.slides.length;
          state.presentation.slides.splice(insertIndex, 0, newSlide);
          state.currentSlideIndex = insertIndex;
        });
      },

      deleteSlide: (index: number) => {
        set((state) => {
          if (!state.presentation) return;
          if (state.presentation.slides.length <= 1) return;
          state.presentation.slides.splice(index, 1);
          if (state.currentSlideIndex >= index && state.currentSlideIndex > 0) {
            state.currentSlideIndex = Math.max(0, state.currentSlideIndex - 1);
          }
          state.selectedElements = [];
        });
      },

      duplicateSlide: (index: number) => {
        set((state) => {
          if (!state.presentation) return;
          const slideToClone = state.presentation.slides[index];
          if (!slideToClone) return;
          const newSlide: Slide = {
            ...slideToClone,
            id: nanoid(),
            title: `${slideToClone.title} (Copy)`,
            elements: slideToClone.elements.map((element) => ({
              ...element,
              id: nanoid(),
            })),
          };
          state.presentation.slides.splice(index + 1, 0, newSlide);
          state.currentSlideIndex = index + 1;
        });
      },

      moveSlide: (fromIndex: number, toIndex: number) => {
        set((state) => {
          if (!state.presentation) return;
          const slides = state.presentation.slides;
          const slide = slides[fromIndex];
          if (
            !slide ||
            fromIndex === toIndex ||
            toIndex < 0 ||
            toIndex >= slides.length
          )
            return;
          slides.splice(fromIndex, 1);
          slides.splice(toIndex, 0, slide);
          if (state.currentSlideIndex === fromIndex) {
            state.currentSlideIndex = toIndex;
          } else if (
            state.currentSlideIndex > fromIndex &&
            state.currentSlideIndex <= toIndex
          ) {
            state.currentSlideIndex--;
          } else if (
            state.currentSlideIndex < fromIndex &&
            state.currentSlideIndex >= toIndex
          ) {
            state.currentSlideIndex++;
          }
        });
      },

      setCurrentSlide: (index: number) => {
        set((state) => {
          state.currentSlideIndex = index;
          state.selectedElements = [];
        });
      },

      addElement: (element: Omit<SlideElement, "id">) => {
        set((state) => {
          if (!state.presentation) return;
      
          const currentSlide =
            state.presentation.slides[state.currentSlideIndex];
      
          const newElement = {
            id: nanoid(),
            ...element,
          } as SlideElement;
      
          currentSlide?.elements.push(newElement);
          state.selectedElements = [newElement.id];
        });
      },

      updateElement: (id: string, updates: Partial<SlideElement>) => {
        set((state) => {
          if (!state.presentation) return;
          const currentSlide =
            state.presentation.slides[state.currentSlideIndex];
          const element = currentSlide?.elements.find((el) => el.id === id);
          if (element) Object.assign(element, updates);
        });
      },

      deleteElement: (id: string) => {
        set((state) => {
          if (!state.presentation) return;
          const currentSlide =
            state.presentation.slides[state.currentSlideIndex];
          const idx = currentSlide?.elements.findIndex((el) => el.id === id);
          if (idx && idx >= 0) {
            currentSlide?.elements.splice(idx, 1);
            state.selectedElements = state.selectedElements.filter(
              (sid) => sid !== id
            );
          }
        });
      },

      duplicateElement: (id: string) => {
        set((state) => {
          if (!state.presentation) return;
          const currentSlide =
            state.presentation.slides[state.currentSlideIndex];
          const el = currentSlide?.elements.find((e) => e.id === id);
          if (!el) return;
          const newEl: SlideElement = {
            ...el,
            id: nanoid(),
            position: { x: el.position.x + 20, y: el.position.y + 20 },
          };
          currentSlide?.elements.push(newEl);
          state.selectedElements = [newEl.id];
        });
      },

      moveElement: (id: string, position: Position) => {
        get().updateElement(id, { position });
      },

      resizeElement: (id: string, size: Size) => {
        get().updateElement(id, { size });
      },

      // Selection Actions
      selectElement: (id: string, multi = false) => {
        set((state) => {
          if (multi) {
            if (state.selectedElements.includes(id)) {
              state.selectedElements = state.selectedElements.filter(
                (s) => s !== id
              );
            } else {
              state.selectedElements.push(id);
            }
          } else {
            state.selectedElements = [id];
          }
        });
      },

      selectElements: (ids: string[]) => {
        set((state) => {
          state.selectedElements = ids;
        });
      },

      clearSelection: () => {
        set((state) => {
          state.selectedElements = [];
        });
      },

      // Clipboard
      copyElements: (elementIds: string[]) => {
        set((state) => {
          if (!state.presentation) return;
          const currentSlide =
            state.presentation.slides[state.currentSlideIndex];

          if (!currentSlide) return;
          state.clipboard = currentSlide?.elements.filter((el) =>
            elementIds.includes(el.id)
          );
        });
      },

      pasteElements: () => {
        set((state) => {
          if (get().clipboard.length === 0) return;
          if (!state.presentation) return;
          const currentSlide =
            state.presentation.slides[state.currentSlideIndex];
          const newElements = get().clipboard.map((element) => ({
            ...element,
            id: nanoid(),
            position: {
              x: element.position.x + 20,
              y: element.position.y + 20,
            },
          }));
          currentSlide?.elements.push(...newElements);
          state.selectedElements = newElements.map((e) => e.id);
        });
      },

      // View Actions
      setZoom: (zoom: number) => {
        set((state) => {
          state.zoom = Math.max(0.1, Math.min(5, zoom));
        });
      },

      resetZoom: () => {
        set((state) => {
          state.zoom = 1;
        });
      },

      toggleGrid: () => {
        set((state) => {
          state.gridEnabled = !state.gridEnabled;
        });
      },

      toggleSnapToGrid: () => {
        set((state) => {
          state.snapToGrid = !state.snapToGrid;
        });
      },

      toggleRulers: () => {
        set((state) => {
          state.rulers = !state.rulers;
        });
      },

      // Playback
      startPlayback: () => {
        set((state) => {
          state.isPlaying = true;
          state.selectedElements = [];
        });
      },

      stopPlayback: () => {
        set((state) => {
          state.isPlaying = false;
        });
      },

      /**
       * ---- Canvas delegation helpers (to satisfy EditorStore shape) ----
       * These forward to the canvas store. Components and hooks that need live canvas reactivity
       * should still subscribe to useCanvasStore directly.
       */

      // Canvas actions delegated
      beginSelection: (position: Position) => {
        return getCanvas().beginSelection(position);
      },
      updateSelectionBounds: (position: Position) => {
        return getCanvas().updateSelectionBounds(position);
      },
      completeSelection: () => {
        return getCanvas().completeSelection();
      },

      startDrag: (op: DragOperation) => {
        return getCanvas().startDrag(op);
      },
      updateDrag: (pos: Position) => {
        return getCanvas().updateDrag(pos);
      },
      endDrag: () => {
        return getCanvas().endDrag();
      },

      setCursor: (cursor: CanvasCursor) => {
        return getCanvas().setCursor(cursor);
      },

      getViewportBounds: () => {
        return getCanvas().getViewportBounds();
      },

      screenToCanvas: (screenPosition: Position) => {
        return getCanvas().screenToCanvas(screenPosition);
      },

      canvasToScreen: (canvasPosition: Position) => {
        return getCanvas().canvasToScreen(canvasPosition);
      },
    };
  })
);
