import { v4 as uuid } from 'uuid';
import { 
  SlideElement, 
  TextElement, 
  ImageElement, 
  ShapeElement, 
  Point, 
  Size, 
  ElementType
} from '@ppt-builder/types';
import { ShapeType } from '@ppt-builder/types';

export class ElementFactory {
  static createTextElement(options: Partial<TextElement> = {}): TextElement {
    return {
      id: options.id || uuid(),
      type: ElementType.Text,
      position: options.position || { x: 100, y: 100 },
      size: options.size || { width: 200, height: 50 },
      rotation: options.rotation || 0,
      zIndex: options.zIndex || 0,
      locked: options.locked || false,
      visible: options.visible !== undefined ? options.visible : true,
      opacity: options.opacity !== undefined ? options.opacity : 1,
      content: options.content || 'Enter text here',
      fontSize: options.fontSize || 16,
      fontFamily: options.fontFamily || 'Inter, sans-serif',
      fontWeight: options.fontWeight || 'normal',
      fontStyle: options.fontStyle || 'normal',
      color: options.color || '#1e293b',
      align: options.align || 'left',
      lineHeight: options.lineHeight || 1.2,
    };
  }

  static createImageElement(options: Partial<ImageElement> = {}): ImageElement {
    return {
      id: options.id || uuid(),
      type: ElementType.Image,
      position: options.position || { x: 100, y: 100 },
      size: options.size || { width: 300, height: 200 },
      rotation: options.rotation || 0,
      zIndex: options.zIndex || 0,
      locked: options.locked || false,
      visible: options.visible !== undefined ? options.visible : true,
      opacity: options.opacity !== undefined ? options.opacity : 1,
      src: options.src || '',
      alt: options.alt || '',
      fit: options.fit || 'contain',
    };
  }

  static createShapeElement(options: Partial<ShapeElement> = {}): ShapeElement {
    return {
      id: options.id || uuid(),
      type: ElementType.Shape,
      position: options.position || { x: 100, y: 100 },
      size: options.size || { width: 100, height: 100 },
      rotation: options.rotation || 0,
      zIndex: options.zIndex || 0,
      locked: options.locked || false,
      visible: options.visible !== undefined ? options.visible : true,
      opacity: options.opacity !== undefined ? options.opacity : 1,
      shapeType: options.shapeType || ShapeType.Rectangle,
      fill: options.fill || '#3b82f6',
      stroke: options.stroke || '#1e293b',
      strokeWidth: options.strokeWidth || 1,
      cornerRadius: options.cornerRadius,
    };
  }
}

export class ElementUtils {
  static getBounds(element: SlideElement): { x: number; y: number; width: number; height: number } {
    return {
      x: element.position.x,
      y: element.position.y,
      width: element.size.width,
      height: element.size.height,
    };
  }

  static getCenter(element: SlideElement): Point {
    return {
      x: element.position.x + element.size.width / 2,
      y: element.position.y + element.size.height / 2,
    };
  }

  static isPointInElement(point: Point, element: SlideElement): boolean {
    const bounds = this.getBounds(element);
    return (
      point.x >= bounds.x &&
      point.x <= bounds.x + bounds.width &&
      point.y >= bounds.y &&
      point.y <= bounds.y + bounds.height
    );
  }

  static translateElement(element: SlideElement, delta: Point): SlideElement {
    return {
      ...element,
      position: {
        x: element.position.x + delta.x,
        y: element.position.y + delta.y,
      },
    };
  }

  static scaleElement(element: SlideElement, scale: number, origin?: Point): SlideElement {
    const center = origin || this.getCenter(element);
    const newSize: Size = {
      width: element.size.width * scale,
      height: element.size.height * scale,
    };
    
    const newPosition: Point = {
      x: center.x - newSize.width / 2,
      y: center.y - newSize.height / 2,
    };

    return {
      ...element,
      position: newPosition,
      size: newSize,
    };
  }

  static snapToGrid(position: Point, gridSize: number = 10): Point {
    return {
      x: Math.round(position.x / gridSize) * gridSize,
      y: Math.round(position.y / gridSize) * gridSize,
    };
  }

  static constrainToCanvas(element: SlideElement, canvasSize: Size): SlideElement {
    const position = { ...element.position };
    const size = element.size;

    position.x = Math.max(0, Math.min(position.x, canvasSize.width - size.width));
    position.y = Math.max(0, Math.min(position.y, canvasSize.height - size.height));

    return {
      ...element,
      position,
    };
  }
}