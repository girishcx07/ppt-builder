import React, { useState, useRef, useEffect } from 'react';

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

interface TextElement extends BaseElement {
  type: 'text';
  content: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: 'normal' | 'bold' | 'lighter';
  fontStyle: 'normal' | 'italic';
  color: string;
  align: 'left' | 'center' | 'right' | 'justify';
  lineHeight: number;
}

interface TextElementProps {
  element: TextElement;
  isSelected?: boolean;
  isEditing?: boolean;
  onUpdate?: (id: string, updates: Partial<TextElement>) => void;
  onSelect?: (id: string, event: React.MouseEvent) => void;
  onDoubleClick?: (id: string) => void;
  onEditComplete?: (id: string, content: string) => void;
}

export const TextElement: React.FC<TextElementProps> = ({
  element,
  isSelected = false,
  isEditing = false,
  onUpdate,
  onSelect,
  onDoubleClick,
  onEditComplete
}) => {
  const [editContent, setEditContent] = useState(element.content);
  const textRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEditComplete();
    } else if (e.key === 'Escape') {
      setEditContent(element.content);
      handleEditComplete();
    }
  };

  const handleEditComplete = () => {
    if (onEditComplete) {
      onEditComplete(element.id, editContent);
    }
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
    fontSize: element.fontSize,
    fontFamily: element.fontFamily,
    fontWeight: element.fontWeight,
    fontStyle: element.fontStyle,
    color: element.color,
    textAlign: element.align,
    lineHeight: element.lineHeight,
    cursor: isEditing ? 'text' : 'pointer',
    userSelect: isEditing ? 'text' : 'none',
    overflow: 'hidden',
    wordWrap: 'break-word',
    border: isSelected ? '2px solid #2563eb' : 'none',
    outline: 'none',
  };

  if (isEditing) {
    return (
      <textarea
        ref={inputRef}
        style={{
          ...elementStyle,
          background: 'transparent',
          border: '2px solid #2563eb',
          resize: 'none',
          padding: '2px',
          cursor: 'text',
          userSelect: 'text'
        }}
        value={editContent}
        onChange={(e) => setEditContent(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleEditComplete}
      />
    );
  }

  return (
    <div
      ref={textRef}
      style={elementStyle}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      className={`select-none ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
    >
      {element.content || 'Double-click to edit'}
    </div>
  );
};

// Text formatting toolbar component
interface TextFormattingToolbarProps {
  element: TextElement;
  onUpdate: (updates: Partial<TextElement>) => void;
}

export const TextFormattingToolbar: React.FC<TextFormattingToolbarProps> = ({
  element,
  onUpdate
}) => {
  const fontSizes = [8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 60, 72];
  const fontFamilies = [
    'Arial, sans-serif',
    'Times New Roman, serif',
    'Courier New, monospace',
    'Helvetica, sans-serif',
    'Georgia, serif',
    'Verdana, sans-serif',
    'Inter, sans-serif'
  ];

  return (
    <div className="flex flex-wrap gap-2 p-3 bg-white border rounded-lg shadow-lg">
      {/* Font Size */}
      <select
        value={element.fontSize}
        onChange={(e) => onUpdate({ fontSize: parseInt(e.target.value) })}
        className="px-2 py-1 border rounded text-sm"
      >
        {fontSizes.map(size => (
          <option key={size} value={size}>{size}px</option>
        ))}
      </select>

      {/* Font Family */}
      <select
        value={element.fontFamily}
        onChange={(e) => onUpdate({ fontFamily: e.target.value })}
        className="px-2 py-1 border rounded text-sm min-w-32"
      >
        {fontFamilies.map(font => (
          <option key={font} value={font}>
            {font.split(',')[0]}
          </option>
        ))}
      </select>

      {/* Font Weight */}
      <button
        onClick={() => onUpdate({ 
          fontWeight: element.fontWeight === 'bold' ? 'normal' : 'bold' 
        })}
        className={`px-3 py-1 border rounded text-sm font-bold ${
          element.fontWeight === 'bold' ? 'bg-blue-500 text-white' : 'bg-white'
        }`}
      >
        B
      </button>

      {/* Font Style */}
      <button
        onClick={() => onUpdate({ 
          fontStyle: element.fontStyle === 'italic' ? 'normal' : 'italic' 
        })}
        className={`px-3 py-1 border rounded text-sm italic ${
          element.fontStyle === 'italic' ? 'bg-blue-500 text-white' : 'bg-white'
        }`}
      >
        I
      </button>

      {/* Text Alignment */}
      <div className="flex border rounded overflow-hidden">
        {(['left', 'center', 'right', 'justify'] as const).map(align => (
          <button
            key={align}
            onClick={() => onUpdate({ align })}
            className={`px-3 py-1 text-sm capitalize ${
              element.align === align ? 'bg-blue-500 text-white' : 'bg-white hover:bg-gray-50'
            }`}
          >
            {align}
          </button>
        ))}
      </div>

      {/* Text Color */}
      <input
        type="color"
        value={element.color}
        onChange={(e) => onUpdate({ color: e.target.value })}
        className="w-8 h-8 border rounded cursor-pointer"
        title="Text Color"
      />
    </div>
  );
};