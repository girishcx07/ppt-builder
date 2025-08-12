import { EventEmitter } from 'eventemitter3';
import { v4 as uuid } from 'uuid';
import { Slide, SlideElement,  Point, Size, ElementChangeEvent } from '@ppt-builder/types';
import { BackgroundValue } from '@ppt-builder/types';

export class SlideManager extends EventEmitter {
  private slide: Slide;

  constructor(slide?: Partial<Slide>) {
    super();
    this.slide = this.createSlide(slide);
  }

  private createSlide(data?: Partial<Slide>): Slide {
    return {
      id: data?.id || uuid(),
      title: data?.title || 'Untitled Slide',
      elements: data?.elements || [],
      background: data?.background,
      thumbnailUrl: data?.thumbnailUrl,
      order: data?.order || 0,
      notes: data?.notes,
      size: data?.size || { width: 1280, height: 720 }, // Keep size required to avoid downstream issues
    };
  }

  getSlide(): Slide {
    return { ...this.slide };
  }

  updateSlide(updates: Partial<Slide>): void {
    const previous = { ...this.slide };
    this.slide = { ...this.slide, ...updates };
    this.emit('slide:updated', { current: this.slide, previous, changes: updates });
  }

  addElement(element: Partial<SlideElement>): SlideElement {
    const newElement: SlideElement = {
      id: element.id || uuid(),
      type: element.type || 'text',
      position: element.position || { x: 0, y: 0 },
      size: element.size || { width: 100, height: 50 },
      rotation: element.rotation || 0,
      zIndex: element.zIndex || this.slide.elements.length,
      locked: element.locked || false,
      visible: element.visible !== undefined ? element.visible : true,
      opacity: element.opacity !== undefined ? element.opacity : 1,
      ...element,
    } as SlideElement;

    this.slide.elements.push(newElement);
    this.emit('element:added', { element: newElement });
    return newElement;
  }

  removeElement(elementId: string): boolean {
    const elementIndex = this.slide.elements.findIndex(e => e.id === elementId);
    if (elementIndex === -1) return false;

    const removedElement = this.slide.elements[elementIndex];
    this.slide.elements.splice(elementIndex, 1);
    this.emit('element:removed', { element: removedElement });
    return true;
  }

  // FIX: updateElement - Added proper type assertion for previous state
  updateElement(elementId: string, updates: Partial<SlideElement>): boolean {
    const elementIndex = this.slide.elements.findIndex(e => e.id === elementId);
    if (elementIndex === -1) return false;

    // Get the current element and ensure it's typed as SlideElement
    const currentElement = this.slide.elements[elementIndex];
    const previous = { ...currentElement } as SlideElement; // Type assertion to ensure it's SlideElement

    // Update the element
    this.slide.elements[elementIndex] = {
      ...currentElement,
      ...updates,
    } as SlideElement;

    const event: ElementChangeEvent = {
      elementId,
      changes: updates,
      previousState: previous, // Now properly typed as SlideElement
    };
    
    this.emit('element:updated', event);
    return true;
  }

  moveElement(elementId: string, position: Point): boolean {
    return this.updateElement(elementId, { position });
  }

  resizeElement(elementId: string, size: Size): boolean {
    return this.updateElement(elementId, { size });
  }

  rotateElement(elementId: string, rotation: number): boolean {
    return this.updateElement(elementId, { rotation });
  }

  duplicateElement(elementId: string): SlideElement | null {
    const element = this.slide.elements.find(e => e.id === elementId);
    if (!element) return null;

    const duplicate = {
      ...element,
      id: uuid(),
      position: {
        x: element.position.x + 20,
        y: element.position.y + 20,
      },
    };

    return this.addElement(duplicate);
  }

  getElement(elementId: string): SlideElement | null {
    return this.slide.elements.find(e => e.id === elementId) || null;
  }

  getElements(): SlideElement[] {
    return [...this.slide.elements];
  }

  getElementsInBounds(bounds: { x: number; y: number; width: number; height: number }): SlideElement[] {
    return this.slide.elements.filter(element => {
      const elementBounds = {
        left: element.position.x,
        top: element.position.y,
        right: element.position.x + element.size.width,
        bottom: element.position.y + element.size.height,
      };

      const selectionBounds = {
        left: bounds.x,
        top: bounds.y,
        right: bounds.x + bounds.width,
        bottom: bounds.y + bounds.height,
      };

      return !(elementBounds.right < selectionBounds.left ||
               elementBounds.left > selectionBounds.right ||
               elementBounds.bottom < selectionBounds.top ||
               elementBounds.top > selectionBounds.bottom);
    });
  }

  setBackground(background: BackgroundValue): void {
    this.updateSlide({ background });
  }

  clearBackground(): void {
    this.updateSlide({ background: undefined });
  }

  clear(): void {
    this.slide.elements = [];
    this.emit('slide:cleared');
  }

  clone(): SlideManager {
    return new SlideManager(this.slide);
  }

  toJSON(): Slide {
    return this.getSlide();
  }

  // Additional helper method for type-safe element updates with validation
  updateElementSafe(elementId: string, updates: Partial<SlideElement>): boolean {
    const elementIndex = this.slide.elements.findIndex(e => e.id === elementId);
    if (elementIndex === -1) return false;

    const currentElement = this.slide.elements[elementIndex];
    
    // Validate that the current element exists and is properly typed
    if (!currentElement || !this.isValidSlideElement(currentElement)) {
      return false;
    }

    const previous: SlideElement = { ...currentElement };
    const updatedElement = { ...currentElement, ...updates };

    // Validate the updated element
    if (!this.isValidSlideElement(updatedElement)) {
      return false;
    }

    this.slide.elements[elementIndex] = updatedElement;

    const event: ElementChangeEvent = {
      elementId,
      changes: updates,
      previousState: previous,
    };
    
    this.emit('element:updated', event);
    return true;
  }

  // Helper method to validate SlideElement structure
  private isValidSlideElement(element: any): element is SlideElement {
    return element && 
           typeof element.id === 'string' &&
           typeof element.type === 'string' &&
           element.position && 
           typeof element.position.x === 'number' &&
           typeof element.position.y === 'number' &&
           element.size &&
           typeof element.size.width === 'number' &&
           typeof element.size.height === 'number' &&
           typeof element.rotation === 'number' &&
           typeof element.zIndex === 'number' &&
           typeof element.locked === 'boolean' &&
           typeof element.visible === 'boolean' &&
           typeof element.opacity === 'number';
  }
}