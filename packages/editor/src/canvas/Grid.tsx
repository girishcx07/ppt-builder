import React from 'react';

interface GridProps {
  enabled?: boolean;
  size?: number;
  color?: string;
  opacity?: number;
  snap?: boolean;
  canvasWidth: number;
  canvasHeight: number;
}

export const Grid: React.FC<GridProps> = ({
  enabled = true,
  size = 20,
  color = '#e5e7eb',
  opacity = 0.5,
  snap = false,
  canvasWidth,
  canvasHeight
}) => {
  if (!enabled) return null;

  const generateGridPath = () => {
    let path = '';
    
    // Vertical lines
    for (let x = 0; x <= canvasWidth; x += size) {
      path += `M${x},0 L${x},${canvasHeight} `;
    }
    
    // Horizontal lines
    for (let y = 0; y <= canvasHeight; y += size) {
      path += `M0,${y} L${canvasWidth},${y} `;
    }
    
    return path;
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg
        width={canvasWidth}
        height={canvasHeight}
        className="absolute inset-0"
        style={{ opacity }}
      >
        <defs>
          <pattern
            id="grid-pattern"
            width={size}
            height={size}
            patternUnits="userSpaceOnUse"
          >
            <path
              d={`M ${size} 0 L 0 0 0 ${size}`}
              fill="none"
              stroke={color}
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="url(#grid-pattern)"
        />
        
        {/* Major grid lines every 5 units */}
        <path
          d={generateGridPath()}
          fill="none"
          stroke={color}
          strokeWidth="0.5"
          opacity={0.3}
        />
      </svg>
      
      {/* Grid info overlay for debugging */}
      {snap && (
        <div className="absolute top-2 left-2 text-xs text-gray-500 bg-white/80 px-2 py-1 rounded">
          Grid: {size}px (Snap On)
        </div>
      )}
    </div>
  );
};

// Utility function to snap coordinates to grid
export const snapToGrid = (
  value: number,
  gridSize: number,
  enabled: boolean = true
): number => {
  if (!enabled) return value;
  return Math.round(value / gridSize) * gridSize;
};

// Utility function to snap a point to grid
export const snapPointToGrid = (
  point: { x: number; y: number },
  gridSize: number,
  enabled: boolean = true
): { x: number; y: number } => {
  return {
    x: snapToGrid(point.x, gridSize, enabled),
    y: snapToGrid(point.y, gridSize, enabled)
  };
};