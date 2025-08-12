import React, { useRef, useEffect, useCallback } from "react";
import { useEditor } from "../context/EditorContext";
import { ElementRenderer } from "./ElementRenderer";
import { SelectionOverlay } from "./SelectionOverlay";
import { Grid } from "./Grid";
import { Rulers } from "./Rulers";
import { useDragAndDrop } from "../hooks/useDragAndDrop";
import { useCanvasEvents } from "../hooks/useCanvasEvents";
import type { Position } from "@ppt-builder/types";

export interface CanvasProps {
  className?: string;
}

export const Canvas: React.FC<CanvasProps> = ({ className = "" }) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const { editor, canvas } = useEditor();
  const { handleMouseDown, handleMouseMove, handleMouseUp } = useDragAndDrop();
  const { handleKeyDown, handleWheel } = useCanvasEvents();

  const currentSlide =
    editor.state.presentation?.slides?.[editor.state.currentSlideIndex ?? 0] ??
    null;

  const canvasSize = editor.state.canvasSize ?? { width: 1920, height: 1080 };
  const selectedElements = editor.state.selectedElements ?? [];
  const scale = canvas.state?.scale ?? 1;
  const panOffset = canvas.state?.panOffset ?? { x: 0, y: 0 };
  const gridSize = editor.state?.config?.gridSize ?? 20;

  const findElementAtPosition = useCallback(
    (position: Position) => {
      if (!currentSlide?.elements) return null;

      for (let i = currentSlide.elements.length - 1; i >= 0; i--) {
        const element = currentSlide.elements[i];
        if (!element) continue;

        const { position: elementPos, size } = element;
        if (
          position.x >= elementPos.x &&
          position.x <= elementPos.x + size.width &&
          position.y >= elementPos.y &&
          position.y <= elementPos.y + size.height
        ) {
          return element;
        }
      }
      return null;
    },
    [currentSlide]
  );

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const position: Position = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };

      const canvasPosition = canvas.screenToCanvas
        ? canvas.screenToCanvas(position)
        : position;

      const clickedElement = findElementAtPosition(canvasPosition);

      if (clickedElement) {
        const isMultiSelect = e.ctrlKey || e.metaKey;
        editor.selectElement(clickedElement.id, isMultiSelect);
      } else {
        editor.clearSelection();
      }
    },
    [canvas, editor, findElementAtPosition]
  );

  useEffect(() => {
    const handleKeyDownGlobal = (e: KeyboardEvent) => {
      if (!canvasRef.current?.contains(document.activeElement)) return;
      handleKeyDown(e);
    };

    document.addEventListener("keydown", handleKeyDownGlobal);
    return () => document.removeEventListener("keydown", handleKeyDownGlobal);
  }, [handleKeyDown]);

  useEffect(() => {
    if (canvasRef.current && canvas.state?.cursor) {
      canvasRef.current.style.cursor = canvas.state.cursor;
    }
  }, [canvas.state?.cursor]);

  if (!currentSlide) {
    return (
      <div className={`canvas-container ${className}`}>
        <div className="canvas-empty">
          <p>No slide selected</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`canvas-container ${className}`}>
      {editor.state.rulers && (
        <Rulers
          canvasHeight={canvasSize.height}
          canvasWidth={canvasSize.width}
          zoom={scale}
        />
      )}

      <div
        ref={canvasRef}
        className="canvas"
        style={{
          transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${scale})`,
          transformOrigin: "0 0",
        }}
        onClick={handleCanvasClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onWheel={handleWheel}
        tabIndex={0}
      >
        {editor.state.gridEnabled && (
          <Grid
            canvasWidth={canvasSize.width}
            canvasHeight={canvasSize.height}
            size={gridSize}
            enabled={editor.state.gridEnabled}
          />
        )}

        <div
          className="slide-background"
          style={{
            width: canvasSize.width,
            height: canvasSize.height,
            backgroundColor:
              currentSlide.background?.type === "color"
                ? currentSlide.background.value
                : "#ffffff",
            backgroundImage:
              currentSlide.background?.type === "image"
                ? `url(${currentSlide.background?.src})`
                : undefined,
            backgroundSize:
              currentSlide.background?.type === "image" ? "cover" : undefined,
          }}
        />

        {currentSlide.elements?.map((element) => (
          <ElementRenderer
            key={element.id}
            element={element}
            isSelected={selectedElements.includes(element.id)}
            onSelect={(id, multi) => editor.selectElement(id, multi)}
          />
        ))}

        <SelectionOverlay isMultiSelection={selectedElements.length > 1} />
      </div>

      <div className="canvas-controls">
        <button
          onClick={() => canvas.setScale?.(scale * 1.2)}
          className="zoom-in"
          disabled={!canvas.setScale}
        >
          Zoom In
        </button>
        <span className="zoom-level">{Math.round(scale * 100)}%</span>
        <button
          onClick={() => canvas.setScale?.(scale / 1.2)}
          className="zoom-out"
          disabled={!canvas.setScale}
        >
          Zoom Out
        </button>
        <button
          onClick={() => canvas.resetTransform?.()}
          className="reset-zoom"
          disabled={!canvas.resetTransform}
        >
          Reset
        </button>
        <button
          onClick={() => canvas.fitToScreen?.()}
          className="fit-screen"
          disabled={!canvas.fitToScreen}
        >
          Fit to Screen
        </button>
      </div>
    </div>
  );
};
