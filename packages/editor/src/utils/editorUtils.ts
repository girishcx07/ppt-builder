import { nanoid } from "nanoid";
import {
  Presentation,
  Slide,
  SlideElement,
  Position,
  Size,
  TextElement,
  ImageElement,
  ShapeElement,
  Point,
  ShapeType,
  Theme,
} from "@ppt-builder/types";
import { ElementType } from "@ppt-builder/types";
import type { SelectionBounds } from "../types/canvas";

export const DEFAULT_CANVAS: Size = { width: 1920, height: 1080 };

/**
 * Create a new presentation with default settings
 */
export const createDefaultSlide = (slideNumber: number): Slide => ({
  id: nanoid(),
  title: `Slide ${slideNumber}`,
  elements: [],
  background: { type: "color", value: "#ffffff" },
  size: { ...DEFAULT_CANVAS }, // <-- provide size
  order: slideNumber,
  notes: "",
});

export const createDefaultPresentation = (title = "New Presentation"): Presentation => {
  const defaultSlide = createDefaultSlide(1);
  const defaultTheme: Theme = {
    id: nanoid(),
    name: "Default Theme",
    colors: {
      primary: "#2563eb",
      secondary: "#64748b",
      border: "#e2e8f0",
      accent: "#8b5cf6",
      background: "#ffffff",
      surface: "#f8fafc",
      text: "#1e293b",
      textSecondary: "#64748b",
    },
    fonts: { heading: "Inter", body: "Inter", monospace: "Monaco" },
    spacing: { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 },
  };

  return {
    id: nanoid(),
    title,
    slides: [defaultSlide],
    theme: defaultTheme,
    created: new Date(),
    updated: new Date(),
    author: "Anonymous",
    version: 1,
  };
};

export const createTextElement = (
  position: Position,
  text = "New Text",
  size?: Partial<Size>
): TextElement => ({
  id: nanoid(),
  type: ElementType.Text,
  position,
  size: { width: size?.width ?? 200, height: size?.height ?? 50 },
  rotation: 0,
  zIndex: 0,
  locked: false,
  visible: true,
  opacity: 1,
  content: text,
  fontSize: 16,
  fontFamily: "Inter",
  fontWeight: "normal",
  fontStyle: "normal",
  color: "#1e293b",
  align: "left",
  lineHeight: 1.2,
});

export const createImageElement = (
  position: Position,
  src: string,
  size?: Partial<Size>
): ImageElement => ({
  id: nanoid(),
  type: ElementType.Image,
  position,
  size: { width: size?.width ?? 200, height: size?.height ?? 150 },
  rotation: 0,
  zIndex: 0,
  locked: false,
  visible: true,
  opacity: 1,
  src,
  alt: "",
  fit: "cover",
});

export const createShapeElement = (
  position: Position,
  shapeType: ShapeType = ShapeType.Rectangle,
  size?: Partial<Size>
): ShapeElement => ({
  id: nanoid(),
  type: ElementType.Shape,
  position,
  size: { width: size?.width ?? 100, height: size?.height ?? 100 },
  rotation: 0,
  zIndex: 0,
  locked: false,
  visible: true,
  opacity: 1,
  shapeType,
  fill: "#3b82f6",
  stroke: "none",
  strokeWidth: 0,
  cornerRadius: 0,
});

/**
 * Clone an element with a new ID
 */
export const cloneElement = (
  element: SlideElement,
  offset: Position = { x: 20, y: 20 }
): SlideElement => {
  // structured clone to preserve types (JSON approach ok for simple serializable props)
  const cloned = JSON.parse(JSON.stringify(element)) as SlideElement;
  cloned.id = nanoid();
  cloned.position = {
    x: (cloned.position?.x ?? 0) + offset.x,
    y: (cloned.position?.y ?? 0) + offset.y,
  };
  return cloned;
};

/**
 * Clone a slide with new IDs for slide and all elements
 */
export const cloneSlide = (slide: Slide, newTitle?: string): Slide => {
  const cloned: Slide = {
    ...slide,
    id: nanoid(),
    title: newTitle ?? `${slide.title} (Copy)`,
    elements: slide.elements.map((element) => ({
      ...element,
      id: nanoid(),
    })),
  };
  return cloned;
};

/**
 * Get element by ID from a slide
 */
