import React from 'react';
import type { RAGStatus } from '../types';
import { RAG_COLORS, RAG_LABELS } from '../utils/helpers';

interface StatusBadgeProps {
  status: RAGStatus;
  size?: 'sm' | 'md' | 'lg';
  showDot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md', showDot = true }) => {
  const color = RAG_COLORS[status];
  const label = RAG_LABELS[status];

  const sizeClasses = {
    sm: 'text-[10px] px-1.5 py-0.5 gap-1',
    md: 'text-[11px] px-2 py-0.5 gap-1.5',
    lg: 'text-xs px-2.5 py-1 gap-1.5',
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  return (
    <span
      className={`inline-flex items-center rounded font-medium font-mono uppercase tracking-wider ${sizeClasses[size]}`}
      style={{
        color,
        backgroundColor: `${color}18`,
        border: `1px solid ${color}30`,
      }}
    >
      {showDot && (
        <span
          className={`rounded-full flex-shrink-0 ${dotSizes[size]}`}
          style={{ backgroundColor: color }}
        />
      )}
      {label}
    </span>
  );
};

interface PriorityBadgeProps {
  priority: 'critical' | 'high' | 'medium' | 'low';
  size?: 'sm' | 'md';
}

const PRIORITY_COLORS = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#F59E0B',
  low: '#6B7280',
};

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, size = 'md' }) => {
  const color = PRIORITY_COLORS[priority];
  const sizeClasses = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : 'text-[11px] px-2 py-0.5';

  return (
    <span
      className={`inline-flex items-center rounded font-medium font-mono uppercase tracking-wider ${sizeClasses}`}
      style={{ color, backgroundColor: `${color}18`, border: `1px solid ${color}30` }}
    >
      {priority}
    </span>
  );
};
