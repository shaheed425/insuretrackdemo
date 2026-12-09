import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Users,
  BarChart3,
  Ban,
  Settings,
} from 'lucide-react';
import { BRANDING } from '../../config/branding';

export const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/records', label: 'Insurance Records', icon: ClipboardList },
  { to: '/add', label: 'Add Entry', icon: PlusCircle },
  { to: '/cancelled', label: 'Cancel Policy', icon: Ban },
  { to: '/salespersons', label: 'Salespersons', icon: Users },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 min-h-screen sticky top-0 h-screen">
      {/* Company Branding */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3">
        <img
          src={BRANDING.logoUrl}
          alt={`${BRANDING.companyName} logo`}
          className="w-11 h-11 rounded-xl object-contain bg-white border border-slate-100 p-0.5 shrink-0"
        />
        <div className="min-w-0">
          <div className="text-sm font-bold text-slate-900 truncate">
            {BRANDING.companyName}
          </div>
          <div className="text-[11px] font-medium text-amber-600 truncate">
            {BRANDING.companyTagline}
          </div>
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Main Navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#EAF1FA] text-[#0B4696] font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Icon className="w-4.5 h-4.5 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
