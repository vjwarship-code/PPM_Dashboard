import type { Project, RAGStatus, PortfolioHealth, StatusDistribution } from '../types';

// ─── Formatting ───────────────────────────────────────────────────────────────

export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function formatPercent(value: number, decimals = 0): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

// ─── RAG / Status ─────────────────────────────────────────────────────────────

export const RAG_COLORS: Record<RAGStatus, string> = {
  green: '#22C55E',
  amber: '#F59E0B',
  red: '#EF4444',
  blue: '#3B82F6',
  gray: '#6B7280',
};

export const RAG_BG: Record<RAGStatus, string> = {
  green: 'rgba(34,197,94,0.12)',
  amber: 'rgba(245,158,11,0.12)',
  red: 'rgba(239,68,68,0.12)',
  blue: 'rgba(59,130,246,0.12)',
  gray: 'rgba(107,114,128,0.12)',
};

export const RAG_LABELS: Record<RAGStatus, string> = {
  green: 'On Track',
  amber: 'At Risk',
  red: 'Critical',
  blue: 'Completed',
  gray: 'On Hold',
};

export function getStatusColor(status: RAGStatus): string {
  return RAG_COLORS[status] ?? RAG_COLORS.gray;
}

export function getStatusLabel(status: RAGStatus): string {
  return RAG_LABELS[status] ?? 'Unknown';
}

// ─── Date Calculations ────────────────────────────────────────────────────────

export function daysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1).getTime();
  const d2 = new Date(date2).getTime();
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

export function isOverdue(dueDate: string): boolean {
  return new Date(dueDate) < new Date();
}

export function daysUntil(dueDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate);
  due.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function projectProgress(project: Project): number {
  const start = new Date(project.startDate).getTime();
  const end = new Date(project.endDate).getTime();
  const now = Date.now();
  if (now <= start) return 0;
  if (now >= end) return 100;
  return Math.round(((now - start) / (end - start)) * 100);
}

// ─── Portfolio Metrics ────────────────────────────────────────────────────────

export function computePortfolioHealth(projects: Project[]): PortfolioHealth {
  const active = projects.filter((p) => !p.archived);
  const completed = active.filter((p) => p.status === 'blue').length;
  const onTrack = active.filter((p) => p.status === 'green').length;
  const atRisk = active.filter((p) => p.status === 'amber').length;
  const critical = active.filter((p) => p.status === 'red').length;
  const onHold = active.filter((p) => p.status === 'gray').length;

  const totalResourcesAllocated = active.reduce((s, p) => s + p.resourcesAllocated, 0);
  const totalResourcesAvailable = active.reduce((s, p) => s + p.resourcesAvailable, 0);

  // Scoring: 100 - penalties
  const total = active.length || 1;
  const redPenalty = (critical / total) * 40;
  const amberPenalty = (atRisk / total) * 15;
  const onHoldPenalty = (onHold / total) * 5;
  const score = Math.max(0, Math.round(100 - redPenalty - amberPenalty - onHoldPenalty));

  return {
    score,
    trend: critical > 1 ? 'down' : atRisk > 2 ? 'stable' : 'up',
    totalProjects: active.length,
    onTrack,
    atRisk,
    critical,
    completed,
    totalResourcesAllocated,
    totalResourcesAvailable,
  };
}

export function computeStatusDistribution(projects: Project[]): StatusDistribution[] {
  const active = projects.filter((p) => !p.archived);
  const counts: Record<RAGStatus, number> = { green: 0, amber: 0, red: 0, blue: 0, gray: 0 };
  active.forEach((p) => counts[p.status]++);
  return (Object.entries(counts) as [RAGStatus, number][])
    .filter(([, v]) => v > 0)
    .map(([status, value]) => ({
      name: RAG_LABELS[status],
      value,
      color: RAG_COLORS[status],
    }));
}

export function getProgramProjects(programId: string, projects: Project[]): Project[] {
  return projects.filter((p) => p.programId === programId && !p.archived);
}

export function getTopRisks(projects: Project[], limit = 5) {
  return projects
    .filter((p) => !p.archived)
    .flatMap((p) =>
      p.risks
        .filter((r) => r.status === 'open')
        .map((r) => ({ ...r, projectName: p.name, projectId: p.id }))
    )
    .sort((a, b) => {
      const sev = { critical: 4, high: 3, medium: 2, low: 1 };
      return sev[b.severity] - sev[a.severity];
    })
    .slice(0, limit);
}

export function generateId(prefix = 'id'): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

