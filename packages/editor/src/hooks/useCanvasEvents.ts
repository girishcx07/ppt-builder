import { useCallback } from 'react';
import { useEditor } from '../context/EditorContext';

export const useCanvasEvents = () => {
  const { editor, canvas } = useEditor();

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Handle canvas-specific keyboard events
    switch (e.key) {
      case 'Space':
        if (!e.repeat) {
          e.preventDefault();
          canvas.setCursor('grab');
        }
        break;
    }
  }, [canvas]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();

    if (e.ctrlKey || e.metaKey) {
      // Zoom
      const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
      const newZoom = editor.state.zoom * zoomFactor;
      editor.setZoom(newZoom);
    } else {
      // Pan
      const deltaX = e.deltaX;
      const deltaY = e.deltaY;
      
      const newOffset = {
        x: canvas.state.panOffset.x - deltaX,
        y: canvas.state.panOffset.y - deltaY,
      };
      
      canvas.setPanOffset(newOffset);
    }
  }, [editor, canvas]);

  return {
    handleKeyDown,
    handleWheel,
  };
};