import React from 'react';

interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  color?: string;
  height?: number;
  showLabel?: boolean;
  label?: string;
  className?: string;
  animated?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  color,
  height = 6,
  showLabel = false,
  label,
  className = '',
  animated = true,
}) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const defaultColor = pct >= 85 ? '#EF4444' : pct >= 70 ? '#F59E0B' : '#22C55E';
  const fillColor = color ?? defaultColor;

  return (
    <div className={`w-full ${className}`}>
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-xs" style={{ color: '#8B949E' }}>{label}</span>}
          {showLabel && (
            <span className="text-xs num font-mono" style={{ color: '#E6EDF3' }}>
              {pct.toFixed(0)}%
            </span>
          )}
        </div>
      )}
      <div
        className="w-full rounded-full overflow-hidden"
        style={{ height, background: '#21262D' }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${pct}%`,
            background: fillColor,
            transition: animated ? 'width 0.8s ease-out' : undefined,
            boxShadow: `0 0 8px ${fillColor}40`,
          }}
        />
      </div>
    </div>
  );
};
