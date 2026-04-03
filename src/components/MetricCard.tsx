import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: React.ReactNode;
  icon?: LucideIcon;
  iconColor?: string;
  trend?: { value: number; label: string };
  accent?: string;
  className?: string;
  stagger?: number;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = '#00D4AA',
  trend,
  accent,
  className = '',
  stagger,
}) => {
  const staggerClass = stagger ? `stagger-${stagger}` : '';

  return (
    <div
      className={`rounded-lg p-4 animate-fade-in-up ${staggerClass} ${className}`}
      style={{
        background: '#161B22',
        border: '1px solid #21262D',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: '#8B949E' }}>
            {title}
          </p>
          <p
            className="text-2xl font-bold num leading-none"
            style={{ color: accent ?? '#E6EDF3' }}
          >
            {value}
          </p>
          {subtitle && (
            <div className="text-xs mt-1.5" style={{ color: '#6E7681' }}>
              {subtitle}
            </div>
          )}
          {trend !== undefined && (
            <div className="flex items-center gap-1 mt-1.5">
              <span
                className="text-xs font-mono num"
                style={{ color: trend.value >= 0 ? '#22C55E' : '#EF4444' }}
              >
                {trend.value >= 0 ? '+' : ''}{trend.value}%
              </span>
              <span className="text-xs" style={{ color: '#6E7681' }}>{trend.label}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div
            className="flex items-center justify-center w-9 h-9 rounded-lg flex-shrink-0"
            style={{ background: `${iconColor}12`, border: `1px solid ${iconColor}25` }}
          >
            <Icon size={17} color={iconColor} strokeWidth={1.75} />
          </div>
        )}
      </div>
    </div>
  );
};
