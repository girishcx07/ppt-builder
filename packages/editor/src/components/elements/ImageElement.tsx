import React, { useState, useRef } from 'react';

// Import types from your types package
interface Point {
  x: number;
  y: number;
}

interface Size {
  width: number;
  height: number;
}

interface BaseElement {
  id: string;
  type: string;
  position: Point;
  size: Size;
  rotation: number;
  zIndex: number;
  locked: boolean;
  visible: boolean;
  opacity: number;
}

interface ImageElement extends BaseElement {
  type: 'image';
  src: string;
  alt: string;
  fit: 'contain' | 'cover' | 'fill' | 'scale-down';
}

interface ImageElementProps {
  element: ImageElement;
  isSelected?: boolean;
  onUpdate?: (id: string, updates: Partial<ImageElement>) => void;
  onSelect?: (id: string, event: React.MouseEvent) => void;
  onDoubleClick?: (id: string) => void;
  onLoad?: (id: string, naturalSize: Size) => void;
}

export const ImageElement: React.FC<ImageElementProps> = ({
  element,
  isSelected = false,
  onUpdate,
  onSelect,
  onDoubleClick,
  onLoad
}) => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const imageRef = useRef<HTMLImageElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onSelect) {
      onSelect(element.id, e);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDoubleClick) {
      onDoubleClick(element.id);
    }
  };

  const handleImageLoad = () => {
    setIsLoading(false);
    setImageError(false);
    
    if (imageRef.current && onLoad) {
      onLoad(element.id, {
        width: imageRef.current.naturalWidth,
        height: imageRef.current.naturalHeight
      });
    }
  };

  const handleImageError = () => {
    setIsLoading(false);
    setImageError(true);
  };

  const elementStyle: React.CSSProperties = {
    position: 'absolute',
    left: element.position.x,
    top: element.position.y,
    width: element.size.width,
    height: element.size.height,
    transform: `rotate(${element.rotation}deg)`,
    zIndex: element.zIndex,
    opacity: element.visible ? element.opacity : 0,
    pointerEvents: element.locked ? 'none' : 'auto',
    cursor: 'pointer',
    border: isSelected ? '2px solid #2563eb' : 'none',
    borderRadius: '4px',
    overflow: 'hidden',
  };

  const imageStyle: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: element.fit,
    display: 'block',
  };

  if (imageError) {
    return (
      <div
        style={elementStyle}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
        className={`flex items-center justify-center bg-gray-100 ${
          isSelected ? 'ring-2 ring-blue-500' : ''
        }`}
      >
        <div className="text-center text-gray-500">
          <div className="mb-2">
            <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" 
              />
            </svg>
          </div>
          <div className="text-xs">Image not found</div>
          <div className="text-xs text-gray-400 mt-1">Double-click to change</div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        style={elementStyle}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
        className={`flex items-center justify-center bg-gray-100 animate-pulse ${
          isSelected ? 'ring-2 ring-blue-500' : ''
        }`}
      >
        <div className="text-center text-gray-400">
          <div className="mb-2">
            <svg className="w-8 h-8 mx-auto animate-spin" fill="none" viewBox="0 0 24 24">
              <circle 
                className="opacity-25" 
                cx="12" 
                cy="12" 
                r="10" 
                stroke="currentColor" 
                strokeWidth="4"
              />
              <path 
                className="opacity-75" 
                fill="currentColor" 
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
          <div className="text-xs">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={elementStyle}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      className={`${isSelected ? 'ring-2 ring-blue-500' : ''}`}
    >
      <img
        ref={imageRef}
        src={element.src}
        alt={element.alt}
        style={imageStyle}
        onLoad={handleImageLoad}
        onError={handleImageError}
        draggable={false}
      />
      
      {/* Image overlay for better selection */}
      <div 
        className="absolute inset-0 bg-transparent"
        style={{ pointerEvents: element.locked ? 'none' : 'auto' }}
      />
    </div>
  );
};

// Image properties panel component
interface ImagePropertiesPanelProps {
  element: ImageElement;
  onUpdate: (updates: Partial<ImageElement>) => void;
  onFileUpload?: (file: File) => Promise<string>;
}

export const ImagePropertiesPanel: React.FC<ImagePropertiesPanelProps> = ({
  element,
  onUpdate,
  onFileUpload
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFileUpload) {
      try {
        const newSrc = await onFileUpload(file);
        onUpdate({ src: newSrc, alt: file.name });
      } catch (error) {
        console.error('Failed to upload image:', error);
      }
    }
  };

  const handleUrlChange = (url: string) => {
    onUpdate({ src: url });
  };

  return (
    <div className="space-y-4 p-4 bg-white border rounded-lg">
      <h3 className="text-lg font-semibold">Image Properties</h3>
      
      {/* Image Source */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Image Source
        </label>
        <div className="space-y-2">
          <input
            type="url"
            value={element.src}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="Enter image URL..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <div className="text-center text-gray-500">or</div>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Upload Image
          </button>
          
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </div>

      {/* Alt Text */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Alt Text
        </label>
        <input
          type="text"
          value={element.alt}
          onChange={(e) => onUpdate({ alt: e.target.value })}
          placeholder="Describe the image..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Object Fit */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Image Fit
        </label>
        <select
          value={element.fit}
          onChange={(e) => onUpdate({ fit: e.target.value as ImageElement['fit'] })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="cover">Cover (crop to fill)</option>
          <option value="contain">Contain (fit within bounds)</option>
          <option value="fill">Fill (stretch to fit)</option>
          <option value="scale-down">Scale Down (contain but don't upscale)</option>
        </select>
      </div>

      {/* Image Info */}
      <div className="pt-4 border-t">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Image Info</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <div>Size: {element.size.width} × {element.size.height}px</div>
          <div>Position: ({element.position.x}, {element.position.y})</div>
          <div>Rotation: {element.rotation}°</div>
          <div>Opacity: {Math.round(element.opacity * 100)}%</div>
        </div>
      </div>
    </div>
  );
};