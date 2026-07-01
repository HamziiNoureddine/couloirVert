import { useState } from 'react';
import {
  LayoutDashboard, FileText, Users, Map, Settings,
  ChevronLeft, ChevronRight, Leaf, Bell, User,
  BarChart3, LogOut, Menu, X, FolderOpen, Globe,
  FileStack, Lock, HelpCircle
} from 'lucide-react';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  section?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard, section: 'Principal' },
  { id: 'investisseurs', label: 'Investisseurs', icon: Users, section: 'Principal' },
  { id: 'demandes', label: 'Demandes Foncières', icon: FileText, section: 'Principal', badge: 3 },
  { id: 'projets', label: 'Projets', icon: FolderOpen, section: 'Principal' },
  { id: 'geographie', label: 'Géographie', icon: Globe, section: 'Gestion' },
  { id: 'documents', label: 'Documents', icon: FileStack, section: 'Gestion' },
  { id: 'carte', label: 'Carte', icon: Map, section: 'Gestion' },
  { id: 'administration', label: 'Administration', icon: Lock, section: 'Système' },
  { id: 'parametres', label: 'Paramètres', icon: Settings, section: 'Système' },
];

interface Props {
  activeId: string;
  onNavigate: (id: string) => void;
  children: React.ReactNode;
  pageTitle: string;
  pageSubtitle?: string;
}

export default function AppLayout({ activeId, onNavigate, children, pageTitle, pageSubtitle }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
          <Leaf className="w-5 h-5 text-white" />
        </div>
        {
        !collapsed && (
          <div className="animate-fade-in">
            <p className="font-bold text-white text-sm leading-tight">Couloir Vert</p>
            <p className="text-[10px] text-primary-200 leading-tight">Gestion Foncière Agricole</p>
          </div>
        )
        }
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto custom-scrollbar">
        {['Principal', 'Gestion', 'Système'].map(section => {
          const sectionItems = NAV_ITEMS.filter(item => item.section === section);
          return (
            <div key={section}>
              {
              !collapsed && (
                <p className="text-xs font-semibold text-primary-300 uppercase tracking-wider px-3 mb-2">{section}</p>
              )
              }
              <div className="space-y-1">
                {sectionItems.map(item => {
                  const active = item.id === activeId;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
                      title={collapsed ? item.label : undefined}
                      className={`
                        w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                        transition-all duration-150 cursor-pointer text-left relative
                        ${active
                          ? 'bg-white/20 text-white shadow-sm'
                          : 'text-primary-100 hover:bg-white/10 hover:text-white'
                        }
                      `}
                    >
                      <item.icon className={`w-5 h-5 shrink-0 ${active ? 'text-white' : 'text-primary-200'}`} />
                      {!collapsed && (
                        <span className="flex-1 truncate animate-fade-in">{item.label}</span>
                      )}
                      {!collapsed && item.badge && (
                        <span className="bg-white/25 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                          {item.badge}
                        </span>
                      )}
                      {collapsed && item.badge && (
                        <span className="absolute left-7 top-1 w-2 h-2 bg-amber-400 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* User section */}
      <div className="px-3 py-4 border-t border-white/10">
        <div className={`flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0 animate-fade-in">
              <p className="text-xs font-semibold text-white truncate">Agent Foncier</p>
              <p className="text-[10px] text-primary-200 truncate">MADR · Alger</p>
            </div>
          )}
          {!collapsed && <LogOut className="w-3.5 h-3.5 text-primary-300" />}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* ---- Desktop Sidebar ---- */}
      <aside
        className={`hidden lg:flex flex-col relative shrink-0 transition-all duration-300 ease-in-out
          bg-gradient-to-b from-primary-700 to-forest-800
          ${collapsed ? 'w-[72px]' : 'w-[260px]'}
        `}
      >
        <SidebarContent />

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="absolute -right-3.5 top-20 w-7 h-7 rounded-full bg-white border border-slate-200 shadow-card flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors z-10"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </aside>

      {/* ---- Mobile sidebar overlay ---- */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed left-0 top-0 h-full w-[260px] bg-gradient-to-b from-primary-700 to-forest-800 z-50 lg:hidden animate-slide-in-right">
            <SidebarContent />
          </div>
        </>
      )}

      {/* ---- Main content ---- */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header */}
        <header className="h-16 shrink-0 bg-white border-b border-slate-200 flex items-center px-4 sm:px-6 gap-4">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileOpen(m => !m)}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div>
            <h1 className="text-base font-bold text-slate-800 leading-tight">{pageTitle}</h1>
            {pageSubtitle && <p className="text-xs text-slate-500">{pageSubtitle}</p>}
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Notifications */}
            <button className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full" />
            </button>

            {/* User avatar */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-forest-600 flex items-center justify-center">
                <span className="text-xs font-bold text-white">AF</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-slate-700">Agent Foncier</p>
                <p className="text-[10px] text-slate-400">MADR</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
