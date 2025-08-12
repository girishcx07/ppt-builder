import type { Position, Size, SlideElement } from "@ppt-builder/types";
import type {
  CanvasTransform,
  SelectionBounds,
  ViewportBounds,
} from "../types/canvas";


/**
 * Convert screen coordinates to canvas coordinates
 */

export const screenToCanvas = (screen: Position, scale: number, panOffset: Position): Position => ({
  x: (screen.x - panOffset.x) / scale,
  y: (screen.y - panOffset.y) / scale,
});


/**
 * Convert canvas coordinates to screen coordinates
 */
export const canvasToScreen = (canvasPos: Position, scale: number, panOffset: Position): Position => ({
  x: canvasPos.x * scale + panOffset.x,
  y: canvasPos.y * scale + panOffset.y,
});

/**
 * Calculate distance between two points
 */
export const distance = (p1: Position, p2: Position): number => {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
};

/**
 * Snap position to grid
 */
export function snapToGrid(position: Position, gridSize: number): Position {
  return {
    x: Math.round(position.x / gridSize) * gridSize,
    y: Math.round(position.y / gridSize) * gridSize,
  };
}

/**
 * Check if a point is inside a rectangle
 */
export const pointInRect = (
  point: Position,
  rect: { x: number; y: number; width: number; height: number }
): boolean => {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
};

/**
 * Check if two rectangles intersect
 */
export const rectsIntersect = (
  rect1: { x: number; y: number; width: number; height: number },
  rect2: { x: number; y: number; width: number; height: number }
): boolean => {
  return !(
    rect1.x + rect1.width < rect2.x ||
    rect2.x + rect2.width < rect1.x ||
    rect1.y + rect1.height < rect2.y ||
    rect2.y + rect2.height < rect1.y
  );
};

/**
 * Calculate bounds of multiple elements
 */
export const calculateBounds = (elements: SlideElement[]): SelectionBounds | null => {
  if (!elements || elements.length === 0) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  elements.forEach(el => {
    const { position, size, rotation } = el;
    if (!position || !size) return;
    if (!rotation) {
      minX = Math.min(minX, position.x);
      minY = Math.min(minY, position.y);
      maxX = Math.max(maxX, position.x + size.width);
      maxY = Math.max(maxY, position.y + size.height);
    } else {
      const corners = getRotatedCorners(position, size, rotation);
      corners.forEach(c => {
        minX = Math.min(minX, c.x);
        minY = Math.min(minY, c.y);
        maxX = Math.max(maxX, c.x);
        maxY = Math.max(maxY, c.y);
      });
    }
  });

  const first = elements[0];
  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
    rotation: elements.length === 1 ? first?.rotation ?? 0 : 0,
  };
};

/**
 * Get corners of a rotated rectangle
 */
