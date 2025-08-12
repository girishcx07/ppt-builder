import React from 'react';

interface RulersProps {
  enabled?: boolean;
  canvasWidth: number;
  canvasHeight: number;
  zoom?: number;
  unit?: 'px' | 'cm' | 'in';
  majorTickInterval?: number;
  minorTickInterval?: number;
}

export const Rulers: React.FC<RulersProps> = ({
  enabled = true,
  canvasWidth,
  canvasHeight,
  zoom = 1,
  unit = 'px',
  majorTickInterval = 100,
  minorTickInterval = 20
}) => {
  if (!enabled) return null;

  const rulerSize = 20;
  const backgroundColor = '#f8fafc';
  const borderColor = '#e2e8f0';
  const textColor = '#64748b';
  const tickColor = '#94a3b8';

  const generateTicks = (length: number, isVertical = false) => {
    const ticks = [];
    const adjustedLength = length / zoom;
    
    for (let pos = 0; pos <= adjustedLength; pos += minorTickInterval) {
      const isMajor = pos % majorTickInterval === 0;
      const tickLength = isMajor ? 8 : 4;
      const actualPos = pos * zoom;
      
      if (isVertical) {
        ticks.push(
          <line
            key={pos}
            x1={rulerSize - tickLength}
            y1={actualPos}
            x2={rulerSize}
            y2={actualPos}
            stroke={tickColor}
            strokeWidth={0.5}
          />
        );
        
        if (isMajor && pos > 0) {
          ticks.push(
            <text
              key={`label-${pos}`}
              x={rulerSize - 12}
              y={actualPos - 2}
              fill={textColor}
              fontSize="9"
              textAnchor="middle"
              transform={`rotate(-90, ${rulerSize - 12}, ${actualPos - 2})`}
            >
              {pos}
            </text>
          );
        }
      } else {
        ticks.push(
          <line
            key={pos}
            x1={actualPos}
            y1={rulerSize - tickLength}
            x2={actualPos}
            y2={rulerSize}
            stroke={tickColor}
            strokeWidth={0.5}
          />
        );
        
        if (isMajor && pos > 0) {
          ticks.push(
            <text
              key={`label-${pos}`}
              x={actualPos}
              y={rulerSize - 6}
              fill={textColor}
              fontSize="9"
              textAnchor="middle"
            >
              {pos}
            </text>
          );
        }
      }
    }
    
    return ticks;
  };

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Horizontal Ruler */}
      <div
        className="absolute top-0 left-0"
        style={{
          width: canvasWidth + rulerSize,
          height: rulerSize,
          backgroundColor,
          borderBottom: `1px solid ${borderColor}`,
          marginLeft: rulerSize
        }}
      >
        <svg width={canvasWidth} height={rulerSize}>
          {generateTicks(canvasWidth)}
          {/* Ruler background */}
          <rect
            width={canvasWidth}
            height={rulerSize}
            fill={backgroundColor}
            stroke="none"
          />
          {generateTicks(canvasWidth)}
        </svg>
      </div>

      {/* Vertical Ruler */}
      <div
        className="absolute top-0 left-0"
        style={{
          width: rulerSize,
          height: canvasHeight + rulerSize,
          backgroundColor,
          borderRight: `1px solid ${borderColor}`,
          marginTop: rulerSize
        }}
      >
        <svg width={rulerSize} height={canvasHeight}>
          {/* Ruler background */}
          <rect
            width={rulerSize}
            height={canvasHeight}
            fill={backgroundColor}
            stroke="none"
          />
          {generateTicks(canvasHeight, true)}
        </svg>
      </div>

      {/* Corner Square */}
      <div
        className="absolute top-0 left-0"
        style={{
          width: rulerSize,
          height: rulerSize,
          backgroundColor,
          border: `1px solid ${borderColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <div 
          className="text-xs font-mono"
          style={{ color: textColor, fontSize: '8px' }}
        >
          {unit}
        </div>
      </div>
    </div>
  );
};

// Mouse position tracker for rulers
export const useRulerGuides = (enabled: boolean = true) => {
  const [guides, setGuides] = React.useState<{
    x: number | null;
    y: number | null;
  }>({ x: null, y: null });

  const updateGuides = React.useCallback((x: number | null, y: number | null) => {
    if (enabled) {
      setGuides({ x, y });
    }
  }, [enabled]);

  const clearGuides = React.useCallback(() => {
    setGuides({ x: null, y: null });
  }, []);

  return { guides, updateGuides, clearGuides };
};

// Ruler guides overlay component
interface RulerGuidesProps {
  guides: { x: number | null; y: number | null };
  canvasWidth: number;
  canvasHeight: number;
}

export const RulerGuides: React.FC<RulerGuidesProps> = ({
  guides,
  canvasWidth,
  canvasHeight
}) => {
  if (!guides.x && !guides.y) return null;

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg width={canvasWidth} height={canvasHeight}>
        {/* Vertical guide */}
        {guides.x !== null && (
          <line
            x1={guides.x}
            y1={0}
            x2={guides.x}
            y2={canvasHeight}
            stroke="#ef4444"
            strokeWidth={0.5}
            strokeDasharray="2,2"
            opacity={0.7}
          />
        )}
        
        {/* Horizontal guide */}
        {guides.y !== null && (
          <line
            x1={0}
            y1={guides.y}
            x2={canvasWidth}
            y2={guides.y}
            stroke="#ef4444"
            strokeWidth={0.5}
            strokeDasharray="2,2"
            opacity={0.7}
          />
        )}
      </svg>
    </div>
  );
};