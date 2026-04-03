// ─── Core Enumerations ───────────────────────────────────────────────────────

export type RAGStatus = 'green' | 'amber' | 'red' | 'blue' | 'gray';
export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type RiskSeverity = 'critical' | 'high' | 'medium' | 'low';
export type RiskStatus = 'open' | 'mitigated' | 'closed' | 'accepted';
export type MilestoneStatus = 'completed' | 'in-progress' | 'upcoming' | 'overdue';
export type ProjectPhase = 'initiation' | 'planning' | 'execution' | 'monitoring' | 'closure';

// ─── Team Member ─────────────────────────────────────────────────────────────

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email?: string;
  avatar?: string;
}

// ─── Program ─────────────────────────────────────────────────────────────────

export interface Program {
  id: string;
  name: string;
  description: string;
  owner: string;
  startDate: string;
  endDate: string;
  color: string; // hex color for visual distinction
  createdAt: string;
}

// ─── Milestone ───────────────────────────────────────────────────────────────

export interface Milestone {
  id: string;
  name: string;
  dueDate: string;
  completedDate?: string;
  status: MilestoneStatus;
  description?: string;
}

// ─── Risk ────────────────────────────────────────────────────────────────────

export interface Risk {
  id: string;
  title: string;
  description: string;
  severity: RiskSeverity;
  probability: 'high' | 'medium' | 'low';
  impact: 'high' | 'medium' | 'low';
  owner: string;
  mitigation: string;
  status: RiskStatus;
  raisedDate: string;
  reviewDate?: string;
}

// ─── Status Update ───────────────────────────────────────────────────────────

export interface StatusUpdate {
  id: string;
  date: string;
  author: string;
  status: RAGStatus;
  summary: string;
  highlights?: string[];
  concerns?: string[];
}

// ─── Dependency ──────────────────────────────────────────────────────────────

export interface Dependency {
  id: string;
  projectId: string;
  projectName: string;
  type: 'blocks' | 'blocked-by' | 'related';
  description: string;
}

// ─── Project ─────────────────────────────────────────────────────────────────

export interface Project {
  id: string;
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
  milestones: Milestone[];
  risks: Risk[];
  statusUpdates: StatusUpdate[];
  dependencies: Dependency[];
  tags: string[];
  phase: ProjectPhase;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Portfolio Health ─────────────────────────────────────────────────────────

export interface PortfolioHealth {
  score: number; // 0-100
  trend: 'up' | 'down' | 'stable';
  totalProjects: number;
  onTrack: number;
  atRisk: number;
  critical: number;
  completed: number;
  totalResourcesAllocated: number;
  totalResourcesAvailable: number;
}

// ─── RAG Thresholds ──────────────────────────────────────────────────────────

export interface RAGThresholds {
  scheduleVarianceAmber: number; // days behind schedule for amber
  scheduleVarianceRed: number;   // days behind schedule for red
  completionAmber: number; // % below expected completion for amber
  completionRed: number;   // % below expected completion for red
}

// ─── App Settings ─────────────────────────────────────────────────────────────

export interface AppSettings {
  ragThresholds: RAGThresholds;
  defaultView: 'dashboard' | 'projects' | 'programs';
  dateFormat: string;
  fiscalYearStart: number; // month 1-12
}

// ─── Store State ─────────────────────────────────────────────────────────────

export interface PortfolioState {
  projects: Project[];
  programs: Program[];
  teamMembers: TeamMember[];
  settings: AppSettings;
  sidebarCollapsed: boolean;

  // Project CRUD
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  archiveProject: (id: string) => void;
  deleteProject: (id: string) => void;

  // Program CRUD
  addProgram: (program: Program) => void;
  updateProgram: (id: string, updates: Partial<Program>) => void;
  deleteProgram: (id: string) => void;

  // Team Member CRUD
  addTeamMember: (member: TeamMember) => void;
  updateTeamMember: (id: string, updates: Partial<TeamMember>) => void;
  deleteTeamMember: (id: string) => void;

  // Settings
  updateSettings: (updates: Partial<AppSettings>) => void;

  // UI
  toggleSidebar: () => void;
}

// ─── Chart Data Helpers ───────────────────────────────────────────────────────

export interface StatusDistribution {
  name: string;
  value: number;
  color: string;
}
