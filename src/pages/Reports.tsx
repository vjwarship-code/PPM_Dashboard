import React, { useMemo, useRef } from 'react';
import { Printer } from 'lucide-react';
import { usePortfolioStore } from '../store/portfolioStore';
import { PageHeader } from '../components/PageHeader';
import { SectionCard } from '../components/SectionCard';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import {
  computePortfolioHealth,
  formatDate,
  formatPercent,
} from '../utils/helpers';

export const Reports: React.FC = () => {
  const { projects, programs } = usePortfolioStore();
  const printRef = useRef<HTMLDivElement>(null);

  const health = useMemo(() => computePortfolioHealth(projects), [projects]);

  const activeProjects = projects.filter((p) => !p.archived);

  // Resource heatmap data (projects x FTE utilisation %)
  const resourceData = activeProjects.map((p) => ({
    name: p.name.length > 18 ? p.name.slice(0, 18) + '…' : p.name,
    allocated: p.resourcesAllocated,
    available: p.resourcesAvailable,
    pct: p.resourcesAvailable > 0 ? Math.round((p.resourcesAllocated / p.resourcesAvailable) * 100) : 0,
    status: p.status,
  })).sort((a, b) => b.pct - a.pct);

  const handlePrint = () => window.print();

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title="Reports"
        subtitle="Portfolio status summary and resource analysis"
        actions={
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm no-print"
            style={{ background: '#21262D', color: '#C9D1D9', border: '1px solid #30363D' }}
          >
            <Printer size={13} />
            Print / Export
          </button>
        }
      />

      <div ref={printRef} className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* ── Executive Summary ─────────────────────────────────────────── */}
        <SectionCard title="Portfolio Executive Summary" subtitle={`Generated ${formatDate(new Date().toISOString())}`}>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            {[
              { label: 'Total Projects', value: health.totalProjects, color: '#00D4AA' },
              { label: 'On Track', value: health.onTrack, color: '#22C55E' },
              { label: 'At Risk', value: health.atRisk, color: '#F59E0B' },
              { label: 'Critical', value: health.critical, color: '#EF4444' },
              { label: 'Completed', value: health.completed, color: '#3B82F6' },
            ].map((stat) => (
              <div key={stat.label} className="text-center p-3 rounded-lg" style={{ background: '#0D1117' }}>
                <p className="text-2xl font-bold num" style={{ color: stat.color }}>{stat.value}</p>
                <p className="text-xs font-mono uppercase tracking-wider mt-1" style={{ color: '#6E7681' }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg" style={{ background: '#0D1117' }}>
              <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: '#6E7681' }}>Portfolio Health</p>
              <p className="text-3xl font-bold num" style={{ color: health.score >= 75 ? '#22C55E' : health.score >= 50 ? '#F59E0B' : '#EF4444' }}>
                {health.score}
              </p>
              <p className="text-xs mt-1" style={{ color: '#6E7681' }}>out of 100</p>
            </div>
            <div className="p-3 rounded-lg" style={{ background: '#0D1117' }}>
              <p className="text-xs font-mono uppercase tracking-wider mb-2" style={{ color: '#6E7681' }}>Resource Utilisation</p>
              <p className="text-3xl font-bold num" style={{ color: '#E6EDF3' }}>
                {health.totalResourcesAllocated}
                <span className="text-base font-normal ml-1" style={{ color: '#6E7681' }}>/ {health.totalResourcesAvailable} FTE</span>
              </p>
              <ProgressBar
                value={health.totalResourcesAvailable > 0 ? (health.totalResourcesAllocated / health.totalResourcesAvailable) * 100 : 0}
                height={4}
                className="mt-2"
              />
            </div>
          </div>
        </SectionCard>

        {/* ── Resource Allocation Heatmap ──────────────────────────────── */}
        <SectionCard title="Resource Allocation Heatmap" subtitle="FTE utilisation by project">
          <div className="overflow-x-auto">
            <div className="space-y-1.5" style={{ minWidth: 400 }}>
              {/* Legend */}
              <div className="flex items-center gap-4 text-xs mb-3" style={{ color: '#6E7681' }}>
                <span>Utilisation:</span>
                {[
                  { label: '0–50%', bg: '#22C55E20', border: '#22C55E40', text: '#22C55E' },
                  { label: '50–80%', bg: '#F59E0B20', border: '#F59E0B40', text: '#F59E0B' },
                  { label: '80–95%', bg: '#F9731620', border: '#F9731640', text: '#F97316' },
                  { label: '95%+', bg: '#EF444420', border: '#EF444440', text: '#EF4444' },
                ].map((l) => (
                  <span
                    key={l.label}
                    className="px-2 py-0.5 rounded text-xs font-mono"
                    style={{ background: l.bg, border: `1px solid ${l.border}`, color: l.text }}
                  >
                    {l.label}
                  </span>
                ))}
              </div>

              {resourceData.map((row) => {
                const color = row.pct >= 95 ? '#EF4444' : row.pct >= 80 ? '#F97316' : row.pct >= 50 ? '#F59E0B' : '#22C55E';
                return (
                  <div key={row.name} className="flex items-center gap-3">
                    <div
                      className="text-xs truncate flex-shrink-0"
                      style={{ width: 200, color: '#C9D1D9' }}
                      title={row.name}
                    >
                      {row.name}
                    </div>
                    <div className="flex-1 relative" style={{ height: 24 }}>
                      <div
                        className="absolute inset-y-1 rounded"
                        style={{ width: `${row.pct}%`, background: `${color}30`, border: `1px solid ${color}50` }}
                      />
                      <div
                        className="absolute inset-y-1 left-0 flex items-center px-2 text-[10px] font-mono num"
                        style={{ color }}
                      >
                        {row.allocated} / {row.available} FTE ({row.pct}%)
                      </div>
                    </div>
                    <StatusBadge status={row.status} size="sm" />
                  </div>
                );
              })}
            </div>
          </div>
        </SectionCard>

        {/* ── Project Status Summary Table ─────────────────────────────── */}
        <SectionCard title="Project Status Summary">
          <div className="overflow-x-auto">
            <table className="w-full data-table" style={{ minWidth: 600 }}>
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Program</th>
                  <th>Status</th>
                  <th>Complete</th>
                  <th>Resources</th>
                  <th>End Date</th>
                  <th>PM</th>
                </tr>
              </thead>
              <tbody>
                {activeProjects.map((p) => {
                  const prog = programs.find((pg) => pg.id === p.programId);
                  const resPct = p.resourcesAvailable > 0
                    ? Math.round((p.resourcesAllocated / p.resourcesAvailable) * 100)
                    : 0;
                  return (
                    <tr key={p.id}>
                      <td>
                        <p className="text-sm font-medium" style={{ color: '#E6EDF3' }}>{p.name}</p>
                      </td>
                      <td>
                        <span className="text-xs" style={{ color: prog?.color ?? '#6B7280' }}>
                          {prog?.name ?? '—'}
                        </span>
                      </td>
                      <td><StatusBadge status={p.status} size="sm" /></td>
                      <td>
                        <span className="text-xs num font-mono" style={{ color: '#E6EDF3' }}>
                          {p.percentComplete}%
                        </span>
                      </td>
                      <td>
                        <span className="text-xs num font-mono" style={{ color: '#8B949E' }}>
                          {p.resourcesAllocated} / {p.resourcesAvailable} FTE ({formatPercent(resPct)})
                        </span>
                      </td>
                      <td>
                        <span className="text-xs num font-mono" style={{ color: '#8B949E' }}>
                          {formatDate(p.endDate)}
                        </span>
                      </td>
                      <td>
                        <span className="text-xs" style={{ color: '#8B949E' }}>{p.projectManager}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>

      </div>
    </div>
  );
};