export const getElementById = (
  slide: Slide,
  elementId: string
): SlideElement | undefined => {
  return slide.elements.find((el) => el.id === elementId);
};

/**
 * Get elements by type from a slide
 */
export const getElementsByType = (
  slide: Slide,
  elementType: ElementType
): SlideElement[] => {
  return slide.elements.filter((el) => el.type === elementType);
};

/**
 * Update element in slide (image)
 */
export const updateImageElement = (
  slide: Slide,
  elementId: string,
  updates: Partial<ImageElement>
): Slide => {
  return {
    ...slide,
    elements: slide.elements.map((el) =>
      el.id === elementId && el.type === "image"
        ? ({ ...el, ...updates } as SlideElement)
        : el
    ),
  };
};

/**
 * Remove element from slide
 */
export const removeElementFromSlide = (
  slide: Slide,
  elementId: string
): Slide => {
  return {
    ...slide,
    elements: slide.elements.filter((el) => el.id !== elementId),
  };
};

/**
 * Reorder element in slide (change z-index)
 */
export const reorderElement = (
  slide: Slide,
  elementId: string,
  direction: "forward" | "backward" | "front" | "back"
): Slide => {
  const elements = [...slide.elements];
  const elementIndex = elements.findIndex((el) => el.id === elementId);

  if (elementIndex === -1) return slide;

  const element = elements[elementIndex];
  if (!element) return slide;

  switch (direction) {
    case "front":
      element.zIndex = Math.max(...elements.map((el) => el.zIndex ?? 0)) + 1;
      break;
    case "back":
      element.zIndex = Math.min(...elements.map((el) => el.zIndex ?? 0)) - 1;
      break;
    case "forward":
      element.zIndex = (element.zIndex ?? 0) + 1;
      break;
    case "backward":
      element.zIndex = (element.zIndex ?? 0) - 1;
      break;
  }

  return {
    ...slide,
    elements,
  };
};

/**
 * Align elements relative to each other
 */
export const alignElements = (
  elements: SlideElement[],
  alignment: "left" | "center" | "right" | "top" | "middle" | "bottom"
): SlideElement[] => {
  if (elements.length < 2) return elements;

  const bounds = elements.map((el) => ({
    element: el,
    left: el.position.x,
    right: el.position.x + el.size.width,
    top: el.position.y,
    bottom: el.position.y + el.size.height,
    centerX: el.position.x + el.size.width / 2,
    centerY: el.position.y + el.size.height / 2,
  }));

  let targetValue: number;

  switch (alignment) {
    case "left":
      targetValue = Math.min(...bounds.map((b) => b.left));
      return elements.map((el) => {
        return { ...el, position: { ...el.position, x: targetValue } };
      });

    case "right":
      targetValue = Math.max(...bounds.map((b) => b.right));
      return elements.map((el) => {
        return {
          ...el,
          position: { ...el.position, x: targetValue - el.size.width },
        };
      });

    case "center":
      targetValue =
        (Math.min(...bounds.map((b) => b.left)) +
          Math.max(...bounds.map((b) => b.right))) /
        2;
      return elements.map((el) => {
        return {
          ...el,
          position: { ...el.position, x: targetValue - el.size.width / 2 },
        };
      });

    case "top":
      targetValue = Math.min(...bounds.map((b) => b.top));
      return elements.map((el) => {
        return { ...el, position: { ...el.position, y: targetValue } };
      });

    case "bottom":
      targetValue = Math.max(...bounds.map((b) => b.bottom));
      return elements.map((el) => {
        return {
          ...el,
          position: { ...el.position, y: targetValue - el.size.height },
        };
      });

    case "middle":
      targetValue =
        (Math.min(...bounds.map((b) => b.top)) +
          Math.max(...bounds.map((b) => b.bottom))) /
        2;
      return elements.map((el) => {
        return {
          ...el,
          position: { ...el.position, y: targetValue - el.size.height / 2 },
        };
      });

    default:
      return elements;
  }
};

/**
 * Get rotated corners for an element (used for bounds calculation)
 */
function getRotatedCorners(
  position: Point,
  size: Size,
  rotation: number
): Point[] {
  const { x, y } = position;
  const { width, height } = size;
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const radians = (rotation * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  const corners = [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height },
  ];

  return corners.map((corner) => {
    const dx = corner.x - centerX;
    const dy = corner.y - centerY;
    return {
      x: centerX + dx * cos - dy * sin,
      y: centerY + dx * sin + dy * cos,
    };
  });
}

