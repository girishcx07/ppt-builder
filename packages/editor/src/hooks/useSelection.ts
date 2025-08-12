import { useCallback, useMemo } from "react";
import { useEditor } from "../context/EditorContext";
import type { SlideElement, Position, Size } from "@ppt-builder/types";
import type { SelectionBounds } from "../types/canvas";

export interface SelectionInfo {
  selectedElements: SlideElement[];
  selectedIds: string[];
  selectionBounds: SelectionBounds | null;
  hasSelection: boolean;
  isSingleSelection: boolean;
  isMultiSelection: boolean;
}

export interface SelectionActions {
  selectElement: (id: string, multi?: boolean) => void;
  selectElements: (ids: string[]) => void;
  selectAll: () => void;
  clearSelection: () => void;
  toggleSelection: (id: string) => void;
  selectByBounds: (bounds: SelectionBounds) => void;
  selectByType: (elementType: string) => void;
  invertSelection: () => void;
  selectNext: () => void;
  selectPrevious: () => void;
}

export const useSelection = () => {
  const { editor } = useEditor();

  const currentSlide =
    editor.state.presentation?.slides[editor.state.currentSlideIndex];

  // Selection info
  const selectionInfo: SelectionInfo = useMemo(() => {
    const selectedIds = editor.state.selectedElements;
    const selectedElements =
      currentSlide?.elements.filter((el) => selectedIds.includes(el.id)) || [];

    let selectionBounds: SelectionBounds | null = null;

    if (selectedElements.length > 0) {
      // Calculate combined bounds of all selected elements
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;

      selectedElements.forEach((element) => {
        const { position, size, rotation = 0 } = element;

        if (rotation === 0) {
          // Simple case: no rotation
          minX = Math.min(minX, position.x);
          minY = Math.min(minY, position.y);
          maxX = Math.max(maxX, position.x + size.width);
          maxY = Math.max(maxY, position.y + size.height);
        } else {
          // Complex case: calculate rotated bounds
          const centerX = position.x + size.width / 2;
          const centerY = position.y + size.height / 2;

          const corners = [
            { x: position.x, y: position.y },
            { x: position.x + size.width, y: position.y },
            { x: position.x + size.width, y: position.y + size.height },
            { x: position.x, y: position.y + size.height },
          ];

          const rad = (rotation * Math.PI) / 180;
          const cos = Math.cos(rad);
          const sin = Math.sin(rad);

          corners.forEach((corner) => {
            const dx = corner.x - centerX;
            const dy = corner.y - centerY;
            const rotatedX = centerX + dx * cos - dy * sin;
            const rotatedY = centerY + dx * sin + dy * cos;

            minX = Math.min(minX, rotatedX);
            minY = Math.min(minY, rotatedY);
            maxX = Math.max(maxX, rotatedX);
            maxY = Math.max(maxY, rotatedY);
          });
        }
      });

      selectionBounds = {
        x: minX,
        y: minY,
        width: maxX - minX,
        height: maxY - minY,
        rotation:
          selectedElements.length === 1 && selectedElements[0]
            ? selectedElements[0].rotation
            : 0,
      };
    }

    return {
      selectedElements,
      selectedIds,
      selectionBounds,
      hasSelection: selectedElements.length > 0,
      isSingleSelection: selectedElements.length === 1,
      isMultiSelection: selectedElements.length > 1,
    };
  }, [editor.state.selectedElements, currentSlide?.elements]);

  // Selection actions
  const selectElement = useCallback(
    (id: string, multi = false) => {
      editor.selectElement(id, multi);
    },
    [editor]
  );

  const selectElements = useCallback(
    (ids: string[]) => {
      editor.selectElements(ids);
    },
    [editor]
  );

  const selectAll = useCallback(() => {
    if (!currentSlide) return;
    const allIds = currentSlide.elements.map((el) => el.id);
    editor.selectElements(allIds);
  }, [editor, currentSlide]);

  const clearSelection = useCallback(() => {
    editor.clearSelection();
  }, [editor]);

  const toggleSelection = useCallback(
    (id: string) => {
      const isSelected = editor.state.selectedElements.includes(id);
      if (isSelected) {
        const newSelection = editor.state.selectedElements.filter(
          (selectedId) => selectedId !== id
        );
        editor.selectElements(newSelection);
      } else {
        editor.selectElement(id, true);
      }
    },
    [editor]
  );

  const selectByBounds = useCallback(
    (bounds: SelectionBounds) => {
      if (!currentSlide) return;

      const elementsInBounds = currentSlide.elements.filter((element) => {
        const { position, size } = element;

        // Check if element overlaps with selection bounds
        return !(
          position.x + size.width < bounds.x ||
          position.x > bounds.x + bounds.width ||
          position.y + size.height < bounds.y ||
          position.y > bounds.y + bounds.height
        );
      });

      const ids = elementsInBounds.map((el) => el.id);
      editor.selectElements(ids);
    },
    [editor, currentSlide]
  );

  const selectByType = useCallback(
    (elementType: string) => {
      if (!currentSlide) return;

      const elementsOfType = currentSlide.elements.filter(
        (el) => el.type === elementType
      );
      const ids = elementsOfType.map((el) => el.id);
      editor.selectElements(ids);
    },
    [editor, currentSlide]
  );

  const invertSelection = useCallback(() => {
    if (!currentSlide) return;

    const allIds = currentSlide.elements.map((el) => el.id);
    const selectedIds = editor.state.selectedElements;
    const invertedIds = allIds.filter((id) => !selectedIds.includes(id));

    editor.selectElements(invertedIds);
  }, [editor, currentSlide]);

  const selectNext = useCallback(() => {
    if (!currentSlide || currentSlide.elements.length === 0) return;

    const currentSelectedId = editor.state.selectedElements[0];
    const currentIndex = currentSlide.elements.findIndex(
      (el) => el.id === currentSelectedId
    );

    let nextIndex: number;
    if (currentIndex === -1) {
      nextIndex = 0; // Select first element if nothing selected
    } else {
      nextIndex = (currentIndex + 1) % currentSlide.elements.length;
    }

    const nextElement = currentSlide.elements[nextIndex];
    if (nextElement) {
      editor.selectElement(nextElement.id);
    }
  }, [editor, currentSlide]);

  const selectPrevious = useCallback(() => {
    if (!currentSlide || currentSlide.elements.length === 0) return;

    const currentSelectedId = editor.state.selectedElements[0];
    const currentIndex = currentSlide.elements.findIndex(
      (el) => el.id === currentSelectedId
    );

    let prevIndex: number;
    if (currentIndex === -1) {
      prevIndex = currentSlide.elements.length - 1; // Select last element if nothing selected
    } else {
      prevIndex =
        currentIndex === 0
          ? currentSlide.elements.length - 1
          : currentIndex - 1;
    }

    const prevElement = currentSlide.elements[prevIndex];
    if (prevElement) {
      editor.selectElement(prevElement.id);
    }
  }, [editor, currentSlide]);

  const actions: SelectionActions = {
    selectElement,
    selectElements,
    selectAll,
    clearSelection,
    toggleSelection,
    selectByBounds,
    selectByType,
    invertSelection,
    selectNext,
    selectPrevious,
  };

  return {
    ...selectionInfo,
    ...actions,
  };
};
