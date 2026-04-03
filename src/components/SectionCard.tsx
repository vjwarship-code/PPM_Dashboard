import React from 'react';

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  actions,
  children,
  className = '',
  noPadding = false,
}) => {
  return (
    <div
      className={`rounded-lg overflow-hidden ${className}`}
      style={{ background: '#161B22', border: '1px solid #21262D' }}
    >
      {(title || actions) && (
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: '1px solid #21262D' }}
        >
          <div>
            {title && (
              <h3 className="text-sm font-semibold text-white">{title}</h3>
            )}
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: '#6E7681' }}>{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={noPadding ? '' : 'p-4'}>{children}</div>
    </div>
  );
};
