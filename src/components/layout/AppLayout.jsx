import { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { MobileHeader } from './MobileHeader';
import { MobileNav } from './MobileNav';
import { Toast } from '../ui/Toast';
import { BRANDING } from '../../config/branding';

export function AppLayout({ title, subtitle, actions, children }) {
  useEffect(() => {
    document.title = title
      ? `${title} — ${BRANDING.companyName}`
      : BRANDING.companyName;
  }, [title]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader title={title} />

        {/* Desktop Page Header */}
        <header className="hidden lg:block bg-white border-b border-slate-200 px-8 py-5">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
              )}
            </div>
            {actions && <div className="flex items-center gap-3">{actions}</div>}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 py-5 pb-24 lg:px-8 lg:py-6 lg:pb-10">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>

      <MobileNav />
      <Toast />
    </div>
  );
}
