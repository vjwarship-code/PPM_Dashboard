import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import { usePortfolioStore } from '../store/portfolioStore';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import {
  formatDate, RAG_COLORS,
  getProgramProjects, computeStatusDistribution,
} from '../utils/helpers';
import type { Project } from '../types';

interface ProgramRowProps {
  programId: string;
  projects: Project[];
}

const ProgramCard: React.FC<ProgramRowProps> = ({ programId, projects }) => {
  const [expanded, setExpanded] = useState(true);
  const navigate = useNavigate();
  const { programs } = usePortfolioStore();
  const program = programs.find((p) => p.id === programId)!;
  const progProjects = getProgramProjects(programId, projects);
  const statusDist = computeStatusDistribution(progProjects);

  const avgCompletion = progProjects.length > 0
    ? Math.round(progProjects.reduce((s, p) => s + p.percentComplete, 0) / progProjects.length)
    : 0;

  const totalResources = progProjects.reduce((s, p) => s + p.resourcesAllocated, 0);
  const openRisks = progProjects.flatMap((p) => p.risks).filter((r) => r.status === 'open').length;

  return (
    <div
      className="rounded-lg overflow-hidden animate-fade-in-up"
      style={{ border: `1px solid ${program.color}30`, background: '#161B22' }}
    >
      {/* Program header */}
      <div
        className="flex items-center justify-between px-5 py-4 cursor-pointer"
        style={{ borderBottom: `1px solid ${program.color}20`, background: `${program.color}08` }}
        onClick={() => setExpanded((e) => !e)}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ background: program.color, boxShadow: `0 0 8px ${program.color}60` }}
          />
          <div>
            <h2 className="text-base font-semibold text-white">{program.name}</h2>
            <p className="text-xs mt-0.5" style={{ color: '#8B949E' }}>{program.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* Rollup stats */}
          <div className="hidden lg:flex items-center gap-6 text-xs">
            <div className="text-right">
              <p style={{ color: '#6E7681' }}>Projects</p>
              <p className="num font-mono font-semibold" style={{ color: program.color }}>
                {progProjects.length}
              </p>
            </div>
            <div className="text-right">
              <p style={{ color: '#6E7681' }}>Avg Complete</p>
              <p className="num font-mono font-semibold" style={{ color: '#E6EDF3' }}>{avgCompletion}%</p>
            </div>
            <div className="text-right">
              <p style={{ color: '#6E7681' }}>Resources</p>
              <p className="num font-mono font-semibold" style={{ color: '#E6EDF3' }}>{totalResources} FTE</p>
            </div>
            <div className="text-right">
              <p style={{ color: '#6E7681' }}>Open Risks</p>
              <p
                className="num font-mono font-semibold"
                style={{ color: openRisks > 0 ? '#F59E0B' : '#22C55E' }}
              >
                {openRisks}
              </p>
            </div>
          </div>

          {expanded ? <ChevronDown size={16} style={{ color: '#484F58' }} /> : <ChevronRight size={16} style={{ color: '#484F58' }} />}
        </div>
      </div>

      {expanded && (
        <>
          {/* Program summary bar */}
          <div className="px-5 py-3 flex items-center gap-4 flex-wrap" style={{ borderBottom: '1px solid #21262D' }}>
            <div className="flex-1 min-w-48">
              <div className="flex justify-between text-xs mb-1">
                <span style={{ color: '#8B949E' }}>Avg completion</span>
                <span className="num font-mono" style={{ color: '#8B949E' }}>{avgCompletion}%</span>
              </div>
              <ProgressBar value={avgCompletion} color={program.color} height={5} />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {statusDist.map((d) => (
                <span
                  key={d.name}
                  className="text-[10px] font-mono px-2 py-0.5 rounded"
                  style={{ color: d.color, background: `${d.color}15`, border: `1px solid ${d.color}30` }}
                >
                  {d.value} {d.name}
                </span>
              ))}
            </div>
          </div>

          {/* Projects table */}
          {progProjects.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm" style={{ color: '#6E7681' }}>
              No active projects in this program
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full data-table" style={{ minWidth: 700 }}>
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Status</th>
                    <th>Progress</th>
                    <th>PM</th>
                    <th>End Date</th>
                    <th>Open Risks</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {progProjects.map((p) => {
                    const pOpenRisks = p.risks.filter((r) => r.status === 'open').length;
                    return (
                      <tr key={p.id} onClick={() => navigate(`/projects/${p.id}`)}>
                        <td>
                          <p className="text-sm font-medium" style={{ color: '#E6EDF3' }}>{p.name}</p>
                          <p className="text-xs capitalize" style={{ color: '#6E7681' }}>{p.phase}</p>
                        </td>
                        <td><StatusBadge status={p.status} size="sm" /></td>
                        <td>
                          <div className="w-24">
                            <div className="flex justify-between text-xs mb-1">
                              <span style={{ color: '#8B949E' }}>Complete</span>
                              <span className="num font-mono" style={{ color: '#E6EDF3' }}>
                                {p.percentComplete}%
                              </span>
                            </div>
                            <ProgressBar value={p.percentComplete} color={RAG_COLORS[p.status]} height={4} />
                          </div>
                        </td>
                        <td>
                          <span className="text-xs" style={{ color: '#8B949E' }}>{p.projectManager}</span>
                        </td>
                        <td>
                          <span className="text-xs num font-mono" style={{ color: '#8B949E' }}>
                            {formatDate(p.endDate)}
                          </span>
                        </td>
                        <td>
                          <span
                            className="text-xs num font-mono"
                            style={{ color: pOpenRisks > 0 ? '#F59E0B' : '#22C55E' }}
                          >
                            {pOpenRisks}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={(e) => { e.stopPropagation(); navigate(`/projects/${p.id}`); }}
                            className="p-1.5 rounded"
                            style={{ color: '#6E7681' }}
                          >
                            <ExternalLink size={12} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export const Programs: React.FC = () => {
  const { projects, programs } = usePortfolioStore();

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title="Programs"
        subtitle={`${programs.length} programs · ${projects.filter((p) => !p.archived).length} active projects`}
      />
      <div className="flex-1 overflow-y-auto p-6 space-y-5">

        {/* Program cards with drill-down */}
        {programs.map((prog) => (
          <ProgramCard key={prog.id} programId={prog.id} projects={projects} />
        ))}
      </div>
    </div>
  );
};
