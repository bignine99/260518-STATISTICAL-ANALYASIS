import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AlertCircle, ChevronDown, ChevronUp, Activity, Target, PieChart, Menu, X } from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const navGroups = [
  {
    id: 'past-projects',
    title: '과거 사업 현황 파악',
    icon: AlertCircle,
    items: [
      { id: '01', label: '01 전체 프로젝트 개요', href: '/' },
      { id: '02', label: '02 독립변수 기술통계', href: '/eda' },
      { id: '03', label: '03 종속변수 기술통계', href: '/dependent-stats' },
    ]
  },
  {
    id: 'core-metrics',
    title: '핵심 지표 요인 분석',
    icon: Activity,
    items: []
  },
  {
    id: 'budget',
    title: '예산 검증 및 추론',
    icon: Target,
    items: []
  },
  {
    id: 'prediction',
    title: '예측 및 시뮬레이션',
    icon: PieChart,
    items: []
  }
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    'past-projects': true
  });
  const location = useLocation();

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] flex overflow-hidden font-sans">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-50 w-[260px] bg-[var(--color-bg)] border-r border-[var(--color-border)] transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex flex-col shadow-sm`}
      >
        <div className="flex items-center justify-between px-6 py-6 border-b border-[var(--color-border-mid)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-[var(--color-accent)] flex items-center justify-center shadow-inner">
              <AlertCircle size={20} className="fill-current text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-[var(--color-accent)] leading-tight">
                ConOracle AI
              </span>
              <span className="text-xs text-slate-500 font-medium">
                AI Transformation
              </span>
            </div>
          </div>
          <button
            className="lg:hidden text-slate-500 hover:text-slate-800"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4">
          {navGroups.map((group) => {
            const hasItems = group.items && group.items.length > 0;
            const isExpanded = expandedGroups[group.id];
            
            return (
              <div key={group.id} className="mb-1">
                <button
                  onClick={() => hasItems && toggleGroup(group.id)}
                  className="w-full flex items-center justify-between px-6 py-3 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-muted)] transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <group.icon size={16} className="text-slate-400" />
                    <span>{group.title}</span>
                  </div>
                  {hasItems && (
                    isExpanded ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />
                  )}
                </button>
                
                {hasItems && isExpanded && (
                  <div className="mt-1 mb-2">
                    {group.items.map((item) => {
                      const isActive = location.pathname === item.href || (location.pathname === '/' && item.href === '/');
                      return (
                        <NavLink
                          key={item.id}
                          to={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center px-12 py-2 text-sm transition-colors border-l-4 ${
                            isActive 
                              ? 'bg-[var(--color-accent-subtle)] text-[var(--color-accent)] font-bold border-[var(--color-accent)]' 
                              : 'text-[var(--color-text-secondary)] border-transparent hover:bg-[var(--color-bg-muted)] hover:text-[var(--color-text-primary)]'
                          }`}
                        >
                          {item.label}
                        </NavLink>
                      )
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[var(--color-bg-subtle)]">
        {/* Header - Minimal for mobile only as requested in design */}
        <header className="h-14 flex items-center justify-between px-6 bg-[var(--color-bg)] border-b border-[var(--color-border)] z-40 lg:hidden shadow-sm">
          <button
            className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <span className="text-lg font-bold text-[var(--color-accent)]">ConOracle AI</span>
          <div className="w-6" /> {/* Spacer */}
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6 md:p-10">
          <div className="max-w-6xl mx-auto space-y-8">
            {children}
          </div>
        </main>
      </div>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
