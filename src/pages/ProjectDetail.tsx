import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Edit2, Calendar, User, Tag, AlertTriangle,
  CheckCircle2, Circle, Clock, ExternalLink,
  Users, Target,
} from 'lucide-react';
import { usePortfolioStore } from '../store/portfolioStore';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import { SectionCard } from '../components/SectionCard';
import { MetricCard } from '../components/MetricCard';
import {
  formatDate,
  RAG_COLORS,
} from '../utils/helpers';
import type { MilestoneStatus, RiskSeverity } from '../types';

const MILESTONE_ICONS: Record<MilestoneStatus, React.ReactNode> = {
  completed: <CheckCircle2 size={14} color="#22C55E" />,
  'in-progress': <Clock size={14} color="#F59E0B" />,
  upcoming: <Circle size={14} color="#6B7280" />,
  overdue: <AlertTriangle size={14} color="#EF4444" />,
};

const MILESTONE_COLORS: Record<MilestoneStatus, string> = {
  completed: '#22C55E',
  'in-progress': '#F59E0B',
  upcoming: '#6B7280',
  overdue: '#EF4444',
};

const SEV_COLORS: Record<RiskSeverity, string> = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#F59E0B',
  low: '#6B7280',
};

export const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects, programs } = usePortfolioStore();

  const project = projects.find((p) => p.id === id);
  const program = programs.find((p) => p.id === project?.programId);

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p style={{ color: '#8B949E' }}>Project not found</p>
        <button onClick={() => navigate('/projects')} style={{ color: '#00D4AA' }} className="text-sm">
          ← Back to Projects
        </button>
      </div>
    );
  }

  const openRisks = project.risks.filter((r) => r.status === 'open').length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 flex-shrink-0" style={{ borderBottom: '1px solid #21262D' }}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              onClick={() => navigate('/projects')}
              className="mt-1 p-1 rounded transition-colors flex-shrink-0"
              style={{ color: '#6E7681' }}
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-semibold text-white">{project.name}</h1>
                <StatusBadge status={project.status} />
                <PriorityBadge priority={project.priority} size="sm" />
              </div>
              <p className="text-sm mt-1 max-w-2xl" style={{ color: '#8B949E' }}>
                {project.description}
              </p>
              <div className="flex items-center gap-4 mt-2 flex-wrap">
                {program && (
                  <span className="flex items-center gap-1 text-xs" style={{ color: program.color }}>
                    <Tag size={11} />
                    {program.name}
                  </span>
                )}
                <span className="flex items-center gap-1 text-xs" style={{ color: '#6E7681' }}>
                  <User size={11} />
                  {project.projectManager}
                </span>
                <span className="flex items-center gap-1 text-xs" style={{ color: '#6E7681' }}>
                  <Calendar size={11} />
                  {formatDate(project.startDate)} – {formatDate(project.endDate)}
                </span>
                <span className="text-xs capitalize" style={{ color: '#6E7681' }}>
                  Phase: {project.phase}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate(`/projects/${project.id}/edit`)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm flex-shrink-0"
            style={{ background: '#21262D', color: '#C9D1D9', border: '1px solid #30363D' }}
          >
            <Edit2 size={13} />
            Edit
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {/* Metric cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          <MetricCard
            title="% Complete"
            value={`${project.percentComplete}%`}
            icon={Target}
            iconColor="#00D4AA"
            subtitle={
              <ProgressBar value={project.percentComplete} height={4} color={RAG_COLORS[project.status]} />
            }
          />
          <MetricCard
            title="Resources"
            value={`${project.resourcesAllocated} FTE`}
            subtitle={`of ${project.resourcesAvailable} available`}
            icon={Users}
            iconColor="#3B82F6"
          />
          <MetricCard
            title="Open Risks"
            value={openRisks}
            subtitle={`${project.risks.length} total risks`}
            icon={AlertTriangle}
            iconColor={openRisks > 2 ? '#EF4444' : openRisks > 0 ? '#F59E0B' : '#22C55E'}
            accent={openRisks > 2 ? '#EF4444' : openRisks > 0 ? '#F59E0B' : '#22C55E'}
          />
        </div>

        {/* Milestones */}
        <div className="grid grid-cols-1 gap-5">
          <SectionCard title="Milestone Tracker">
            <div className="space-y-2">
              {project.milestones.length === 0 ? (
                <p className="text-sm text-center py-4" style={{ color: '#6E7681' }}>No milestones defined</p>
              ) : (
                project.milestones.map((ms, idx) => (
                  <div
                    key={ms.id}
                    className="flex items-start gap-3 py-2 px-3 rounded-md"
                    style={{ background: '#0D1117' }}
                  >
                    <div className="flex-shrink-0 mt-0.5">
                      {MILESTONE_ICONS[ms.status]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className="text-sm font-medium truncate"
                          style={{ color: ms.status === 'completed' ? '#6E7681' : '#E6EDF3' }}
                        >
                          {idx + 1}. {ms.name}
                        </p>
                        <span
                          className="text-[10px] font-mono uppercase tracking-wider flex-shrink-0 px-1.5 py-0.5 rounded"
                          style={{
                            color: MILESTONE_COLORS[ms.status],
                            background: `${MILESTONE_COLORS[ms.status]}15`,
                          }}
                        >
                          {ms.status}
                        </span>
                      </div>
                      <div className="flex gap-3 mt-0.5">
                        <span className="text-xs num font-mono" style={{ color: '#6E7681' }}>
                          Due: {formatDate(ms.dueDate)}
                        </span>
                        {ms.completedDate && (
                          <span className="text-xs num font-mono" style={{ color: '#22C55E' }}>
                            Done: {formatDate(ms.completedDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </SectionCard>

        </div>

        {/* Risks & Issues */}
        <SectionCard title="Risk & Issue Register" subtitle={`${openRisks} open risks`}>
          {project.risks.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: '#6E7681' }}>No risks recorded</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full data-table" style={{ minWidth: 700 }}>
                <thead>
                  <tr>
                    <th>Risk</th>
                    <th>Severity</th>
                    <th>Probability</th>
                    <th>Owner</th>
                    <th>Mitigation</th>
                    <th>Status</th>
                    <th>Raised</th>
                  </tr>
                </thead>
                <tbody>
                  {project.risks.map((risk) => (
                    <tr key={risk.id}>
                      <td>
                        <p className="text-sm font-medium" style={{ color: '#E6EDF3' }}>{risk.title}</p>
                        <p className="text-xs mt-0.5 max-w-xs" style={{ color: '#6E7681' }}>{risk.description}</p>
                      </td>
                      <td>
                        <span
                          className="text-[10px] font-mono uppercase px-2 py-0.5 rounded"
                          style={{
                            color: SEV_COLORS[risk.severity],
                            background: `${SEV_COLORS[risk.severity]}15`,
                            border: `1px solid ${SEV_COLORS[risk.severity]}30`,
                          }}
                        >
                          {risk.severity}
                        </span>
                      </td>
                      <td>
                        <span className="text-xs capitalize" style={{ color: '#8B949E' }}>{risk.probability}</span>
                      </td>
                      <td>
                        <span className="text-xs" style={{ color: '#C9D1D9' }}>{risk.owner}</span>
                      </td>
                      <td>
                        <p className="text-xs max-w-xs" style={{ color: '#8B949E' }}>{risk.mitigation}</p>
                      </td>
                      <td>
                        <span
                          className="text-[10px] font-mono uppercase px-2 py-0.5 rounded"
                          style={{
                            color: risk.status === 'open' ? '#EF4444' : risk.status === 'mitigated' ? '#F59E0B' : '#22C55E',
                            background: risk.status === 'open' ? '#EF444415' : risk.status === 'mitigated' ? '#F59E0B15' : '#22C55E15',
                          }}
                        >
                          {risk.status}
                        </span>
                      </td>
                      <td>
                        <span className="text-xs num font-mono" style={{ color: '#6E7681' }}>
                          {formatDate(risk.raisedDate)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

        {/* Dependencies */}
        {project.dependencies.length > 0 && (
          <SectionCard title="Dependencies">
            <div className="space-y-2">
              {project.dependencies.map((dep) => (
                <div
                  key={dep.id}
                  className="flex items-start gap-3 p-3 rounded-md cursor-pointer transition-colors"
                  style={{ background: '#0D1117', border: '1px solid #21262D' }}
                  onClick={() => navigate(`/projects/${dep.projectId}`)}
                >
                  <ExternalLink size={13} style={{ color: '#6E7681', marginTop: 1, flexShrink: 0 }} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium" style={{ color: '#00D4AA' }}>
                        {dep.projectName}
                      </span>
                      <span
                        className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded"
                        style={{
                          color: dep.type === 'blocked-by' ? '#EF4444' : dep.type === 'blocks' ? '#F59E0B' : '#6B7280',
                          background: dep.type === 'blocked-by' ? '#EF444415' : dep.type === 'blocks' ? '#F59E0B15' : '#6B728015',
                        }}
                      >
                        {dep.type}
                      </span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: '#6E7681' }}>{dep.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>
        )}

        {/* Status Updates */}
        <SectionCard title="Status Update History">
          {project.statusUpdates.length === 0 ? (
            <p className="text-sm text-center py-4" style={{ color: '#6E7681' }}>No status updates</p>
          ) : (
            <div className="space-y-3">
              {project.statusUpdates.map((update) => (
                <div
                  key={update.id}
                  className="p-3 rounded-md"
                  style={{ background: '#0D1117', border: `1px solid ${RAG_COLORS[update.status]}25` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={update.status} size="sm" />
                      <span className="text-xs" style={{ color: '#C9D1D9' }}>{update.author}</span>
                    </div>
                    <span className="text-xs num font-mono" style={{ color: '#6E7681' }}>
                      {formatDate(update.date)}
                    </span>
                  </div>
                  <p className="text-sm" style={{ color: '#C9D1D9' }}>{update.summary}</p>
                  {(update.highlights?.length || 0) > 0 && (
                    <div className="mt-2 space-y-0.5">
                      {update.highlights!.map((h, i) => (
                        <p key={i} className="text-xs flex items-start gap-1.5" style={{ color: '#22C55E' }}>
                          <span className="mt-1">✓</span> {h}
                        </p>
                      ))}
                    </div>
                  )}
                  {(update.concerns?.length || 0) > 0 && (
                    <div className="mt-1.5 space-y-0.5">
                      {update.concerns!.map((c, i) => (
                        <p key={i} className="text-xs flex items-start gap-1.5" style={{ color: '#F59E0B' }}>
                          <span className="mt-1">⚠</span> {c}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </SectionCard>

      </div>
    </div>
  );
};
