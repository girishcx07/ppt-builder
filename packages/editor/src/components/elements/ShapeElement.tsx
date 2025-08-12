import React from 'react';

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

type ShapeType = 'rectangle' | 'circle' | 'triangle' | 'line' | 'arrow';

interface ShapeElement extends BaseElement {
  type: 'shape';
  shapeType: ShapeType;
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius?: number;
}

interface ShapeElementProps {
  element: ShapeElement;
  isSelected?: boolean;
  onUpdate?: (id: string, updates: Partial<ShapeElement>) => void;
  onSelect?: (id: string, event: React.MouseEvent) => void;
  onDoubleClick?: (id: string) => void;
}

export const ShapeElement: React.FC<ShapeElementProps> = ({
  element,
  isSelected = false,
  onUpdate,
  onSelect,
  onDoubleClick
}) => {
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

  const containerStyle: React.CSSProperties = {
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
  };

  const renderShape = () => {
    const { width, height } = element.size;
    
    switch (element.shapeType) {
      case 'rectangle':
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: element.fill,
              border: element.strokeWidth > 0 ? `${element.strokeWidth}px solid ${element.stroke}` : 'none',
              borderRadius: element.cornerRadius || 0,
            }}
          />
        );

      case 'circle':
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: element.fill,
              border: element.strokeWidth > 0 ? `${element.strokeWidth}px solid ${element.stroke}` : 'none',
              borderRadius: '50%',
            }}
          />
        );

      case 'triangle':
        return (
          <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
            <polygon
              points={`${width/2},0 ${width},${height} 0,${height}`}
              fill={element.fill}
              stroke={element.stroke}
              strokeWidth={element.strokeWidth}
            />
          </svg>
        );

      case 'line':
        return (
          <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
            <line
              x1="0"
              y1={height/2}
              x2={width}
              y2={height/2}
              stroke={element.stroke || element.fill}
              strokeWidth={element.strokeWidth || 2}
              strokeLinecap="round"
            />
          </svg>
        );

      case 'arrow':
        return (
          <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`}>
            <defs>
              <marker
                id={`arrowhead-${element.id}`}
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 10 3.5, 0 7"
                  fill={element.stroke || element.fill}
                />
              </marker>
            </defs>
            <line
              x1="5"
              y1={height/2}
              x2={width - 5}
              y2={height/2}
              stroke={element.stroke || element.fill}
              strokeWidth={element.strokeWidth || 2}
              strokeLinecap="round"
              markerEnd={`url(#arrowhead-${element.id})`}
            />
          </svg>
        );

      default:
        return (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: element.fill,
              border: element.strokeWidth > 0 ? `${element.strokeWidth}px solid ${element.stroke}` : 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#666',
              fontSize: '12px',
            }}
          >
            Unknown Shape
          </div>
        );
    }
  };

  return (
    <div
      style={containerStyle}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
      className={`${isSelected ? 'ring-2 ring-blue-500' : ''}`}
    >
      {renderShape()}
    </div>
  );
};

// Shape properties panel component
interface ShapePropertiesPanelProps {
  element: ShapeElement;
  onUpdate: (updates: Partial<ShapeElement>) => void;
}

export const ShapePropertiesPanel: React.FC<ShapePropertiesPanelProps> = ({
  element,
  onUpdate
}) => {
  const shapeTypes: { value: ShapeType; label: string }[] = [
    { value: 'rectangle', label: 'Rectangle' },
    { value: 'circle', label: 'Circle' },
    { value: 'triangle', label: 'Triangle' },
    { value: 'line', label: 'Line' },
    { value: 'arrow', label: 'Arrow' },
  ];

  const presetColors = [
    '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4',
    '#3b82f6', '#8b5cf6', '#ec4899', '#64748b', '#000000'
  ];

  return (
    <div className="space-y-4 p-4 bg-white border rounded-lg">
      <h3 className="text-lg font-semibold">Shape Properties</h3>
      
      {/* Shape Type */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Shape Type
        </label>
        <select
          value={element.shapeType}
          onChange={(e) => onUpdate({ shapeType: e.target.value as ShapeType })}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {shapeTypes.map(shape => (
            <option key={shape.value} value={shape.value}>
              {shape.label}
            </option>
          ))}
        </select>
      </div>

      {/* Fill Color */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Fill Color
        </label>
        <div className="flex items-center space-x-2">
          <input
            type="color"
            value={element.fill}
            onChange={(e) => onUpdate({ fill: e.target.value })}
            className="w-10 h-10 border border-gray-300 rounded cursor-pointer"
          />
          <input
            type="text"
            value={element.fill}
            onChange={(e) => onUpdate({ fill: e.target.value })}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="#000000"
          />
        </div>
        
        {/* Color Presets */}
        <div className="flex flex-wrap gap-2 mt-2">
          {presetColors.map(color => (
            <button
              key={color}
              onClick={() => onUpdate({ fill: color })}
              className="w-6 h-6 rounded border-2 border-gray-200 hover:border-gray-400"
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Stroke */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Stroke
        </label>
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <input
              type="color"
              value={element.stroke}
              onChange={(e) => onUpdate({ stroke: e.target.value })}
              className="w-10 h-10 border border-gray-300 rounded cursor-pointer"
            />
            <input
              type="text"
              value={element.stroke}
              onChange={(e) => onUpdate({ stroke: e.target.value })}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="none"
            />
          </div>
          
          <div>
            <label className="block text-xs text-gray-600 mb-1">Stroke Width</label>
            <input
              type="range"
              min="0"
              max="20"
              value={element.strokeWidth}
              onChange={(e) => onUpdate({ strokeWidth: parseInt(e.target.value) })}
              className="w-full"
            />
            <div className="text-xs text-gray-600 text-center">{element.strokeWidth}px</div>
          </div>
        </div>
      </div>

      {/* Corner Radius (for rectangle) */}
      {element.shapeType === 'rectangle' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Corner Radius
          </label>
          <input
            type="range"
            min="0"
            max="50"
            value={element.cornerRadius || 0}
            onChange={(e) => onUpdate({ cornerRadius: parseInt(e.target.value) })}
            className="w-full"
          />
          <div className="text-xs text-gray-600 text-center">{element.cornerRadius || 0}px</div>
        </div>
      )}

      {/* Shape Info */}
      <div className="pt-4 border-t">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Shape Info</h4>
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