/**
 * Determine which resize handle is at a given position
 */
export const getHandleAtPosition = (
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

  for (let i = 0; i < handles.length && i < handleTypes.length; i++) {
    const handle = handles[i];
    const handleType = handleTypes[i];

    if (
      handle &&
      handleType &&
      Math.abs(position.x - handle.x) <= tolerance &&
      Math.abs(position.y - handle.y) <= tolerance
    ) {
      return handleType;
    }
  }

  return null;
};

function getResizeHandles(bounds: SelectionBounds): Position[] {
  const { x, y, width, height } = bounds;
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const right = x + width;
  const bottom = y + height;

  return [
    // Corners
    { x, y }, // nw
    { x: right, y }, // ne
    { x: right, y: bottom }, // se
    { x, y: bottom }, // sw
    // Edges
    { x: centerX, y }, // n
    { x: right, y: centerY }, // e
    { x: centerX, y: bottom }, // s
    { x, y: centerY }, // w
  ];
}

/**
 * Distribute elements evenly between first and last (horizontal or vertical)
 */
export const distributeElements = (
  elements: SlideElement[],
  direction: "horizontal" | "vertical"
): SlideElement[] => {
  if (elements.length < 3) return elements;

  const sorted = [...elements].sort((a, b) =>
    direction === "horizontal"
      ? a.position.x - b.position.x
      : a.position.y - b.position.y
  );

  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  if (!first || !last) return elements;

  const totalDistance =
    direction === "horizontal"
      ? last.position.x + last.size.width - first.position.x
      : last.position.y + last.size.height - first.position.y;

  const totalElementSize = sorted.reduce((sum, el) => {
    return sum + (direction === "horizontal" ? el.size.width : el.size.height);
  }, 0);

  const spacing = (totalDistance - totalElementSize) / (sorted.length - 1);

  let currentPosition =
    direction === "horizontal" ? first.position.x : first.position.y;

  return sorted.map((el, index) => {
    if (index === 0 || index === sorted.length - 1) return el;

    const previousElement = sorted[index - 1];
    if (!previousElement) return el;

    const newPosition = { ...el.position };
    if (direction === "horizontal") {
      currentPosition += previousElement.size.width + spacing;
      newPosition.x = currentPosition;
    } else {
      currentPosition += previousElement.size.height + spacing;
      newPosition.y = currentPosition;
    }

    return { ...el, position: newPosition };
  });
};

/**
 * Generate unique element name
 */
export const generateElementName = (slide: Slide, baseType: string): string => {
  const existingNames = slide.elements
    .filter((el) => el.type === baseType)
    .map((_, idx) => `${baseType} ${idx + 1}`);

  let counter = 1;
  while (existingNames.includes(`${baseType} ${counter}`)) {
    counter++;
  }

  return `${baseType} ${counter}`;
};

/**
 * Validate slide element
 */
export const validateElement = (element: SlideElement): string[] => {
  const errors: string[] = [];

  if (!element.id) errors.push("Element must have an ID");
  if (!element.type) errors.push("Element must have a type");
  if (!element.size || element.size.width <= 0)
    errors.push("Element width must be positive");
  if (!element.size || element.size.height <= 0)
    errors.push("Element height must be positive");

  // Type-specific validation
  if (element.type === "text" && !(element as TextElement).content) {
    errors.push("Text element must have content");
  }

  if (element.type === "image" && !(element as ImageElement).src) {
    errors.push("Image element must have src");
  }

  return errors;
};

/**
 * Calculate slide aspect ratio
 */
export const getSlideAspectRatio = (width: number, height: number): number => {
  return width / height;
};

/**
 * Get common aspect ratios for presentations
 */
export const getCommonAspectRatios = (): {
  name: string;
  ratio: number;
  width: number;
  height: number;
}[] => {
  return [
    { name: "16:9 (Widescreen)", ratio: 16 / 9, width: 1920, height: 1080 },
    { name: "4:3 (Standard)", ratio: 4 / 3, width: 1024, height: 768 },
    { name: "16:10 (Widescreen)", ratio: 16 / 10, width: 1440, height: 900 },
    { name: "3:2", ratio: 3 / 2, width: 1350, height: 900 },
  ];
};
