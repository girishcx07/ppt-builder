import React, { createContext, useContext, useRef, useEffect, ReactNode } from 'react';
import { useCanvasStore } from '../store/canvasStore';
import { useEditor } from '../context/EditorContext';
import type { Position, Size } from '@ppt-builder/types';
import type { CanvasActions, GridConfig, RulerConfig } from '../types/canvas';

interface CanvasContextValue {
  canvasRef: React.RefObject<HTMLDivElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  actions: Pick<ReturnType<typeof useCanvasStore.getState>, keyof CanvasActions>;
  state: Omit<ReturnType<typeof useCanvasStore.getState>, keyof CanvasActions>;
  gridConfig: GridConfig;
  rulerConfig: RulerConfig;
  getCanvasSize: () => Size;
  getVisibleBounds: () => { x: number; y: number; width: number; height: number };
  isElementVisible: (elementId: string) => boolean;
  centerElement: (elementId: string) => void;
  centerCanvas: () => void;
}


const CanvasContext = createContext<CanvasContextValue | null>(null);

export interface CanvasProviderProps {
  children: ReactNode;
  gridConfig?: Partial<GridConfig>;
  rulerConfig?: Partial<RulerConfig>;
}

const defaultGridConfig: GridConfig = {
  enabled: true,
  size: 20,
  color: '#e2e8f0',
  opacity: 0.5,
  snapEnabled: true,
  snapTolerance: 10,
};

const defaultRulerConfig: RulerConfig = {
  enabled: false,
  unit: 'px',
  color: '#64748b',
  backgroundColor: '#f8fafc',
  height: 20,
};

export const CanvasProvider: React.FC<CanvasProviderProps> = ({
  children,
  gridConfig: customGridConfig,
  rulerConfig: customRulerConfig,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasStore = useCanvasStore();
  const { editor } = useEditor();

  const gridConfig = { ...defaultGridConfig, ...customGridConfig };
  const rulerConfig = { ...defaultRulerConfig, ...customRulerConfig };

  // Get canvas dimensions
  const getCanvasSize = (): Size => {
    if (!canvasRef.current) {
      return { width: 0, height: 0 };
    }
    
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
    };
  };

  // Get visible canvas bounds
  const getVisibleBounds = () => {
    if (!containerRef.current) {
      return { x: 0, y: 0, width: 0, height: 0 };
    }

    const containerRect = containerRef.current.getBoundingClientRect();
    const { scale, panOffset } = canvasStore;

    return {
      x: -panOffset.x / scale,
      y: -panOffset.y / scale,
      width: containerRect.width / scale,
      height: containerRect.height / scale,
    };
  };

  // Check if element is visible in current viewport
  const isElementVisible = (elementId: string): boolean => {
    const currentSlide = editor.state.presentation?.slides[editor.state.currentSlideIndex];
    if (!currentSlide) return false;

    const element = currentSlide.elements.find(el => el.id === elementId);
    if (!element) return false;

    const bounds = getVisibleBounds();
    const { position, size } = element;

    return !(
      position.x + size.width < bounds.x ||
      position.x > bounds.x + bounds.width ||
      position.y + size.height < bounds.y ||
      position.y > bounds.y + bounds.height
    );
  };

  // Center element in viewport
  const centerElement = (elementId: string) => {
    const currentSlide = editor.state.presentation?.slides[editor.state.currentSlideIndex];
    if (!currentSlide || !containerRef.current) return;

    const element = currentSlide.elements.find(el => el.id === elementId);
    if (!element) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const { scale } = canvasStore;

    // Calculate center position
    const elementCenterX = element.position.x + element.size.width / 2;
    const elementCenterY = element.position.y + element.size.height / 2;

    const newPanOffset = {
      x: containerRect.width / 2 - elementCenterX * scale,
      y: containerRect.height / 2 - elementCenterY * scale,
    };

    canvasStore.setPanOffset(newPanOffset);
  };

  // Center canvas (fit to slide)
  const centerCanvas = () => {
    if (!containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const slideSize = editor.state.presentation?.slides[editor.state.currentSlideIndex || 0]?.size || { width: 1920, height: 1080 };

    // Calculate scale to fit slide in container with padding
    const padding = 50;
    const scaleX = (containerRect.width - padding * 2) / slideSize.width;
    const scaleY = (containerRect.height - padding * 2) / slideSize.height;
    const scale = Math.min(scaleX, scaleY, 1); // Don't scale up beyond 100%

    // Center the slide
    const scaledWidth = slideSize.width * scale;
    const scaledHeight = slideSize.height * scale;

    const panOffset = {
      x: (containerRect.width - scaledWidth) / 2,
      y: (containerRect.height - scaledHeight) / 2,
    };

    canvasStore.setScale(scale);
    canvasStore.setPanOffset(panOffset);
  };

  // Auto-center on first load
  useEffect(() => {
    const timer = setTimeout(() => {
      if (containerRef.current) {
        centerCanvas();
      }
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      // Optionally re-center or adjust view on resize
      if (canvasStore.scale < 0.5) {
        centerCanvas();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const contextValue: CanvasContextValue = {
    canvasRef,
    containerRef,
    actions: canvasStore,
    state: canvasStore,
    gridConfig,
    rulerConfig,
    getCanvasSize,
    getVisibleBounds,
    isElementVisible,
    centerElement,
    centerCanvas,
  };

  return (
    <CanvasContext.Provider value={contextValue}>
      {children}
    </CanvasContext.Provider>
  );
};

export const useCanvas = (): CanvasContextValue => {
  const context = useContext(CanvasContext);
  if (!context) {
    throw new Error('useCanvas must be used within a CanvasProvider');
  }
  return context;
};