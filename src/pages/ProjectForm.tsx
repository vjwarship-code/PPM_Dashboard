import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';
import { usePortfolioStore } from '../store/portfolioStore';
import type { Project, Milestone, Risk, RAGStatus, Priority, ProjectPhase } from '../types';
import { generateId, RAG_LABELS } from '../utils/helpers';
import { PageHeader } from '../components/PageHeader';

const inputStyle: React.CSSProperties = {
  background: '#0D1117',
  border: '1px solid #30363D',
  borderRadius: 6,
  color: '#E6EDF3',
  fontSize: 13,
  padding: '8px 10px',
  width: '100%',
  outline: 'none',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 12,
  color: '#8B949E',
  marginBottom: 4,
  fontFamily: 'DM Mono, monospace',
  textTransform: 'uppercase',
  letterSpacing: '0.06em',
};

interface FormData {
  name: string;
  programId: string;
  description: string;
  projectManager: string;
  startDate: string;
  endDate: string;
  status: RAGStatus;
  priority: Priority;
  percentComplete: number;
  resourcesAllocated: number;
  resourcesAvailable: number;
  phase: ProjectPhase;
  tags: string;
}

const defaultForm: FormData = {
  name: '',
  programId: '',
  description: '',
  projectManager: '',
  startDate: '',
  endDate: '',
  status: 'green',
  priority: 'medium',
  percentComplete: 0,
  resourcesAllocated: 0,
  resourcesAvailable: 0,
  phase: 'initiation',
  tags: '',
};

