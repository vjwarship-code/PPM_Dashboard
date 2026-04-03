import React from 'react';

interface HealthGaugeProps {
  score: number; // 0-100
  size?: number;
}

export const HealthGauge: React.FC<HealthGaugeProps> = ({ score, size = 120 }) => {
  const strokeWidth = 10;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = Math.PI * radius; // half-circle
  const center = size / 2;

  // Color based on score
  const color = score >= 75 ? '#22C55E' : score >= 50 ? '#F59E0B' : '#EF4444';
  const label = score >= 75 ? 'Healthy' : score >= 50 ? 'Caution' : 'At Risk';

  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size / 2 + 10 }}>
        <svg
          width={size}
          height={size / 2 + strokeWidth}
          viewBox={`0 0 ${size} ${size / 2 + strokeWidth}`}
        >
          {/* Background arc */}
          <path
            d={`M ${strokeWidth} ${center} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${center}`}
            fill="none"
            stroke="#21262D"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Progress arc */}
          <path
            d={`M ${strokeWidth} ${center} A ${radius} ${radius} 0 0 1 ${size - strokeWidth} ${center}`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s ease-out, stroke 0.5s ease' }}
            filter={`drop-shadow(0 0 6px ${color}60)`}
          />
        </svg>
        {/* Score text */}
        <div
          className="absolute bottom-0 left-0 right-0 flex flex-col items-center pb-1"
        >
          <span
            className="text-3xl font-bold num leading-none"
            style={{ color }}
          >
            {score}
          </span>
        </div>
      </div>
      <div className="text-center mt-1">
        <span
          className="text-xs font-mono uppercase tracking-widest"
          style={{ color }}
        >
          {label}
        </span>
        <div className="text-[10px] font-mono uppercase tracking-widest mt-0.5" style={{ color: '#484F58' }}>
          Portfolio Health
        </div>
      </div>
    </div>
  );
};
