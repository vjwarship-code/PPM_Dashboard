import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search, SortAsc, SortDesc, Eye, Edit2, Archive,
  Plus, ChevronDown,
} from 'lucide-react';
import { usePortfolioStore } from '../store/portfolioStore';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressBar } from '../components/ProgressBar';
import type { RAGStatus } from '../types';
import {
  formatDate, RAG_COLORS,
} from '../utils/helpers';

type SortField = 'name' | 'status' | 'percentComplete' | 'startDate' | 'endDate' | 'updatedAt';
type SortDir = 'asc' | 'desc';

const STATUS_OPTIONS: { value: RAGStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'green', label: 'On Track' },
  { value: 'amber', label: 'At Risk' },
  { value: 'red', label: 'Critical' },
  { value: 'blue', label: 'Completed' },
  { value: 'gray', label: 'On Hold' },
];

export const ProjectsList: React.FC = () => {
  const navigate = useNavigate();
  const { projects, programs, archiveProject } = usePortfolioStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<RAGStatus | 'all'>('all');
  const [programFilter, setProgramFilter] = useState<string>('all');
  const [pmFilter, setPmFilter] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);
  const [sortField, setSortField] = useState<SortField>('updatedAt');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const pms = useMemo(() => {
    const set = new Set(projects.map((p) => p.projectManager));
    return Array.from(set).sort();
  }, [projects]);

  const filtered = useMemo(() => {
    let list = projects.filter((p) => (showArchived ? p.archived : !p.archived));

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.projectManager.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (statusFilter !== 'all') list = list.filter((p) => p.status === statusFilter);
    if (programFilter !== 'all') list = list.filter((p) => p.programId === programFilter);
    if (pmFilter !== 'all') list = list.filter((p) => p.projectManager === pmFilter);

    list = [...list].sort((a, b) => {
      let av: any = a[sortField as keyof typeof a];
      let bv: any = b[sortField as keyof typeof b];
      if (typeof av === 'string') av = av.toLowerCase();
      if (typeof bv === 'string') bv = bv.toLowerCase();
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [projects, search, statusFilter, programFilter, pmFilter, showArchived, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronDown size={12} style={{ color: '#484F58' }} />;
    return sortDir === 'asc'
      ? <SortAsc size={12} style={{ color: '#00D4AA' }} />
      : <SortDesc size={12} style={{ color: '#00D4AA' }} />;
  };

  const getProgramName = (id: string) => programs.find((p) => p.id === id)?.name ?? '—';
  const getProgramColor = (id: string) => programs.find((p) => p.id === id)?.color ?? '#6B7280';

  const inputStyle: React.CSSProperties = {
    background: '#161B22',
    border: '1px solid #30363D',
    borderRadius: 6,
    color: '#E6EDF3',
    fontSize: 12,
    padding: '6px 10px',
    outline: 'none',
  };

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title="Projects"
        subtitle={`${filtered.length} of ${projects.filter((p) => !p.archived).length} projects`}
        actions={
          <button
            onClick={() => navigate('/projects/new')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
            style={{ background: '#00D4AA', color: '#0D1117' }}
          >
            <Plus size={14} />
            New Project
          </button>
        }
      />

      {/* Filters */}
      <div
        className="flex flex-wrap items-center gap-2 px-6 py-3 flex-shrink-0"
        style={{ borderBottom: '1px solid #21262D' }}
      >
        {/* Search */}
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: '#6E7681' }} />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ ...inputStyle, paddingLeft: 28, width: 200 }}
          />
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
          style={inputStyle}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        {/* Program filter */}
        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          style={inputStyle}
        >
          <option value="all">All Programs</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        {/* PM filter */}
        <select
          value={pmFilter}
          onChange={(e) => setPmFilter(e.target.value)}
          style={inputStyle}
        >
          <option value="all">All PMs</option>
          {pms.map((pm) => (
            <option key={pm} value={pm}>{pm}</option>
          ))}
        </select>

        {/* Show archived */}
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="rounded"
            style={{ accentColor: '#00D4AA' }}
          />
          <span className="text-xs" style={{ color: '#8B949E' }}>Show Archived</span>
        </label>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full data-table" style={{ minWidth: 900 }}>
          <thead>
            <tr>
              <th>
                <button onClick={() => handleSort('name')} className="flex items-center gap-1">
                  Project Name <SortIcon field="name" />
                </button>
              </th>
              <th>Program</th>
              <th>
                <button onClick={() => handleSort('status')} className="flex items-center gap-1">
                  Status <SortIcon field="status" />
                </button>
              </th>
              <th>
                <button onClick={() => handleSort('percentComplete')} className="flex items-center gap-1">
                  Progress <SortIcon field="percentComplete" />
                </button>
              </th>
              <th>
                <button onClick={() => handleSort('startDate')} className="flex items-center gap-1">
                  Start <SortIcon field="startDate" />
                </button>
              </th>
              <th>
                <button onClick={() => handleSort('endDate')} className="flex items-center gap-1">
                  End <SortIcon field="endDate" />
                </button>
              </th>
              <th>Project Manager</th>
              <th>
                <button onClick={() => handleSort('updatedAt')} className="flex items-center gap-1">
                  Updated <SortIcon field="updatedAt" />
                </button>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-12" style={{ color: '#6E7681' }}>
                  No projects match your filters
                </td>
              </tr>
            ) : (
              filtered.map((project) => {
                const progColor = getProgramColor(project.programId);

                return (
                  <tr
                    key={project.id}
                    onClick={() => navigate(`/projects/${project.id}`)}
                  >
                    <td>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-1 h-8 rounded-full flex-shrink-0"
                          style={{ background: RAG_COLORS[project.status] }}
                        />
                        <div>
                          <p className="text-sm font-medium" style={{ color: '#E6EDF3' }}>{project.name}</p>
                          <p className="text-xs capitalize" style={{ color: '#6E7681' }}>{project.phase}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className="text-xs px-2 py-0.5 rounded"
                        style={{
                          color: progColor,
                          background: `${progColor}15`,
                          border: `1px solid ${progColor}30`,
                        }}
                      >
                        {getProgramName(project.programId)}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={project.status} size="sm" />
                    </td>
                    <td>
                      <div className="w-28">
                        <div className="flex justify-between text-xs mb-1">
                          <span style={{ color: '#8B949E' }}>Progress</span>
                          <span className="num font-mono" style={{ color: '#E6EDF3' }}>
                            {project.percentComplete}%
                          </span>
                        </div>
                        <ProgressBar
                          value={project.percentComplete}
                          color={RAG_COLORS[project.status]}
                          height={4}
                        />
                      </div>
                    </td>
                    <td>
                      <span className="text-xs num font-mono" style={{ color: '#8B949E' }}>
                        {formatDate(project.startDate)}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs num font-mono" style={{ color: '#8B949E' }}>
                        {formatDate(project.endDate)}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs" style={{ color: '#C9D1D9' }}>
                        {project.projectManager}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs num font-mono" style={{ color: '#6E7681' }}>
                        {formatDate(project.updatedAt)}
                      </span>
                    </td>
                    <td>
                      <div
                        className="flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => navigate(`/projects/${project.id}`)}
                          className="p-1.5 rounded transition-colors"
                          style={{ color: '#6E7681' }}
                          title="View"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          onClick={() => navigate(`/projects/${project.id}/edit`)}
                          className="p-1.5 rounded transition-colors"
                          style={{ color: '#6E7681' }}
                          title="Edit"
                        >
                          <Edit2 size={13} />
                        </button>
                        {!project.archived && (
                          <button
                            onClick={() => {
                              if (window.confirm(`Archive "${project.name}"?`)) archiveProject(project.id);
                            }}
                            className="p-1.5 rounded transition-colors"
                            style={{ color: '#6E7681' }}
                            title="Archive"
                          >
                            <Archive size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer count */}
      <div
        className="px-6 py-2 text-xs flex-shrink-0 flex items-center gap-4"
        style={{ borderTop: '1px solid #21262D', color: '#6E7681' }}
      >
        <span>{filtered.length} project{filtered.length !== 1 ? 's' : ''}</span>
        {search || statusFilter !== 'all' || programFilter !== 'all' || pmFilter !== 'all' ? (
          <button
            onClick={() => { setSearch(''); setStatusFilter('all'); setProgramFilter('all'); setPmFilter('all'); }}
            className="text-xs"
            style={{ color: '#00D4AA' }}
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </div>
  );
};
