import React from "react";
import { EditorProvider, useEditor } from "../context/EditorContext";
import { Canvas } from "../canvas/Canvas";
import { Toolbar } from "../components/Toolbar";
import { Sidebar } from "../components/Sidebar";
import { SlidePanel } from "../components/SlidePanel";
import { PropertiesPanel } from "../components/PropertiesPanel";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";
import type { EditorConfig, EditorEventHandlers } from "../types/editor";
import { SlideElement } from "@ppt-builder/types";

export interface PPTEditorProps {
  config?: Partial<EditorConfig>;
  eventHandlers?: EditorEventHandlers;
  className?: string;
  theme?: "light" | "dark";
}

// Inner component that has access to the editor context
const PPTEditorInner: React.FC<{
  className?: string;
  theme?: "light" | "dark";
}> = ({ className = "", theme = "light" }) => {
  // get the full context object (might be undefined if used outside provider)
  const editorContext = useEditor();

  // Defensive: show nothing (or a placeholder) if context is missing
  if (!editorContext) {
    // You can return null if you prefer invisible fallback
    return (
      <div className={`ppt-editor ${theme} ${className}`}>
        <div className="editor-layout">
          Editor not initialized (missing EditorProvider).
        </div>
      </div>
    );
  }

  const { editor } = editorContext;

  // Register keyboard shortcuts (hook can internally use the editorContext)
  useKeyboardShortcuts();

  // Safely read state with optional chaining and sensible defaults
  const slides = editor?.state?.presentation?.slides ?? [];
  const currentSlideIndex =
    typeof editor?.state?.currentSlideIndex === "number"
      ? editor.state.currentSlideIndex
      : 0;
  const currentSlide = slides?.[currentSlideIndex];
  // older shape used selectedElementIds in types earlier — fallback to empty array
  const selectedElementIds = editor?.state?.selectedElements ?? [];
  const currentSlideElements = currentSlide?.elements ?? [];
  const selectedElements: SlideElement[] = currentSlideElements.filter((el) =>
    selectedElementIds.includes(el.id)
  );

  // helpers to safely call editor API methods (use optional chaining)
  const safeSetCurrentSlideIndex = (index: number) =>
    (editor as any)?.setCurrentSlideIndex?.(index);
  const safeAddSlide = () => (editor as any)?.addSlide?.();
  const safeDeleteSlide = (index: number) =>
    (editor as any)?.deleteSlide?.(index);
  const safeDuplicateSlide = (index: number) =>
    (editor as any)?.duplicateSlide?.(index);
  const safeReorderSlides = (fromIndex: number, toIndex: number) =>
    (editor as any)?.reorderSlides?.(fromIndex, toIndex);
  const safeUpdateSlide = (index: number, updates: Partial<any>) =>
    (editor as any)?.updateSlide?.(index, updates);
  const safeUpdateElement = (elementId: string, updates: Partial<any>) =>
    (editor as any)?.updateElement?.(elementId, updates);

  return (
    <div className={`ppt-editor ${theme} ${className}`}>
      <div className="editor-layout">
        {/* Top Toolbar */}
        <div className="editor-toolbar">
          <Toolbar />
        </div>

        {/* Main Content Area */}
        <div className="editor-content">
          {/* Left Sidebar */}
          <div className="editor-sidebar-left">
            <Sidebar />
          </div>

          {/* Slides Panel */}
          <div className="editor-slides">
            <SlidePanel
              slides={slides}
              currentSlideId={currentSlide?.id}
              onSlideSelect={(slideId: string) => {
                const slideIndex = slides.findIndex(
                  (slide) => slide.id === slideId
                );
                if (slideIndex !== -1) safeSetCurrentSlideIndex(slideIndex);
              }}
              onSlideAdd={() => safeAddSlide()}
              onSlideDelete={(slideId: string) => {
                const slideIndex = slides.findIndex(
                  (slide) => slide.id === slideId
                );
                if (slideIndex !== -1) safeDeleteSlide(slideIndex);
              }}
              onSlideDuplicate={(slideId: string) => {
                const slideIndex = slides.findIndex(
                  (slide) => slide.id === slideId
                );
                if (slideIndex !== -1) safeDuplicateSlide(slideIndex);
              }}
              onSlideReorder={(fromIndex: number, toIndex: number) => {
                safeReorderSlides(fromIndex, toIndex);
              }}
              onSlideUpdate={(slideId: string, updates: Partial<any>) => {
                const slideIndex = slides.findIndex(
                  (slide) => slide.id === slideId
                );
                if (slideIndex !== -1) safeUpdateSlide(slideIndex, updates);
              }}
            />
          </div>

          {/* Canvas Area */}
          <div className="editor-canvas">
            <Canvas />
          </div>

          {/* Right Properties Panel */}
          <div className="editor-sidebar-right">
            <PropertiesPanel
              selectedElements={selectedElements}
              onUpdate={(elementId: string, updates: Partial<any>) => {
                safeUpdateElement(elementId, updates);
              }}
              onBulkUpdate={(elementIds: string[], updates: Partial<any>) => {
                elementIds.forEach((elementId) => {
                  safeUpdateElement(elementId, updates);
                });
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const PPTEditor: React.FC<PPTEditorProps> = ({
  config,
  eventHandlers,
  className = "",
  theme = "light",
}) => {
  return (
    <EditorProvider config={config} eventHandlers={eventHandlers}>
      <PPTEditorInner className={className} theme={theme} />
    </EditorProvider>
  );
};

PPTEditor.displayName = "PPTEditor";
