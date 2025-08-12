import React, { useState } from 'react';
import { Plus, Type, Image, Square, Circle, Triangle, ArrowRight, Upload, } from 'lucide-react';

interface SidebarProps {
  onAddElement?: (type: 'text' | 'image' | 'shape', options?: any) => void;
  onFileUpload?: (file: File) => Promise<string>;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onAddElement,
  onFileUpload
}) => {
  const [activeTab, setActiveTab] = useState<'elements' | 'templates' | 'assets'>('elements');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleAddText = () => {
    if (onAddElement) {
      onAddElement('text', { content: 'New Text' });
    }
  };

  const handleAddShape = (shapeType: string) => {
    if (onAddElement) {
      onAddElement('shape', { shapeType });
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFileUpload && onAddElement) {
      try {
        const src = await onFileUpload(file);
        onAddElement('image', { src, alt: file.name });
      } catch (error) {
        console.error('Failed to upload image:', error);
      }
    }
  };

  const tabs = [
    { id: 'elements', label: 'Elements', icon: Plus },
    { id: 'templates', label: 'Templates', icon: Square },
    { id: 'assets', label: 'Assets', icon: Image },
  ] as const;

  const shapes = [
    { type: 'rectangle', label: 'Rectangle', icon: Square },
    { type: 'circle', label: 'Circle', icon: Circle },
    { type: 'triangle', label: 'Triangle', icon: Triangle },
    { type: 'arrow', label: 'Arrow', icon: ArrowRight },
  ];

  if (isCollapsed) {
    return (
      <div className="w-12 h-full bg-gray-50 border-r border-gray-200 flex flex-col items-center py-4">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 hover:bg-gray-200 rounded-md transition-colors"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-64 h-full bg-gray-50 border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Design Panel</h2>
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-1 hover:bg-gray-200 rounded transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center px-3 py-2 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 bg-blue-50 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-4 h-4 mr-1" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'elements' && (
          <div className="space-y-4">
            {/* Text Elements */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Text</h3>
              <button
                onClick={handleAddText}
                className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors flex items-center justify-center text-gray-600 hover:text-blue-600"
              >
                <Type className="w-5 h-5 mr-2" />
                Add Text
              </button>
            </div>

            {/* Image Elements */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Images</h3>
              <div className="space-y-2">
                <label className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors flex items-center justify-center text-gray-600 hover:text-blue-600 cursor-pointer">
                  <Upload className="w-5 h-5 mr-2" />
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                
                <button
                  onClick={() => onAddElement && onAddElement('image', { src: 'https://via.placeholder.com/200x150' })}
                  className="w-full p-3 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors flex items-center justify-center text-gray-600 hover:text-blue-600"
                >
                  <Image className="w-5 h-5 mr-2" />
                  Placeholder Image
                </button>
              </div>
            </div>

            {/* Shape Elements */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Shapes</h3>
              <div className="grid grid-cols-2 gap-2">
                {shapes.map(shape => {
                  const Icon = shape.icon;
                  return (
                    <button
                      key={shape.type}
                      onClick={() => handleAddShape(shape.type)}
                      className="p-3 border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors flex flex-col items-center justify-center text-gray-600 hover:text-blue-600"
                    >
                      <Icon className="w-6 h-6 mb-1" />
                      <span className="text-xs">{shape.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'templates' && (
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-700">Slide Templates</h3>
            <div className="grid grid-cols-1 gap-3">
              {[
                'Title Slide',
                'Content Slide',
                'Two Columns',
                'Image & Text',
                'Full Image',
                'Thank You'
              ].map(template => (
                <button
                  key={template}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors text-left"
                >
                  <div className="w-full h-16 bg-gray-100 rounded mb-2"></div>
                  <span className="text-sm text-gray-700">{template}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'assets' && (
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-700">Media Library</h3>
            <div className="text-sm text-gray-500 text-center py-8">
              <Image className="w-12 h-12 mx-auto mb-2 opacity-50" />
              No assets uploaded yet.
              <br />
              Upload images to see them here.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};