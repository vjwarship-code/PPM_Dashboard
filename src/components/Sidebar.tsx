import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Layers,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Plus,
} from 'lucide-react';
import { usePortfolioStore } from '../store/portfolioStore';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/projects', icon: FolderKanban, label: 'Projects' },
  { to: '/programs', icon: Layers, label: 'Programs' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

export const Sidebar: React.FC = () => {
  const { sidebarCollapsed, toggleSidebar } = usePortfolioStore();
  const location = useLocation();

  return (
    <aside
      className="flex flex-col h-screen sticky top-0 transition-all duration-300 ease-in-out flex-shrink-0"
      style={{
        width: sidebarCollapsed ? 60 : 220,
        background: '#0D1117',
        borderRight: '1px solid #21262D',
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center h-14 px-3 flex-shrink-0"
        style={{ borderBottom: '1px solid #21262D' }}
      >
        <div
          className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0"
          style={{ background: 'rgba(0,212,170,0.12)', border: '1px solid rgba(0,212,170,0.3)' }}
        >
          <TrendingUp size={16} color="#00D4AA" />
        </div>
        {!sidebarCollapsed && (
          <div className="ml-2.5 overflow-hidden">
            <div className="text-sm font-semibold text-white leading-tight whitespace-nowrap">
              Portfolio
            </div>
            <div
              className="text-[10px] font-mono uppercase tracking-widest leading-tight"
              style={{ color: '#00D4AA' }}
            >
              Command
            </div>
          </div>
        )}
      </div>

      {/* Add Project shortcut */}
      <div className="px-2 py-2 flex-shrink-0" style={{ borderBottom: '1px solid #21262D' }}>
        <NavLink
          to="/projects/new"
          className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md transition-colors group"
          style={({ isActive }) => ({
            background: isActive ? 'rgba(0,212,170,0.1)' : 'transparent',
          })}
          title="New Project"
        >
          {({ isActive }) => (
            <>
              <div
                className="flex items-center justify-center w-5 h-5 rounded flex-shrink-0"
                style={{
                  background: isActive ? 'rgba(0,212,170,0.2)' : 'rgba(0,212,170,0.08)',
                  border: '1px solid rgba(0,212,170,0.25)',
                }}
              >
                <Plus size={11} color="#00D4AA" />
              </div>
              {!sidebarCollapsed && (
                <span className="text-xs font-medium whitespace-nowrap" style={{ color: '#00D4AA' }}>
                  New Project
                </span>
              )}
            </>
          )}
        </NavLink>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label, exact }) => {
          const isActive = exact ? location.pathname === to : location.pathname.startsWith(to) && to !== '/';
          const dashboardActive = to === '/' && location.pathname === '/';

          return (
            <NavLink
              key={to}
              to={to}
              end={exact}
              title={sidebarCollapsed ? label : undefined}
              className="flex items-center gap-2.5 px-2 py-2 rounded-md transition-all duration-150 group"
              style={{
                background: (isActive || dashboardActive) ? 'rgba(0,212,170,0.08)' : 'transparent',
                color: (isActive || dashboardActive) ? '#00D4AA' : '#8B949E',
              }}
            >
              <Icon
                size={17}
                className="flex-shrink-0"
                strokeWidth={isActive || dashboardActive ? 2 : 1.5}
              />
              {!sidebarCollapsed && (
                <span className="text-sm font-medium whitespace-nowrap">{label}</span>
              )}
              {!sidebarCollapsed && (isActive || dashboardActive) && (
                <div
                  className="ml-auto w-1 h-4 rounded-full flex-shrink-0"
                  style={{ background: '#00D4AA' }}
                />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="p-2 flex-shrink-0" style={{ borderTop: '1px solid #21262D' }}>
        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center w-full py-1.5 rounded-md transition-colors"
          style={{ color: '#484F58' }}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : (
            <span className="flex items-center gap-2 text-xs">
              <ChevronLeft size={14} />
              <span>Collapse</span>
            </span>
          )}
        </button>
      </div>
    </aside>
  );
};
