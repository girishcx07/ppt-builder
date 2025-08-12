import { EventEmitter } from 'eventemitter3';
import { v4 as uuid } from 'uuid';
import { Presentation, Slide, Theme, SlideChangeEvent } from '@ppt-builder/types';

export class PresentationManager extends EventEmitter {
  private presentation: Presentation;

  constructor(presentation?: Partial<Presentation>) {
    super();
    this.presentation = this.createPresentation(presentation);
  }

  private createPresentation(data?: Partial<Presentation>): Presentation {
    const now = new Date();
    return {
      id: data?.id || uuid(),
      title: data?.title || 'Untitled Presentation',
      description: data?.description,
      slides: data?.slides || [],
      theme: data?.theme || this.getDefaultTheme(),
      thumbnail: data?.thumbnail,
      created: data?.created || now,
      updated: now,
      author: data?.author || 'Unknown',
      version: data?.version || 1,
    };
  }

  getPresentation(): Presentation {
    return { ...this.presentation };
  }

  updatePresentation(updates: Partial<Presentation>): void {
    const previous = { ...this.presentation };
    this.presentation = {
      ...this.presentation,
      ...updates,
      updated: new Date(),
      version: this.presentation.version + 1,
    };
    
    this.emit('presentation:updated', {
      current: this.presentation,
      previous,
      changes: updates,
    });
  }

  addSlide(slide?: Partial<Slide>, index?: number): Slide {
    const newSlide: Slide = {
      id: slide?.id || uuid(),
      title: slide?.title || `Slide ${this.presentation.slides.length + 1}`,
      elements: slide?.elements || [],
      background: slide?.background,
      thumbnailUrl: slide?.thumbnailUrl,
      order: slide?.order || this.presentation.slides.length,
      notes: slide?.notes,
      size: slide?.size || { width: 1280, height: 720 },
    };

    if (index !== undefined && index >= 0 && index <= this.presentation.slides.length) {
      this.presentation.slides.splice(index, 0, newSlide);
      this.reorderSlides();
    } else {
      this.presentation.slides.push(newSlide);
    }

    this.updatePresentation({ slides: this.presentation.slides });
    this.emit('slide:added', { slide: newSlide, index: index || this.presentation.slides.length - 1 });
    
    return newSlide;
  }

  removeSlide(slideId: string): boolean {
    const slideIndex = this.presentation.slides.findIndex(s => s.id === slideId);
    if (slideIndex === -1) return false;

    const removedSlide = this.presentation.slides[slideIndex];
    this.presentation.slides.splice(slideIndex, 1);
    this.reorderSlides();
    
    this.updatePresentation({ slides: this.presentation.slides });
    this.emit('slide:removed', { slide: removedSlide, index: slideIndex });
    
    return true;
  }

  // FIX 1: updateSlide - Added proper type assertion
  updateSlide(slideId: string, updates: Partial<Slide>): boolean {
    const slideIndex = this.presentation.slides.findIndex(s => s.id === slideId);
    if (slideIndex === -1) return false;

    const currentSlide = this.presentation.slides[slideIndex];
    const previous = { ...currentSlide } as Slide; // Type assertion to ensure it's treated as Slide
    
    // Merge updates with existing slide, ensuring all required properties are preserved
    this.presentation.slides[slideIndex] = {
      ...currentSlide,
      ...updates,
    } as Slide; // Type assertion since we know currentSlide has all required properties

    this.updatePresentation({ slides: this.presentation.slides });
    
    const event: SlideChangeEvent = {
      slideId,
      changes: updates,
      previousState: previous,
    };
    
    this.emit('slide:updated', event);
    return true;
  }

  // FIX 2: moveSlide - Added proper undefined check
  moveSlide(fromIndex: number, toIndex: number): boolean {
    if (fromIndex < 0 || fromIndex >= this.presentation.slides.length ||
        toIndex < 0 || toIndex >= this.presentation.slides.length) {
      return false;
    }

    const slideToMove = this.presentation.slides[fromIndex];
    if (!slideToMove) {
      return false; // Additional safety check for undefined slide
    }

    const [slide] = this.presentation.slides.splice(fromIndex, 1);
    if (!slide) {
      return false; // Another safety check after splice
    }

    this.presentation.slides.splice(toIndex, 0, slide);
    this.reorderSlides();
    
    this.updatePresentation({ slides: this.presentation.slides });
    this.emit('slide:moved', { slide, fromIndex, toIndex });
    
    return true;
  }

  getSlide(slideId: string): Slide | null {
    return this.presentation.slides.find(s => s.id === slideId) || null;
  }

  getSlides(): Slide[] {
    return [...this.presentation.slides];
  }

  private reorderSlides(): void {
    this.presentation.slides.forEach((slide, index) => {
      slide.order = index;
    });
  }

  // FIX 3: getDefaultTheme - Removed undefined theme.spacing reference
  private getDefaultTheme(): Theme {
    return {
      id: uuid(),
      name: 'Default',
      colors: {
        primary: '#3b82f6',
        secondary: '#6366f1',
        accent: '#8b5cf6',
        background: '#ffffff',
        surface: '#f8fafc',
        text: '#1e293b',
        textSecondary: '#64748b',
        border: '#e5e7eb',
      },
      fonts: {
        heading: 'Inter, sans-serif',
        body: 'Inter, sans-serif',
        monospace: 'Fira Code, monospace',
      },
      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        // Removed the erroneous ...theme.spacing line
      },
    };
  }
}