export const getRotatedCorners = (position: Position, size: Size, rotation = 0): Position[] => {
  const cx = position.x + size.width / 2;
  const cy = position.y + size.height / 2;
  const corners = [
    { x: position.x, y: position.y },
    { x: position.x + size.width, y: position.y },
    { x: position.x + size.width, y: position.y + size.height },
    { x: position.x, y: position.y + size.height },
  ];
  const rad = (rotation * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  return corners.map(c => {
    const dx = c.x - cx, dy = c.y - cy;
    return { x: cx + dx * cos - dy * sin, y: cy + dx * sin + dy * cos };
  });
};

/**
 * Check if element is visible in viewport
 */
export const isElementVisible = (
  element: SlideElement,
  viewport: ViewportBounds
): boolean => {
  const { position, size } = element;

  return !(
    position.x + size.width < viewport.left ||
    position.x > viewport.right ||
    position.y + size.height < viewport.top ||
    position.y > viewport.bottom
  );
};

/**
 * Clamp value between min and max
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Linear interpolation between two values
 */
export const lerp = (start: number, end: number, factor: number): number => {
  return start + (end - start) * factor;
};

/**
 * Calculate optimal zoom to fit content in viewport
 */
export const calculateFitZoom = (
  contentSize: Size,
  viewportSize: Size,
  padding: number = 50
): number => {
  const availableWidth = viewportSize.width - padding * 2;
  const availableHeight = viewportSize.height - padding * 2;

  const scaleX = availableWidth / contentSize.width;
  const scaleY = availableHeight / contentSize.height;

  return Math.min(scaleX, scaleY, 1); // Don't scale up beyond 100%
};

/**
 * Calculate the bounding box for a set of positions.
 */
export function calculateBoundingBox(
  positions: Position[]
): SelectionBounds | null {
  if (!positions.length) return null;

  const xs = positions.map((p) => p.x);
  const ys = positions.map((p) => p.y);

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

/**
 * Check if a point is within given bounds.
 */
export function isPointInBounds(
  point: Position,
  bounds: SelectionBounds | null
): boolean {
  if (!bounds) return false;
  return (
    point.x >= bounds.x &&
    point.x <= bounds.x + bounds.width &&
    point.y >= bounds.y &&
    point.y <= bounds.y + bounds.height
  );
}

/**
 * Apply a canvas transform (pan + scale) to a position.
 */
export function applyTransform(
  position: Position,
  transform: CanvasTransform
): Position {
  return {
    x: (position.x + transform.x) * transform.scale,
    y: (position.y + transform.y) * transform.scale,
  };
}

/**
 * Reverse a canvas transform (from screen to canvas coordinates).
 */
export function reverseTransform(
  position: Position,
  transform: CanvasTransform
): Position {
  return {
    x: position.x / transform.scale - transform.x,
    y: position.y / transform.scale - transform.y,
  };
}

/**
 * Calculate the center point of given bounds.
 */
export function getBoundsCenter(bounds: SelectionBounds): Position {
  return {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  };
}

/**
 * Get center position of an element
 */
export function getElementCenter(position: Position, size: Size): Position {
  return {
    x: position.x + size.width / 2,
    y: position.y + size.height / 2,
  };
}

/**
 * Rotate a point around another point
 */
export const rotatePoint = (
  point: Position,
  center: Position,
  angle: number
): Position => {
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const dx = point.x - center.x;
  const dy = point.y - center.y;

  return {
    x: center.x + dx * cos - dy * sin,
    y: center.y + dx * sin + dy * cos,
  };
};

/**
 * Calculate resize handles positions for an element
 */
export const getResizeHandles = (bounds: SelectionBounds): Position[] => {
  const { x, y, width, height } = bounds;

  return [
    // Corners
    { x, y }, // top-left
    { x: x + width, y }, // top-right
    { x: x + width, y: y + height }, // bottom-right
    { x, y: y + height }, // bottom-left
    // Edges
    { x: x + width / 2, y }, // top
    { x: x + width, y: y + height / 2 }, // right
    { x: x + width / 2, y: y + height }, // bottom
    { x, y: y + height / 2 }, // left
  ];
};

/**
 * Determine which resize handle is at a given position
 */
export const getHandleAtPositionAlt = (
  position: Position,
  bounds: SelectionBounds,
  handleSize: number = 8
): string | null => {
  const handles = getResizeHandles(bounds);
  const tolerance = handleSize / 2;

  const handleTypes = [
    "nw",
    "ne",
    "se",
    "sw", // corners
    "n",
    "e",
    "s",
    "w", // edges
  ];

  // Using forEach with index - TypeScript friendly
  for (const [index, handle] of handles.entries()) {
    const handleType = handleTypes[index];

    if (
      handleType &&
      Math.abs(position.x - handle.x) <= tolerance &&
      Math.abs(position.y - handle.y) <= tolerance
    ) {
      return handleType;
    }
  }

  return null;
};

/**
 * Calculate new bounds after resize operation
 */
export const calculateResizedBounds = (
  originalBounds: SelectionBounds,
  handleType: string,
  delta: Position,
  maintainAspectRatio: boolean = false
): SelectionBounds => {
  const { x, y, width, height } = originalBounds;
  let newBounds = { ...originalBounds };

  const aspectRatio = width / height;

  switch (handleType) {
    case "nw": // top-left
      if (maintainAspectRatio) {
        const newWidth = width - delta.x;
        const newHeight = newWidth / aspectRatio;
        newBounds = {
          ...newBounds,
          x: x + delta.x,
          y: y + (height - newHeight),
          width: newWidth,
          height: newHeight,
        };
      } else {
        newBounds = {
          ...newBounds,
          x: x + delta.x,
          y: y + delta.y,
          width: width - delta.x,
          height: height - delta.y,
        };
      }
      break;
    case "ne": // top-right
      if (maintainAspectRatio) {
        const newWidth = width + delta.x;
        const newHeight = newWidth / aspectRatio;
        newBounds = {
          ...newBounds,
          y: y + (height - newHeight),
          width: newWidth,
          height: newHeight,
        };
      } else {
        newBounds = {
          ...newBounds,
          y: y + delta.y,
          width: width + delta.x,
          height: height - delta.y,
        };
      }
      break;
    case "se": // bottom-right
      if (maintainAspectRatio) {
        const newWidth = width + delta.x;
        const newHeight = newWidth / aspectRatio;
        newBounds = {
          ...newBounds,
          width: newWidth,
          height: newHeight,
        };
      } else {
        newBounds = {
          ...newBounds,
          width: width + delta.x,
          height: height + delta.y,
        };
      }
      break;
    case "sw": // bottom-left
      if (maintainAspectRatio) {
        const newWidth = width - delta.x;
        const newHeight = newWidth / aspectRatio;
        newBounds = {
          ...newBounds,
          x: x + delta.x,
          width: newWidth,
          height: newHeight,
        };
      } else {
        newBounds = {
          ...newBounds,
          x: x + delta.x,
          width: width - delta.x,
          height: height + delta.y,
        };
      }
      break;
    case "n": // top
      newBounds = {
        ...newBounds,
        y: y + delta.y,
        height: height - delta.y,
      };
      break;
    case "e": // right
      newBounds = {
        ...newBounds,
        width: width + delta.x,
      };
      break;
    case "s": // bottom
      newBounds = {
        ...newBounds,
        height: height + delta.y,
      };
      break;
    case "w": // left
      newBounds = {
        ...newBounds,
        x: x + delta.x,
        width: width - delta.x,
      };
      break;
  }

  // Ensure minimum size
  newBounds.width = Math.max(newBounds.width, 10);
  newBounds.height = Math.max(newBounds.height, 10);

  return newBounds;
};

/**
 * Get cursor style for resize handle
 */
export const getCursorForHandle = (handleType: string): string => {
  switch (handleType) {
    case "nw":
    case "se":
      return "nw-resize";
    case "ne":
    case "sw":
      return "ne-resize";
    case "n":
    case "s":
      return "n-resize";
    case "e":
    case "w":
      return "e-resize";
    default:
      return "default";
  }
};

/**
 * Calculates the center point of selection bounds
 */
export function getBoundCenter(bounds: SelectionBounds): Position {
  return {
    x: bounds.x + bounds.width / 2,
    y: bounds.y + bounds.height / 2,
  };
}

/**
 * Calculates distance between two points
 */
export function getDistance(a: Position, b: Position): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Checks if two bounds boxes intersect
 */
export function doBoundsIntersect(
  a: SelectionBounds,
  b: SelectionBounds
): boolean {
  return !(
    a.x > b.x + b.width ||
    a.x + a.width < b.x ||
    a.y > b.y + b.height ||
    a.y + a.height < b.y
  );
}
