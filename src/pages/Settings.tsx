import React, { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X, RefreshCw } from 'lucide-react';
import { usePortfolioStore } from '../store/portfolioStore';
import { PageHeader } from '../components/PageHeader';
import { SectionCard } from '../components/SectionCard';
import type { Program, TeamMember } from '../types';
import { generateId } from '../utils/helpers';

const inputStyle: React.CSSProperties = {
  background: '#0D1117',
  border: '1px solid #30363D',
  borderRadius: 6,
  color: '#E6EDF3',
  fontSize: 13,
  padding: '7px 10px',
  outline: 'none',
};

const PROGRAM_COLORS = ['#00D4AA', '#3B82F6', '#A855F7', '#F59E0B', '#EF4444', '#10B981', '#EC4899', '#6366F1'];

export const Settings: React.FC = () => {
  const {
    programs, teamMembers, settings,
    addProgram, updateProgram, deleteProgram,
    addTeamMember, updateTeamMember, deleteTeamMember,
    updateSettings,
  } = usePortfolioStore();

  // ── Program editing state ─────────────────────────────────────────────────
  const [editingProgram, setEditingProgram] = useState<string | null>(null);
  const [newProgram, setNewProgram] = useState(false);
  const [programForm, setProgramForm] = useState({ name: '', description: '', owner: '', startDate: '', endDate: '', color: PROGRAM_COLORS[0] });

  // ── Team member editing state ─────────────────────────────────────────────
  const [editingMember, setEditingMember] = useState<string | null>(null);
  const [newMember, setNewMember] = useState(false);
  const [memberForm, setMemberForm] = useState({ name: '', role: '', email: '' });

  // ── RAG threshold state ────────────────────────────────────────────────────
  const [thresholds, setThresholds] = useState(settings.ragThresholds);
  const [thresholdsSaved, setThresholdsSaved] = useState(false);

  const saveThresholds = () => {
    updateSettings({ ragThresholds: thresholds });
    setThresholdsSaved(true);
    setTimeout(() => setThresholdsSaved(false), 2000);
  };

  const saveProgram = () => {
    if (!programForm.name.trim()) return;
    if (editingProgram) {
      updateProgram(editingProgram, programForm);
      setEditingProgram(null);
    } else {
      addProgram({
        id: generateId('prog'),
        ...programForm,
        createdAt: new Date().toISOString(),
      } as Program);
      setNewProgram(false);
    }
    setProgramForm({ name: '', description: '', owner: '', startDate: '', endDate: '', color: PROGRAM_COLORS[0] });
  };

  const startEditProgram = (prog: Program) => {
    setEditingProgram(prog.id);
    setProgramForm({
      name: prog.name,
      description: prog.description,
      owner: prog.owner,
      startDate: prog.startDate,
      endDate: prog.endDate,
      color: prog.color,
    });
    setNewProgram(false);
  };

  const saveMember = () => {
    if (!memberForm.name.trim()) return;
    if (editingMember) {
      updateTeamMember(editingMember, memberForm);
      setEditingMember(null);
    } else {
      addTeamMember({ id: generateId('tm'), ...memberForm } as TeamMember);
      setNewMember(false);
    }
    setMemberForm({ name: '', role: '', email: '' });
  };

  const startEditMember = (m: TeamMember) => {
    setEditingMember(m.id);
    setMemberForm({ name: m.name, role: m.role, email: m.email ?? '' });
    setNewMember(false);
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 11,
    color: '#8B949E',
    marginBottom: 3,
    fontFamily: 'DM Mono, monospace',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  };

  const InlineForm = ({ children, onSave, onCancel }: { children: React.ReactNode; onSave: () => void; onCancel: () => void }) => (
    <div className="p-3 rounded-lg space-y-3" style={{ background: '#0D1117', border: '1px solid #30363D' }}>
      {children}
      <div className="flex items-center gap-2 justify-end">
        <button onClick={onCancel} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded" style={{ color: '#8B949E', background: '#21262D' }}>
          <X size={11} /> Cancel
        </button>
        <button onClick={onSave} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded font-medium" style={{ background: '#00D4AA', color: '#0D1117' }}>
          <Check size={11} /> Save
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Settings" subtitle="Manage programs, team members, and portfolio configuration" />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">

        {/* ── Programs ──────────────────────────────────────────────────── */}
        <SectionCard
          title="Programs"
          subtitle="Manage portfolio programs"
          actions={
            <button
              onClick={() => { setNewProgram(true); setEditingProgram(null); setProgramForm({ name: '', description: '', owner: '', startDate: '', endDate: '', color: PROGRAM_COLORS[0] }); }}
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded"
              style={{ background: 'rgba(0,212,170,0.1)', color: '#00D4AA', border: '1px solid rgba(0,212,170,0.25)' }}
            >
              <Plus size={12} /> Add Program
            </button>
          }
        >
          <div className="space-y-2">
            {newProgram && (
              <InlineForm onSave={saveProgram} onCancel={() => setNewProgram(false)}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label style={labelStyle}>Name *</label>
                    <input type="text" value={programForm.name} onChange={(e) => setProgramForm((p) => ({ ...p, name: e.target.value }))} style={inputStyle} placeholder="Program name" />
                  </div>
                  <div>
                    <label style={labelStyle}>Owner</label>
                    <input type="text" value={programForm.owner} onChange={(e) => setProgramForm((p) => ({ ...p, owner: e.target.value }))} style={inputStyle} placeholder="Program owner" />
                  </div>
                  <div className="col-span-2">
                    <label style={labelStyle}>Description</label>
                    <input type="text" value={programForm.description} onChange={(e) => setProgramForm((p) => ({ ...p, description: e.target.value }))} style={inputStyle} placeholder="Brief description" />
                  </div>
                  <div>
                    <label style={labelStyle}>Start Date</label>
                    <input type="date" value={programForm.startDate} onChange={(e) => setProgramForm((p) => ({ ...p, startDate: e.target.value }))} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>End Date</label>
                    <input type="date" value={programForm.endDate} onChange={(e) => setProgramForm((p) => ({ ...p, endDate: e.target.value }))} style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Color</label>
                    <div className="flex gap-2 flex-wrap">
                      {PROGRAM_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setProgramForm((p) => ({ ...p, color: c }))}
                          className="w-6 h-6 rounded-full flex-shrink-0 transition-transform"
                          style={{
                            background: c,
                            transform: programForm.color === c ? 'scale(1.3)' : undefined,
                            outline: programForm.color === c ? `2px solid ${c}` : undefined,
                            outlineOffset: 2,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </InlineForm>
            )}

            {programs.map((prog) => (
              <div key={prog.id}>
                {editingProgram === prog.id ? (
                  <InlineForm onSave={saveProgram} onCancel={() => setEditingProgram(null)}>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label style={labelStyle}>Name *</label>
                        <input type="text" value={programForm.name} onChange={(e) => setProgramForm((p) => ({ ...p, name: e.target.value }))} style={inputStyle} />
                      </div>
                      <div>
                        <label style={labelStyle}>Owner</label>
                        <input type="text" value={programForm.owner} onChange={(e) => setProgramForm((p) => ({ ...p, owner: e.target.value }))} style={inputStyle} />
                      </div>
                      <div className="col-span-2">
                        <label style={labelStyle}>Description</label>
                        <input type="text" value={programForm.description} onChange={(e) => setProgramForm((p) => ({ ...p, description: e.target.value }))} style={inputStyle} />
                      </div>
                      <div>
                        <label style={labelStyle}>Color</label>
                        <div className="flex gap-2 flex-wrap">
                          {PROGRAM_COLORS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setProgramForm((p) => ({ ...p, color: c }))}
                              className="w-6 h-6 rounded-full flex-shrink-0"
                              style={{
                                background: c,
                                transform: programForm.color === c ? 'scale(1.3)' : undefined,
                                outline: programForm.color === c ? `2px solid ${c}` : undefined,
                                outlineOffset: 2,
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </InlineForm>
                ) : (
                  <div
                    className="flex items-center justify-between p-3 rounded-lg"
                    style={{ background: '#0D1117', border: `1px solid ${prog.color}25` }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: prog.color }} />
                      <div>
                        <p className="text-sm font-medium text-white">{prog.name}</p>
                        <p className="text-xs" style={{ color: '#6E7681' }}>{prog.description}</p>
                        <p className="text-xs" style={{ color: '#8B949E' }}>Owner: {prog.owner}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => startEditProgram(prog)} className="p-1.5 rounded" style={{ color: '#6E7681' }}>
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${prog.name}"? This cannot be undone.`)) deleteProgram(prog.id);
                        }}
                        className="p-1.5 rounded"
                        style={{ color: '#EF4444' }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </SectionCard>

        {/* ── Team Members ──────────────────────────────────────────────── */}
        <SectionCard
          title="Team Members"
          subtitle="Manage project managers and team members"
          actions={
            <button
              onClick={() => { setNewMember(true); setEditingMember(null); setMemberForm({ name: '', role: '', email: '' }); }}
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded"
              style={{ background: 'rgba(0,212,170,0.1)', color: '#00D4AA', border: '1px solid rgba(0,212,170,0.25)' }}
            >
              <Plus size={12} /> Add Member
            </button>
          }
        >
          <div className="space-y-2">
            {newMember && (
              <InlineForm onSave={saveMember} onCancel={() => setNewMember(false)}>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label style={labelStyle}>Name *</label>
                    <input type="text" value={memberForm.name} onChange={(e) => setMemberForm((m) => ({ ...m, name: e.target.value }))} style={inputStyle} placeholder="Full name" />
                  </div>
                  <div>
                    <label style={labelStyle}>Role</label>
                    <input type="text" value={memberForm.role} onChange={(e) => setMemberForm((m) => ({ ...m, role: e.target.value }))} style={inputStyle} placeholder="e.g. Project Manager" />
                  </div>
                  <div>
                    <label style={labelStyle}>Email</label>
                    <input type="email" value={memberForm.email} onChange={(e) => setMemberForm((m) => ({ ...m, email: e.target.value }))} style={inputStyle} placeholder="email@company.com" />
                  </div>
                </div>
              </InlineForm>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
              {teamMembers.map((member) => (
                <div key={member.id}>
                  {editingMember === member.id ? (
                    <InlineForm onSave={saveMember} onCancel={() => setEditingMember(null)}>
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label style={labelStyle}>Name *</label>
                          <input type="text" value={memberForm.name} onChange={(e) => setMemberForm((m) => ({ ...m, name: e.target.value }))} style={inputStyle} />
                        </div>
                        <div>
                          <label style={labelStyle}>Role</label>
                          <input type="text" value={memberForm.role} onChange={(e) => setMemberForm((m) => ({ ...m, role: e.target.value }))} style={inputStyle} />
                        </div>
                        <div>
                          <label style={labelStyle}>Email</label>
                          <input type="email" value={memberForm.email} onChange={(e) => setMemberForm((m) => ({ ...m, email: e.target.value }))} style={inputStyle} />
                        </div>
                      </div>
                    </InlineForm>
                  ) : (
                    <div
                      className="flex items-center justify-between p-3 rounded-lg"
                      style={{ background: '#0D1117', border: '1px solid #21262D' }}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
                          style={{ background: '#21262D', color: '#00D4AA' }}
                        >
                          {member.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{member.name}</p>
                          <p className="text-xs" style={{ color: '#6E7681' }}>
                            {member.role}{member.email ? ` · ${member.email}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => startEditMember(member)} className="p-1.5 rounded" style={{ color: '#6E7681' }}>
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Remove "${member.name}" from the team?`)) deleteTeamMember(member.id);
                          }}
                          className="p-1.5 rounded"
                          style={{ color: '#EF4444' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </SectionCard>

        {/* ── RAG Thresholds ────────────────────────────────────────────── */}
        <SectionCard
          title="RAG Thresholds"
          subtitle="Configure when projects automatically change status"
          actions={
            <button
              onClick={saveThresholds}
              className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded font-medium transition-all"
              style={{
                background: thresholdsSaved ? '#22C55E' : '#00D4AA',
                color: '#0D1117',
              }}
            >
              {thresholdsSaved ? <><Check size={11} /> Saved</> : <><RefreshCw size={11} /> Save Thresholds</>}
            </button>
          }
        >
          <div className="grid grid-cols-1 gap-6">
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider mb-3" style={{ color: '#F59E0B' }}>
                Schedule Variance
              </h4>
              <div className="space-y-3">
                <div>
                  <label style={{ ...labelStyle, color: '#F59E0B' }}>Amber threshold (days late)</label>
                  <input
                    type="number"
                    min={0}
                    value={thresholds.scheduleVarianceAmber}
                    onChange={(e) => setThresholds((t) => ({ ...t, scheduleVarianceAmber: Number(e.target.value) }))}
                    style={{ ...inputStyle, width: 100 }}
                  />
                  <p className="text-xs mt-1" style={{ color: '#6E7681' }}>
                    Project turns amber when {thresholds.scheduleVarianceAmber} days behind schedule
                  </p>
                </div>
                <div>
                  <label style={{ ...labelStyle, color: '#EF4444' }}>Red threshold (days late)</label>
                  <input
                    type="number"
                    min={0}
                    value={thresholds.scheduleVarianceRed}
                    onChange={(e) => setThresholds((t) => ({ ...t, scheduleVarianceRed: Number(e.target.value) }))}
                    style={{ ...inputStyle, width: 100 }}
                  />
                  <p className="text-xs mt-1" style={{ color: '#6E7681' }}>
                    Project turns red when {thresholds.scheduleVarianceRed} days behind schedule
                  </p>
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

      </div>
    </div>
  );
};
