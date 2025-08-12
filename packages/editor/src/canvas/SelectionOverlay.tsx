import React from 'react';

interface SelectionBounds {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

interface SelectionOverlayProps {
  bounds?: SelectionBounds | null;
  isMultiSelection?: boolean;
  onResize?: (direction: string, delta: { x: number; y: number }) => void;
  onRotate?: (angle: number) => void;
  onMove?: (delta: { x: number; y: number }) => void;
}

export const SelectionOverlay: React.FC<SelectionOverlayProps> = ({
  bounds,
  isMultiSelection = false,
  onResize,
  onRotate,
  onMove
}) => {
  if (!bounds) return null;

  const handleStyle = {
    width: '8px',
    height: '8px',
    backgroundColor: '#2563eb',
    border: '2px solid white',
    borderRadius: '50%',
    position: 'absolute' as const,
    cursor: 'pointer',
    boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
  };

  const getHandlePosition = (type: string) => {
    const { x, y, width, height } = bounds;
    switch (type) {
      case 'nw': return { left: x - 4, top: y - 4, cursor: 'nw-resize' };
      case 'ne': return { left: x + width - 4, top: y - 4, cursor: 'ne-resize' };
      case 'se': return { left: x + width - 4, top: y + height - 4, cursor: 'se-resize' };
      case 'sw': return { left: x - 4, top: y + height - 4, cursor: 'sw-resize' };
      case 'n': return { left: x + width/2 - 4, top: y - 4, cursor: 'n-resize' };
      case 'e': return { left: x + width - 4, top: y + height/2 - 4, cursor: 'e-resize' };
      case 's': return { left: x + width/2 - 4, top: y + height - 4, cursor: 's-resize' };
      case 'w': return { left: x - 4, top: y + height/2 - 4, cursor: 'w-resize' };
      default: return { left: 0, top: 0 };
    }
  };

  const handleTypes = ['nw', 'ne', 'se', 'sw', 'n', 'e', 's', 'w'];

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Selection Border */}
      <div
        className="absolute border-2 border-blue-500 pointer-events-none"
        style={{
          left: bounds.x,
          top: bounds.y,
          width: bounds.width,
          height: bounds.height,
          transform: `rotate(${bounds.rotation}deg)`,
          transformOrigin: 'center'
        }}
      />
      
      {/* Resize Handles */}
      {!isMultiSelection && handleTypes.map(type => {
        const position = getHandlePosition(type);
        return (
          <div
            key={type}
            className="pointer-events-auto"
            style={{
              ...handleStyle,
              ...position,
              cursor: position.cursor
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
              // Handle resize start
              if (onResize) {
                const startX = e.clientX;
                const startY = e.clientY;
                
                const handleMouseMove = (moveEvent: MouseEvent) => {
                  onResize(type, {
                    x: moveEvent.clientX - startX,
                    y: moveEvent.clientY - startY
                  });
                };
                
                const handleMouseUp = () => {
                  document.removeEventListener('mousemove', handleMouseMove);
                  document.removeEventListener('mouseup', handleMouseUp);
                };
                
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
              }
            }}
          />
        );
      })}
      
      {/* Rotation Handle */}
      {!isMultiSelection && (
        <div
          className="pointer-events-auto"
          style={{
            ...handleStyle,
            left: bounds.x + bounds.width/2 - 4,
            top: bounds.y - 20,
            cursor: 'crosshair',
            backgroundColor: '#10b981'
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            if (onRotate) {
              const rect = e.currentTarget.getBoundingClientRect();
              const centerX = bounds.x + bounds.width / 2;
              const centerY = bounds.y + bounds.height / 2;
              
              const handleMouseMove = (moveEvent: MouseEvent) => {
                const angle = Math.atan2(
                  moveEvent.clientY - centerY,
                  moveEvent.clientX - centerX
                ) * (180 / Math.PI);
                onRotate(angle);
              };
              
              const handleMouseUp = () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
              };
              
              document.addEventListener('mousemove', handleMouseMove);
              document.addEventListener('mouseup', handleMouseUp);
            }
          }}
        />
      )}
    </div>
  );
};