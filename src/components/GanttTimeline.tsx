import React, { useMemo } from 'react';
import type { Project } from '../types';
import { RAG_COLORS } from '../utils/helpers';
import { useNavigate } from 'react-router-dom';

interface GanttTimelineProps {
  projects: Project[];
}

export const GanttTimeline: React.FC<GanttTimelineProps> = ({ projects }) => {
  const navigate = useNavigate();

  const { startDate, endDate, months, rows } = useMemo(() => {
    const active = projects.filter((p) => !p.archived && p.status !== 'blue');
    if (active.length === 0) return { startDate: new Date(), endDate: new Date(), months: [], rows: [] };

    const allStart = active.map((p) => new Date(p.startDate).getTime());
    const allEnd = active.map((p) => new Date(p.endDate).getTime());
    const minDate = new Date(Math.min(...allStart));
    const maxDate = new Date(Math.max(...allEnd));

    // Start at beginning of min month, end at end of max month
    minDate.setDate(1);
    maxDate.setMonth(maxDate.getMonth() + 1);
    maxDate.setDate(0);

    // Build months array
    const months: { label: string; date: Date }[] = [];
    const cursor = new Date(minDate);
    cursor.setDate(1);
    while (cursor <= maxDate) {
      months.push({
        label: cursor.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        date: new Date(cursor),
      });
      cursor.setMonth(cursor.getMonth() + 1);
    }

    const totalMs = maxDate.getTime() - minDate.getTime();

    const rows = active.map((p) => {
      const s = Math.max(new Date(p.startDate).getTime(), minDate.getTime());
      const e = Math.min(new Date(p.endDate).getTime(), maxDate.getTime());
      const left = ((s - minDate.getTime()) / totalMs) * 100;
      const width = ((e - s) / totalMs) * 100;
      const today = Date.now();
      const progressLeft = left;
      const progressWidth = ((Math.min(today, e) - s) / totalMs) * 100;

      return { project: p, left, width, progressWidth: Math.max(0, progressWidth), progressLeft };
    });

    return { startDate: minDate, endDate: maxDate, months, rows };
  }, [projects]);

  const today = Date.now();
  const totalMs = endDate.getTime() - startDate.getTime();
  const todayPct = totalMs > 0
    ? Math.max(0, Math.min(100, ((today - startDate.getTime()) / totalMs) * 100))
    : 0;

  if (rows.length === 0) {
    return (
      <div className="flex items-center justify-center h-24 text-sm" style={{ color: '#6E7681' }}>
        No active projects to display
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <div style={{ minWidth: 600 }}>
        {/* Month headers */}
        <div className="flex relative mb-1" style={{ paddingLeft: 160 }}>
          {months.map((m, i) => (
            <div
              key={i}
              className="flex-1 text-center text-[10px] font-mono uppercase tracking-wider pb-1"
              style={{ color: '#6E7681', borderRight: '1px solid #21262D' }}
            >
              {m.label}
            </div>
          ))}
        </div>

        {/* Rows */}
        <div className="relative">
          {/* Today line */}
          {todayPct > 0 && todayPct < 100 && (
            <div
              className="absolute top-0 bottom-0 z-10 pointer-events-none"
              style={{
                left: `calc(160px + (100% - 160px) * ${todayPct / 100})`,
                width: 1,
                background: 'rgba(0,212,170,0.6)',
                boxShadow: '0 0 4px rgba(0,212,170,0.4)',
              }}
            />
          )}

          {rows.map(({ project: p, left, width, progressWidth }) => (
            <div
              key={p.id}
              className="flex items-center mb-1.5 group cursor-pointer"
              onClick={() => navigate(`/projects/${p.id}`)}
            >
              {/* Project name */}
              <div
                className="flex-shrink-0 pr-3 text-xs truncate group-hover:text-white transition-colors"
                style={{ width: 160, color: '#C9D1D9' }}
                title={p.name}
              >
                {p.name}
              </div>

              {/* Bar area */}
              <div className="flex-1 relative" style={{ height: 22 }}>
                {/* Grid lines */}
                {months.map((_, i) => (
                  <div
                    key={i}
                    className="absolute top-0 bottom-0"
                    style={{
                      left: `${(i / months.length) * 100}%`,
                      width: 1,
                      background: '#21262D',
                    }}
                  />
                ))}

                {/* Bar background */}
                <div
                  className="absolute top-1 bottom-1 rounded"
                  style={{
                    left: `${left}%`,
                    width: `${Math.max(width, 0.5)}%`,
                    background: `${RAG_COLORS[p.status]}22`,
                    border: `1px solid ${RAG_COLORS[p.status]}40`,
                  }}
                />

                {/* Progress fill */}
                <div
                  className="absolute top-1 bottom-1 rounded"
                  style={{
                    left: `${left}%`,
                    width: `${Math.max(progressWidth, 0)}%`,
                    background: `${RAG_COLORS[p.status]}55`,
                  }}
                />

                {/* % label */}
                {width > 8 && (
                  <div
                    className="absolute top-0 bottom-0 flex items-center px-1.5 text-[10px] font-mono num"
                    style={{ left: `${left}%`, color: RAG_COLORS[p.status] }}
                  >
                    {p.percentComplete}%
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Today label */}
        {todayPct > 0 && todayPct < 100 && (
          <div
            className="text-[10px] font-mono"
            style={{
              marginLeft: `calc(160px + (100% - 160px) * ${todayPct / 100} - 16px)`,
              color: '#00D4AA',
            }}
          >
            Today
          </div>
        )}
      </div>
    </div>
  );
};
