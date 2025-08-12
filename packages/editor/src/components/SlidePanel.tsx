import React, { useState } from 'react';
import { Plus, Trash2, Copy, Eye, EyeOff, Lock, Unlock } from 'lucide-react';
import { Slide,  } from '@ppt-builder/types';

interface SlidePanelProps {
  slides: Slide[];
  currentSlideId?: string;
  onSlideSelect?: (slideId: string) => void;
  onSlideAdd?: () => void;
  onSlideDelete?: (slideId: string) => void;
  onSlideDuplicate?: (slideId: string) => void;
  onSlideReorder?: (fromIndex: number, toIndex: number) => void;
  onSlideUpdate?: (slideId: string, updates: Partial<Slide>) => void;
}

export const SlidePanel: React.FC<SlidePanelProps> = ({
  slides,
  currentSlideId,
  onSlideSelect,
  onSlideAdd,
  onSlideDelete,
  onSlideDuplicate,
  onSlideReorder,
  onSlideUpdate
}) => {
  const [draggedSlide, setDraggedSlide] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleDragStart = (e: React.DragEvent, slideId: string) => {
    setDraggedSlide(slideId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetSlideId: string) => {
    e.preventDefault();
    
    if (draggedSlide && draggedSlide !== targetSlideId && onSlideReorder) {
      const fromIndex = slides.findIndex(s => s.id === draggedSlide);
      const toIndex = slides.findIndex(s => s.id === targetSlideId);
      
      if (fromIndex !== -1 && toIndex !== -1) {
        onSlideReorder(fromIndex, toIndex);
      }
    }
    
    setDraggedSlide(null);
  };

  const generateThumbnail = (slide: Slide) => {
    // Simple thumbnail generation based on background and element count
    const bgColor = slide.background?.type === 'color' ? slide.background.value : '#ffffff';
    const elementCount = slide.elements.length;
    
    return (
      <div 
        className="w-full h-16 rounded border"
        style={{ 
          backgroundColor: bgColor,
          // background: slide.background?.type === 'gradient' ? slide.background.colors : ["#ffffff"],
        }}
      >
        <div className="p-1 text-xs text-gray-600 h-full flex items-center justify-center">
          {elementCount > 0 ? (
            <div className="space-y-0.5">
              {Array.from({ length: Math.min(elementCount, 3) }).map((_, i) => (
                <div key={i} className="w-8 h-1 bg-gray-400 rounded" />
              ))}
              {elementCount > 3 && <div className="text-center">+{elementCount - 3}</div>}
            </div>
          ) : (
            <div className="text-gray-400">Empty</div>
          )}
        </div>
      </div>
    );
  };

  if (isCollapsed) {
    return (
      <div className="w-12 h-full bg-white border-l border-gray-200 flex flex-col items-center py-4">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors mb-4"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
        
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            onClick={() => onSlideSelect && onSlideSelect(slide.id)}
            className={`w-8 h-6 mb-1 rounded text-xs font-medium transition-colors ${
              currentSlideId === slide.id
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {index + 1}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="w-64 h-full bg-white border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Slides</h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={onSlideAdd}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
            title="Add Slide"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Slides List */}
      <div className="flex-1 overflow-y-auto p-2">
        {slides.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="mb-4">
              <svg className="w-12 h-12 mx-auto opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-sm">No slides yet</p>
            <button
              onClick={onSlideAdd}
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm"
            >
              Create First Slide
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {slides.map((slide, index) => (
              <div
                key={slide.id}
                draggable
                onDragStart={(e) => handleDragStart(e, slide.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, slide.id)}
                className={`group relative border-2 rounded-lg p-3 cursor-pointer transition-all ${
                  currentSlideId === slide.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                } ${draggedSlide === slide.id ? 'opacity-50' : ''}`}
                onClick={() => onSlideSelect && onSlideSelect(slide.id)}
              >
                {/* Slide Number */}
                <div className="absolute -top-2 -left-2 w-6 h-6 bg-gray-600 text-white text-xs rounded-full flex items-center justify-center font-medium">
                  {index + 1}
                </div>

                {/* Slide Thumbnail */}
                <div className="mb-2">
                  {slide.thumbnailUrl ? (
                    <img
                      src={slide.thumbnailUrl}
                      alt={slide.title}
                      className="w-full h-16 object-cover rounded border"
                    />
                  ) : (
                    generateThumbnail(slide)
                  )}
                </div>

                {/* Slide Title */}
                <div className="text-sm font-medium text-gray-800 truncate mb-1">
                  {slide.title}
                </div>

                {/* Slide Stats */}
                <div className="text-xs text-gray-500 flex items-center justify-between">
                  <span>{slide.elements.length} elements</span>
                  <div className="flex items-center space-x-1">
                    {slide.notes && (
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                      </svg>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="flex space-x-1 bg-white rounded border shadow-sm p-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSlideDuplicate && onSlideDuplicate(slide.id);
                      }}
                      className="p-1 hover:bg-gray-100 rounded text-gray-600"
                      title="Duplicate"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Are you sure you want to delete this slide?')) {
                          onSlideDelete && onSlideDelete(slide.id);
                        }
                      }}
                      className="p-1 hover:bg-red-100 rounded text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Drag Handle */}
                <div className="absolute left-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 p-4">
        <div className="text-xs text-gray-500 text-center">
          {slides.length} slide{slides.length !== 1 ? 's' : ''} total
        </div>
      </div>
    </div>
  );
};