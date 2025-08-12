import { useEffect } from "react";
import { useEditor } from "../context/EditorContext";

export const useKeyboardShortcuts = () => {
  const { editor, history } = useEditor();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;
      const isShift = e.shiftKey;

      // Prevent default browser shortcuts
      if (isCtrl) {
        switch (e.key.toLowerCase()) {
          case "z":
            e.preventDefault();
            if (isShift) {
              history.redo();
            } else {
              history.undo();
            }
            break;
          case "y":
            e.preventDefault();
            history.redo();
            break;
          case "c":
            e.preventDefault();
            if (editor.state.selectedElements.length > 0) {
              editor.copyElements(editor.state.selectedElements);
            }
            break;
          case "v":
            e.preventDefault();
            editor.pasteElements();
            break;
          case "x":
            e.preventDefault();
            if (editor.state.selectedElements.length > 0) {
              editor.copyElements(editor.state.selectedElements);
              editor.state.selectedElements.forEach((id) =>
                editor.deleteElement(id)
              );
            }
            break;
          case "d":
            if (
              editor &&
              editor.state.selectedElements.length === 1 &&
              editor.state.selectedElements[0]
            ) {
              e.preventDefault();
              editor.duplicateElement(editor.state.selectedElements[0]);
            }

            break;
          case "a":
            e.preventDefault();
            const presentation = editor.state.presentation;
            const slide =
              presentation?.slides?.[editor.state.currentSlideIndex];

            if (slide) {
              const allElementIds = slide.elements.map((el) => el.id);
              editor.selectElements(allElementIds);
            }

            break;
          case "s":
            e.preventDefault();
            editor.savePresentation();
            break;
          case "n":
            e.preventDefault();
            if (isShift) {
              editor.createPresentation("New Presentation");
            } else {
              editor.addSlide();
            }
            break;
          case "g":
            e.preventDefault();
            editor.toggleGrid();
            break;
          case "r":
            e.preventDefault();
            editor.toggleRulers();
            break;
        }
      }

      // Non-Ctrl shortcuts
      switch (e.key) {
        case "Delete":
        case "Backspace":
          e.preventDefault();
          editor.state.selectedElements.forEach((id) =>
            editor.deleteElement(id)
          );
          break;
        case "Escape":
          e.preventDefault();
          editor.clearSelection();
          if (editor.state.isPlaying) {
            editor.stopPlayback();
          }
          break;
        case "F5":
          e.preventDefault();
          editor.startPlayback();
          break;
        case "ArrowLeft":
          if (isCtrl) {
            e.preventDefault();
            const newIndex = Math.max(0, editor.state.currentSlideIndex - 1);
            editor.setCurrentSlide(newIndex);
          } else if (editor.state.selectedElements.length > 0) {
            e.preventDefault();
            moveSelectedElements(-1, 0);
          }
          break;
        case "ArrowRight":
          if (isCtrl && editor.state.presentation) {
            e.preventDefault();
            const newIndex = Math.min(
              editor.state.presentation.slides.length - 1,
              editor.state.currentSlideIndex + 1
            );
            editor.setCurrentSlide(newIndex);
          } else if (editor.state.selectedElements.length > 0) {
            e.preventDefault();
            moveSelectedElements(1, 0);
          }
          break;
        case "ArrowUp":
          if (editor.state.selectedElements.length > 0) {
            e.preventDefault();
            moveSelectedElements(0, -1);
          }
          break;
        case "ArrowDown":
          if (editor.state.selectedElements.length > 0) {
            e.preventDefault();
            moveSelectedElements(0, 1);
          }
          break;
        case "+":
        case "=":
          if (isCtrl) {
            e.preventDefault();
            editor.setZoom(editor.state.zoom * 1.2);
          }
          break;
        case "-":
          if (isCtrl) {
            e.preventDefault();
            editor.setZoom(editor.state.zoom / 1.2);
          }
          break;
        case "0":
          if (isCtrl) {
            e.preventDefault();
            editor.resetZoom();
          }
          break;
      }
    };

    const moveSelectedElements = (deltaX: number, deltaY: number) => {
      const step = editor.state.snapToGrid ? editor?.config.gridSize : 1;

      editor.state.selectedElements.forEach((id) => {
        const currentSlide =
          editor.state.presentation?.slides[editor.state.currentSlideIndex];
        if (!currentSlide) return;

        const element = currentSlide.elements.find((el) => el.id === id);
        if (!element) return;

        const newPosition = {
          x: element.position.x + deltaX * step,
          y: element.position.y + deltaY * step,
        };

        editor.moveElement(id, newPosition);
      });
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [editor, history]);

  return null;
};
