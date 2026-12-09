import { Link } from 'react-router-dom';
import { Ban, Settings } from 'lucide-react';
import { BRANDING } from '../../config/branding';

export function MobileHeader({ title }) {
  return (
    <header className="lg:hidden sticky top-0 z-30 bg-[#0B4696] border-b-2 border-[#EA6A00] text-white px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-3 max-w-3xl mx-auto">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={BRANDING.logoUrl}
            alt={`${BRANDING.companyName} logo`}
            className="w-10 h-10 rounded-xl object-contain bg-white p-0.5 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold leading-tight truncate">
              {BRANDING.companyName}
            </div>
            <div className="text-xs text-amber-300 leading-tight truncate">
              {BRANDING.companyTagline} · {title}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            to="/cancelled"
            aria-label="Cancel Policy"
            title="Cancel Policy"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <Ban className="w-5 h-5" />
          </Link>
          <Link
            to="/settings"
            aria-label="Settings"
            title="Settings"
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <Settings className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
