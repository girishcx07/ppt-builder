import { useCallback, useRef } from 'react';
import { useEditor } from '../context/EditorContext';
import type { Position } from '@ppt-builder/types';
import type { DragOperation } from '../types/canvas';

export const useDragAndDrop = () => {
  const { editor, canvas } = useEditor();
  const dragOperation = useRef<DragOperation | null>(null);
  const isDragging = useRef(false);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const position: Position = {
      x: e.clientX,
      y: e.clientY,
    };

    const canvasPosition = canvas.screenToCanvas(position);
    
    // Find element at position
    const currentSlide = editor.state.presentation?.slides[editor.state.currentSlideIndex];
    if (!currentSlide) return;

    const element = currentSlide.elements.find(el => {
      const { position: elPos, size } = el;
      return (
        canvasPosition.x >= elPos.x &&
        canvasPosition.x <= elPos.x + size.width &&
        canvasPosition.y >= elPos.y &&
        canvasPosition.y <= elPos.y + size.height
      );
    });

    if (element && editor.state.selectedElements.includes(element.id)) {
      dragOperation.current = {
        type: 'move',
        elementId: element.id,
        startPosition: canvasPosition,
        currentPosition: canvasPosition,
      };
      
      canvas.startDrag(dragOperation.current);
      isDragging.current = true;
    }
  }, [editor, canvas]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging.current || !dragOperation.current) return;

    const position: Position = {
      x: e.clientX,
      y: e.clientY,
    };

    const canvasPosition = canvas.screenToCanvas(position);
    dragOperation.current.currentPosition = canvasPosition;

    // Calculate delta
    const deltaX = canvasPosition.x - dragOperation.current.startPosition.x;
    const deltaY = canvasPosition.y - dragOperation.current.startPosition.y;

    // Apply snap to grid if enabled
    let finalDeltaX = deltaX;
    let finalDeltaY = deltaY;

    if (editor.state.snapToGrid) {
      const gridSize = editor.config.gridSize;
      finalDeltaX = Math.round(deltaX / gridSize) * gridSize;
      finalDeltaY = Math.round(deltaY / gridSize) * gridSize;
    }

    // Update element positions
    editor.state.selectedElements.forEach(elementId => {
      const currentSlide = editor.state.presentation?.slides[editor.state.currentSlideIndex];
      if (!currentSlide) return;

      const element = currentSlide.elements.find(el => el.id === elementId);
      if (!element) return;

      const newPosition: Position = {
        x: element.position.x + finalDeltaX,
        y: element.position.y + finalDeltaY,
      };

      editor.moveElement(elementId, newPosition);
    });

    canvas.updateDrag(canvasPosition);
  }, [editor, canvas]);

  const handleMouseUp = useCallback(() => {
    if (isDragging.current) {
      canvas.endDrag();
      dragOperation.current = null;
      isDragging.current = false;
    }
  }, [canvas]);

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  };
};