export const ProjectForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { projects, programs, teamMembers, addProject, updateProject } = usePortfolioStore();

  const isEditing = Boolean(id);
  const existing = isEditing ? projects.find((p) => p.id === id) : undefined;

  const [form, setForm] = useState<FormData>(defaultForm);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [risks, setRisks] = useState<Risk[]>([]);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name,
        programId: existing.programId,
        description: existing.description,
        projectManager: existing.projectManager,
        startDate: existing.startDate,
        endDate: existing.endDate,
        status: existing.status,
        priority: existing.priority,
        percentComplete: existing.percentComplete,
        resourcesAllocated: existing.resourcesAllocated,
        resourcesAvailable: existing.resourcesAvailable,
        phase: existing.phase,
        tags: existing.tags.join(', '),
      });
      setMilestones(existing.milestones);
      setRisks(existing.risks);
    }
  }, [existing]);

  const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.type === 'number' ? Number(e.target.value) : e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (!form.name.trim()) errs.name = 'Project name is required';
    if (!form.programId) errs.programId = 'Program is required';
    if (!form.projectManager.trim()) errs.projectManager = 'Project manager is required';
    if (!form.startDate) errs.startDate = 'Start date is required';
    if (!form.endDate) errs.endDate = 'End date is required';
    if (form.startDate && form.endDate && form.startDate > form.endDate) {
      errs.endDate = 'End date must be after start date';
    }
    if (form.percentComplete < 0 || form.percentComplete > 100) {
      errs.percentComplete = 'Must be 0–100';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);

    const projectData: Project = {
      id: existing?.id ?? generateId('proj'),
      name: form.name.trim(),
      programId: form.programId,
      description: form.description.trim(),
      projectManager: form.projectManager.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      status: form.status,
      priority: form.priority,
      percentComplete: form.percentComplete,
      resourcesAllocated: form.resourcesAllocated,
      resourcesAvailable: form.resourcesAvailable,
      phase: form.phase,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      milestones,
      risks,
      statusUpdates: existing?.statusUpdates ?? [],
      dependencies: existing?.dependencies ?? [],
      archived: existing?.archived ?? false,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (isEditing) {
      updateProject(id!, projectData);
    } else {
      addProject(projectData);
    }

    setTimeout(() => {
      navigate(isEditing ? `/projects/${id}` : '/projects');
    }, 300);
  };

  // ── Milestone helpers ─────────────────────────────────────────────────────
  const addMilestone = () => {
    setMilestones((prev) => [...prev, {
      id: generateId('ms'),
      name: '',
      dueDate: '',
      status: 'upcoming',
    }]);
  };

  const updateMilestone = (idx: number, field: keyof Milestone, value: string) => {
    setMilestones((prev) => prev.map((m, i) => i === idx ? { ...m, [field]: value } : m));
  };

  const removeMilestone = (idx: number) => {
    setMilestones((prev) => prev.filter((_, i) => i !== idx));
  };

  // ── Risk helpers ──────────────────────────────────────────────────────────
  const addRisk = () => {
    setRisks((prev) => [...prev, {
      id: generateId('r'),
      title: '',
      description: '',
      severity: 'medium',
      probability: 'medium',
      impact: 'medium',
      owner: '',
      mitigation: '',
      status: 'open',
      raisedDate: new Date().toISOString().slice(0, 10),
    }]);
  };

  const updateRisk = (idx: number, field: keyof Risk, value: string) => {
    setRisks((prev) => prev.map((r, i) => i === idx ? { ...r, [field]: value } : r));
  };

  const removeRisk = (idx: number) => {
    setRisks((prev) => prev.filter((_, i) => i !== idx));
  };

  const sectionHeader = (label: string) => (
    <div className="flex items-center gap-3 mb-4">
      <h3 className="text-sm font-semibold text-white">{label}</h3>
      <div className="flex-1 h-px" style={{ background: '#21262D' }} />
    </div>
  );

  const errStyle = { color: '#EF4444', fontSize: 11, marginTop: 2 };

  return (
    <div className="flex flex-col h-full">
      <PageHeader
        title={isEditing ? `Edit: ${existing?.name ?? '…'}` : 'New Project'}
        subtitle={isEditing ? 'Update project details' : 'Create a new project in your portfolio'}
        actions={
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm"
            style={{ color: '#8B949E', background: '#21262D', border: '1px solid #30363D' }}
          >
            <ArrowLeft size={13} /> Cancel
          </button>
        }
      />

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* ── Core Details ─────────────────────────────────────────────── */}
        {sectionHeader('Core Details')}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="lg:col-span-2">
            <label style={labelStyle}>Project Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={set('name')}
              style={inputStyle}
              placeholder="e.g. ERP Platform Overhaul"
            />
            {errors.name && <p style={errStyle}>{errors.name}</p>}
          </div>

          <div>
            <label style={labelStyle}>Program *</label>
            <select value={form.programId} onChange={set('programId')} style={inputStyle}>
              <option value="">Select a program…</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            {errors.programId && <p style={errStyle}>{errors.programId}</p>}
          </div>

          <div>
            <label style={labelStyle}>Project Manager *</label>
            <input
              type="text"
              value={form.projectManager}
              onChange={set('projectManager')}
              list="pm-list"
              style={inputStyle}
              placeholder="e.g. Sarah Chen"
            />
            <datalist id="pm-list">
              {teamMembers.map((m) => <option key={m.id} value={m.name} />)}
            </datalist>
            {errors.projectManager && <p style={errStyle}>{errors.projectManager}</p>}
          </div>

          <div className="lg:col-span-2">
            <label style={labelStyle}>Description</label>
            <textarea
              value={form.description}
              onChange={set('description')}
              style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
              placeholder="Brief description of the project scope and objectives…"
            />
          </div>
        </div>

        {/* ── Dates & Status ───────────────────────────────────────────── */}
        {sectionHeader('Dates & Status')}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label style={labelStyle}>Start Date *</label>
            <input type="date" value={form.startDate} onChange={set('startDate')} style={inputStyle} />
            {errors.startDate && <p style={errStyle}>{errors.startDate}</p>}
          </div>
          <div>
            <label style={labelStyle}>End Date *</label>
            <input type="date" value={form.endDate} onChange={set('endDate')} style={inputStyle} />
            {errors.endDate && <p style={errStyle}>{errors.endDate}</p>}
          </div>
          <div>
            <label style={labelStyle}>RAG Status</label>
            <select value={form.status} onChange={set('status')} style={inputStyle}>
              {(Object.entries(RAG_LABELS) as [RAGStatus, string][]).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Priority</label>
            <select value={form.priority} onChange={set('priority')} style={inputStyle}>
              {['critical', 'high', 'medium', 'low'].map((v) => (
                <option key={v} value={v}>{v.charAt(0).toUpperCase() + v.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Phase</label>
            <select value={form.phase} onChange={set('phase')} style={inputStyle}>
              {['initiation', 'planning', 'execution', 'monitoring', 'closure'].map((v) => (
                <option key={v} value={v}>{v.charAt(0).toUpperCase() + v.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>% Complete</label>
            <input
              type="number"
              min={0}
              max={100}
              value={form.percentComplete}
              onChange={set('percentComplete')}
              style={inputStyle}
            />
            {errors.percentComplete && <p style={errStyle}>{errors.percentComplete}</p>}
          </div>
          <div>
            <label style={labelStyle}>Tags (comma-separated)</label>
            <input
              type="text"
              value={form.tags}
              onChange={set('tags')}
              style={inputStyle}
              placeholder="e.g. SAP, Migration, Cloud"
            />
          </div>
        </div>

        {/* ── Resources ────────────────────────────────────────────────── */}
        {sectionHeader('Resources')}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label style={labelStyle}>FTE Allocated</label>
            <input
              type="number"
              min={0}
              value={form.resourcesAllocated}
              onChange={set('resourcesAllocated')}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>FTE Available</label>
            <input
              type="number"
              min={0}
              value={form.resourcesAvailable}
              onChange={set('resourcesAvailable')}
              style={inputStyle}
            />
          </div>
        </div>

        {/* ── Milestones ────────────────────────────────────────────────── */}
        {sectionHeader('Milestones')}
        <div className="space-y-3">
          {milestones.map((ms, idx) => (
            <div
              key={ms.id}
              className="grid grid-cols-1 gap-3 p-3 rounded-lg"
              style={{ background: '#0D1117', border: '1px solid #21262D' }}
            >
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="lg:col-span-2">
                  <label style={labelStyle}>Milestone Name</label>
                  <input
                    type="text"
                    value={ms.name}
                    onChange={(e) => updateMilestone(idx, 'name', e.target.value)}
                    style={inputStyle}
                    placeholder="e.g. Phase 1 Go-Live"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Due Date</label>
                  <input
                    type="date"
                    value={ms.dueDate}
                    onChange={(e) => updateMilestone(idx, 'dueDate', e.target.value)}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Status</label>
                  <div className="flex items-center gap-2">
                    <select
                      value={ms.status}
                      onChange={(e) => updateMilestone(idx, 'status', e.target.value)}
                      style={{ ...inputStyle, flex: 1 }}
                    >
                      {['upcoming', 'in-progress', 'completed', 'overdue'].map((s) => (
                        <option key={s} value={s}>{s.replace('-', ' ')}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => removeMilestone(idx)}
                      className="p-2 rounded flex-shrink-0"
                      style={{ color: '#EF4444' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addMilestone}
            className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-md transition-colors"
            style={{ color: '#00D4AA', background: 'rgba(0,212,170,0.06)', border: '1px dashed rgba(0,212,170,0.3)' }}
          >
            <Plus size={13} /> Add Milestone
          </button>
        </div>

        {/* ── Risks ─────────────────────────────────────────────────────── */}
        {sectionHeader('Risks')}
        <div className="space-y-3">
          {risks.map((risk, idx) => (
            <div
              key={risk.id}
              className="p-3 rounded-lg space-y-3"
              style={{ background: '#0D1117', border: '1px solid #21262D' }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div>
                  <label style={labelStyle}>Risk Title</label>
                  <input
                    type="text"
                    value={risk.title}
                    onChange={(e) => updateRisk(idx, 'title', e.target.value)}
                    style={inputStyle}
                    placeholder="e.g. Data Migration Quality"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label style={labelStyle}>Severity</label>
                    <select
                      value={risk.severity}
                      onChange={(e) => updateRisk(idx, 'severity', e.target.value)}
                      style={inputStyle}
                    >
                      {['critical', 'high', 'medium', 'low'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Probability</label>
                    <select
                      value={risk.probability}
                      onChange={(e) => updateRisk(idx, 'probability', e.target.value)}
                      style={inputStyle}
                    >
                      {['high', 'medium', 'low'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Status</label>
                    <select
                      value={risk.status}
                      onChange={(e) => updateRisk(idx, 'status', e.target.value)}
                      style={inputStyle}
                    >
                      {['open', 'mitigated', 'closed', 'accepted'].map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                <div>
                  <label style={labelStyle}>Risk Owner</label>
                  <input
                    type="text"
                    value={risk.owner}
                    onChange={(e) => updateRisk(idx, 'owner', e.target.value)}
                    style={inputStyle}
                    placeholder="Name"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Description</label>
                  <input
                    type="text"
                    value={risk.description}
                    onChange={(e) => updateRisk(idx, 'description', e.target.value)}
                    style={inputStyle}
                    placeholder="Describe the risk"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Mitigation</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={risk.mitigation}
                      onChange={(e) => updateRisk(idx, 'mitigation', e.target.value)}
                      style={{ ...inputStyle, flex: 1 }}
                      placeholder="Mitigation action"
                    />
                    <button
                      type="button"
                      onClick={() => removeRisk(idx)}
                      className="p-2 rounded flex-shrink-0"
                      style={{ color: '#EF4444' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addRisk}
            className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-md"
            style={{ color: '#F59E0B', background: 'rgba(245,158,11,0.06)', border: '1px dashed rgba(245,158,11,0.3)' }}
          >
            <Plus size={13} /> Add Risk
          </button>
        </div>

        {/* ── Submit ─────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-end gap-3 pt-4 pb-8" style={{ borderTop: '1px solid #21262D' }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-md text-sm"
            style={{ color: '#8B949E', background: '#21262D', border: '1px solid #30363D' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 rounded-md text-sm font-medium transition-opacity"
            style={{ background: '#00D4AA', color: '#0D1117', opacity: saving ? 0.7 : 1 }}
          >
            <Save size={14} />
            {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Project'}
          </button>
        </div>
      </form>
    </div>
  );
};
