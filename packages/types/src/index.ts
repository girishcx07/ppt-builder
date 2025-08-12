export interface Point {
  x: number;
  y: number;
}
export interface Size {
  width: number;
  height: number;
}
export interface Bounds extends Point, Size {}

/* ElementType and ShapeType as enums so usage is consistent across repo */
export enum ElementType {
  Text = "text",
  Image = "image",
  Shape = "shape",
  Chart = "chart",
  Video = "video",
}

export enum ShapeType {
  Rectangle = "rectangle",
  Circle = "circle",
  Triangle = "triangle",
  Line = "line",
  Arrow = "arrow",
}

/* Generic BaseElement so specific elements pin the type */
export interface BaseElement<T extends ElementType = ElementType> {
  id: string;
  type: T;
  position: Point;
  size: Size;
  rotation: number;
  zIndex: number;
  locked: boolean;
  visible: boolean;
  opacity: number;
  metadata?: Record<string, any>;
}

/* Specific elements */
export interface TextElement extends BaseElement<ElementType.Text> {
  content: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: "normal" | "bold" | "lighter";
  fontStyle: "normal" | "italic";
  color: string;
  align: "left" | "center" | "right" | "justify";
  lineHeight: number;
}

export interface ImageElement extends BaseElement<ElementType.Image> {
  src: string;
  alt: string;
  fit: "contain" | "cover" | "fill" | "scale-down";
}

export interface ShapeElement extends BaseElement<ElementType.Shape> {
  shapeType: ShapeType;
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius?: number;
}

export type SlideElement = TextElement | ImageElement | ShapeElement;

/* Selection bounds */
export interface SelectionBounds {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

/* Background shape with size required for your canvas logic */
export type BackgroundValue =
  | { type: "color"; value: string; opacity?: number }
  | { type: "gradient"; colors: string[]; direction?: string; opacity?: number }
  | { type: "image"; src: string; fit?: "cover" | "contain"; opacity?: number };

/* Slide includes size now (makes canvas code easier) */
export interface Slide {
  id: string;
  title: string;
  elements: SlideElement[];
  background?: BackgroundValue;
  size: Size; // <--- keep this required to avoid 50+ downstream fixes
  thumbnailUrl?: string;
  order: number;
  notes?: string;
}

/* Theme & Presentation*/
export interface Theme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    border: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
  };
  fonts: { heading: string; body: string; monospace: string };
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number };
}

export interface Presentation {
  id: string;
  title: string;
  description?: string;
  slides: Slide[];
  theme: Theme;
  thumbnail?: string;
  created: Date;
  updated: Date;
  author: string;
  version: number;
}

/* Editor helper types */
export interface Position {
  x: number;
  y: number;
}

// Animation Types
export interface Animation {
  id: string;
  category: "entrance" | "exit" | "emphasis" | "path";
  name: string;
  duration: number;
  delay: number;
  easing: string;
  direction?: string;
  loop?: boolean;
  iterationCount?: number;
}

export interface Transition {
  type: "fade" | "slide" | "zoom" | "flip" | "cube";
  duration: number;
  easing: string;
  direction?: "left" | "right" | "up" | "down";
}

// Editor Types
export interface EditorState {
  selectedElementIds: string[];
  clipboard: SlideElement[];
  history: HistoryEntry[];
  historyIndex: number;
  zoom: number;
  canvasSize: Size;
  gridEnabled: boolean;
  snapToGrid: boolean;
  rulers: boolean;
}

export interface HistoryEntry<T = any> {
  id: string;
  action: string;
  timestamp: Date;
  data: T;
}

// Events
export interface ElementChangeEvent {
  elementId: string;
  changes: Partial<SlideElement>;
  previousState: SlideElement;
}

export interface SlideChangeEvent {
  slideId: string;
  changes: Partial<Slide>;
  previousState: Slide;
}

// Export Types
export interface ExportOptions {
  format: "pdf" | "pptx" | "png" | "jpg";
  quality?: number;
  resolution?: "low" | "medium" | "high";
  includeNotes?: boolean;
  slideRange?: {
    start: number;
    end: number;
  };
}
