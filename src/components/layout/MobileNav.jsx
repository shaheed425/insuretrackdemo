import { NavLink } from 'react-router-dom';
import {
  Home,
  ClipboardList,
  Plus,
  Users,
  BarChart3,
} from 'lucide-react';

const MOBILE_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/records', label: 'Records', icon: ClipboardList },
  { to: '/add', label: 'Add', icon: Plus, isFab: true },
  { to: '/salespersons', label: 'Sales', icon: Users },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

export function MobileNav() {
  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(15,23,42,0.05)]"
    >
      <div className="grid grid-cols-5 max-w-lg mx-auto">
        {MOBILE_ITEMS.map(({ to, label, icon: Icon, end, isFab }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2 min-h-[56px] text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#0B4696] font-semibold' : 'text-slate-500'
              }`
            }
          >
            {isFab ? (
              <>
                <span className="w-11 h-11 -mt-6 mb-0.5 rounded-full bg-[#0B4696] text-white flex items-center justify-center shadow-md shadow-[#0B4696]/30 ring-2 ring-[#EA6A00]/20">
                  <Icon className="w-5 h-5" />
                </span>
                <span>{label}</span>
              </>
            ) : (
              <>
                <Icon className="w-5 h-5 mb-0.5" />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
