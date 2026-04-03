import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  breadcrumb?: { label: string; to?: string }[];
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, actions }) => {
  return (
    <div
      className="flex items-start justify-between px-6 py-4 flex-shrink-0"
      style={{ borderBottom: '1px solid #21262D' }}
    >
      <div>
        <h1 className="text-xl font-semibold text-white leading-tight">{title}</h1>
        {subtitle && (
          <p className="text-sm mt-0.5" style={{ color: '#8B949E' }}>
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 ml-4">{actions}</div>}
    </div>
  );
};
