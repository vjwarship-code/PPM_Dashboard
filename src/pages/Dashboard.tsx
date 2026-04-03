import React, { useMemo } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Briefcase, TrendingUp, AlertTriangle,
  CheckCircle2, Users, AlertCircle,
} from 'lucide-react';
import { usePortfolioStore } from '../store/portfolioStore';
import { MetricCard } from '../components/MetricCard';
import { SectionCard } from '../components/SectionCard';
import { HealthGauge } from '../components/HealthGauge';
import { ProgressBar } from '../components/ProgressBar';
import { GanttTimeline } from '../components/GanttTimeline';
import { PageHeader } from '../components/PageHeader';
import {
  computePortfolioHealth,
  computeStatusDistribution,
  getTopRisks,
  formatPercent,
} from '../utils/helpers';
import { useNavigate } from 'react-router-dom';

const PieTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-lg px-3 py-2 text-xs" style={{ background: '#1C2333', border: '1px solid #30363D' }}>
        <p style={{ color: payload[0].payload.color }}>{payload[0].name}: {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export const Dashboard: React.FC = () => {
  const { projects, programs } = usePortfolioStore();
  const navigate = useNavigate();

  const health = useMemo(() => computePortfolioHealth(projects), [projects]);
  const statusDist = useMemo(() => computeStatusDistribution(projects), [projects]);
  const topRisks = useMemo(() => getTopRisks(projects, 5), [projects]);

  const resourcePct = health.totalResourcesAvailable > 0
    ? (health.totalResourcesAllocated / health.totalResourcesAvailable) * 100
    : 0;

  const severityColor = { critical: '#EF4444', high: '#F97316', medium: '#F59E0B', low: '#6B7280' };

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title="Portfolio Overview"
        subtitle="Executive summary across all programs and projects"
        actions={
          <span className="text-xs font-mono" style={{ color: '#484F58' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
        }
      />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* ── Row 1: Summary Cards ───────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <MetricCard
            title="Total Projects"
            value={health.totalProjects}
            subtitle={`${programs.length} programs`}
            icon={Briefcase}
            iconColor="#00D4AA"
            stagger={1}
          />
          <MetricCard
            title="On Track"
            value={health.onTrack}
            subtitle={`${formatPercent((health.onTrack / (health.totalProjects || 1)) * 100)} of portfolio`}
            icon={TrendingUp}
            iconColor="#22C55E"
            accent="#22C55E"
            stagger={2}
          />
          <MetricCard
            title="At Risk"
            value={health.atRisk}
            subtitle="Amber status"
            icon={AlertTriangle}
            iconColor="#F59E0B"
            accent="#F59E0B"
            stagger={3}
          />
          <MetricCard
            title="Critical"
            value={health.critical}
            subtitle="Immediate attention"
            icon={AlertCircle}
            iconColor="#EF4444"
            accent="#EF4444"
            stagger={4}
          />
          <MetricCard
            title="Completed"
            value={health.completed}
            subtitle="Delivered"
            icon={CheckCircle2}
            iconColor="#3B82F6"
            accent="#3B82F6"
            stagger={5}
          />
        </div>

        {/* ── Row 2: Health + Resource + Status ─────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Health Score */}
          <SectionCard title="Portfolio Health Score">
            <div className="flex items-center justify-between">
              <HealthGauge score={health.score} size={130} />
              <div className="flex-1 ml-4 space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span style={{ color: '#8B949E' }}>Green Projects</span>
                  <span className="num font-mono" style={{ color: '#22C55E' }}>{health.onTrack}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span style={{ color: '#8B949E' }}>Amber Projects</span>
                  <span className="num font-mono" style={{ color: '#F59E0B' }}>{health.atRisk}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span style={{ color: '#8B949E' }}>Red Projects</span>
                  <span className="num font-mono" style={{ color: '#EF4444' }}>{health.critical}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span style={{ color: '#8B949E' }}>Completed</span>
                  <span className="num font-mono" style={{ color: '#3B82F6' }}>{health.completed}</span>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Resources */}
          <SectionCard title="Resource Utilisation">
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-2xl font-bold num" style={{ color: '#E6EDF3' }}>
                    {health.totalResourcesAllocated}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: '#6E7681' }}>
                    FTE allocated of {health.totalResourcesAvailable} available
                  </p>
                </div>
                <span
                  className="text-xl font-bold num"
                  style={{ color: resourcePct >= 95 ? '#EF4444' : resourcePct >= 80 ? '#F59E0B' : '#22C55E' }}
                >
                  {formatPercent(resourcePct)}
                </span>
              </div>
              <ProgressBar
                value={resourcePct}
                color={resourcePct >= 95 ? '#EF4444' : resourcePct >= 80 ? '#F59E0B' : '#22C55E'}
                height={8}
              />
              <div className="flex items-center gap-2 pt-1">
                <Users size={14} color="#8B949E" />
                <span className="text-xs" style={{ color: '#8B949E' }}>
                  {health.totalResourcesAvailable - health.totalResourcesAllocated} FTE capacity available
                </span>
              </div>
            </div>
          </SectionCard>

          {/* Status Distribution */}
          <SectionCard title="Status Distribution">
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={120} height={120}>
                <PieChart>
                  <Pie
                    data={statusDist}
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={55}
                    paddingAngle={3}
                    dataKey="value"
                    animationBegin={200}
                    animationDuration={800}
                  >
                    {statusDist.map((entry, index) => (
                      <Cell key={index} fill={entry.color} stroke="transparent" />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {statusDist.map((d) => (
                  <div key={d.name} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                      <span className="text-xs" style={{ color: '#8B949E' }}>{d.name}</span>
                    </div>
                    <span className="text-xs font-mono num" style={{ color: d.color }}>
                      {d.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        </div>

        {/* ── Row 3: Gantt Timeline ─────────────────────────────────────── */}
        <SectionCard title="Project Timeline" subtitle="Active projects across portfolio">
          <GanttTimeline projects={projects} />
        </SectionCard>

        {/* ── Row 4: Top Risks ─────────────────────────────────────────── */}
        <SectionCard title="Top Portfolio Risks" subtitle="Open risks by severity">
          {topRisks.length === 0 ? (
            <p className="text-sm py-4 text-center" style={{ color: '#6E7681' }}>No open risks</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full data-table">
                <thead>
                  <tr>
                    <th className="text-left">Risk</th>
                    <th className="text-left">Project</th>
                    <th className="text-left">Severity</th>
                    <th className="text-left">Owner</th>
                    <th className="text-left">Mitigation</th>
                  </tr>
                </thead>
                <tbody>
                  {topRisks.map((risk) => (
                    <tr
                      key={risk.id}
                      onClick={() => navigate(`/projects/${risk.projectId}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td>
                        <p className="text-sm font-medium" style={{ color: '#C9D1D9' }}>{risk.title}</p>
                        <p className="text-xs mt-0.5 truncate max-w-xs" style={{ color: '#6E7681' }}>
                          {risk.description}
                        </p>
                      </td>
                      <td>
                        <span className="text-xs" style={{ color: '#8B949E' }}>{risk.projectName}</span>
                      </td>
                      <td>
                        <span
                          className="text-xs font-mono uppercase px-2 py-0.5 rounded"
                          style={{
                            color: severityColor[risk.severity],
                            background: `${severityColor[risk.severity]}15`,
                            border: `1px solid ${severityColor[risk.severity]}30`,
                          }}
                        >
                          {risk.severity}
                        </span>
                      </td>
                      <td>
                        <span className="text-xs" style={{ color: '#8B949E' }}>{risk.owner}</span>
                      </td>
                      <td>
                        <p className="text-xs max-w-xs truncate" style={{ color: '#6E7681' }}>
                          {risk.mitigation}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>

      </div>
    </div>
  );
};
