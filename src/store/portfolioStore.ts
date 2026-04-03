import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PortfolioState, Project, Program, TeamMember, AppSettings } from '../types';
import { sampleProjects, samplePrograms, sampleTeamMembers, defaultSettings } from '../data/sampleData';

export const usePortfolioStore = create<PortfolioState>()(
  persist(
    (set) => ({
      projects: sampleProjects,
      programs: samplePrograms,
      teamMembers: sampleTeamMembers,
      settings: defaultSettings,
      sidebarCollapsed: false,

      // ── Project Actions ─────────────────────────────────────────────────────
      addProject: (project: Project) =>
        set((state) => ({ projects: [...state.projects, project] })),

      updateProject: (id: string, updates: Partial<Project>) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
          ),
        })),

      archiveProject: (id: string) =>
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === id ? { ...p, archived: true, updatedAt: new Date().toISOString() } : p
          ),
        })),

      deleteProject: (id: string) =>
        set((state) => ({ projects: state.projects.filter((p) => p.id !== id) })),

      // ── Program Actions ─────────────────────────────────────────────────────
      addProgram: (program: Program) =>
        set((state) => ({ programs: [...state.programs, program] })),

      updateProgram: (id: string, updates: Partial<Program>) =>
        set((state) => ({
          programs: state.programs.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),

      deleteProgram: (id: string) =>
        set((state) => ({ programs: state.programs.filter((p) => p.id !== id) })),

      // ── Team Member Actions ─────────────────────────────────────────────────
      addTeamMember: (member: TeamMember) =>
        set((state) => ({ teamMembers: [...state.teamMembers, member] })),

      updateTeamMember: (id: string, updates: Partial<TeamMember>) =>
        set((state) => ({
          teamMembers: state.teamMembers.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          ),
        })),

      deleteTeamMember: (id: string) =>
        set((state) => ({ teamMembers: state.teamMembers.filter((m) => m.id !== id) })),

      // ── Settings ────────────────────────────────────────────────────────────
      updateSettings: (updates: Partial<AppSettings>) =>
        set((state) => ({ settings: { ...state.settings, ...updates } })),

      // ── UI ──────────────────────────────────────────────────────────────────
      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    {
      name: 'portfolio-management-store',
      // Only persist data, not derived computed values
      partialize: (state) => ({
        projects: state.projects,
        programs: state.programs,
        teamMembers: state.teamMembers,
        settings: state.settings,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);
