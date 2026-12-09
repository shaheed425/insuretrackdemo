import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ban, Download, Plus, ArrowRight } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { RecordCard } from '../components/ui/RecordCard';
import { RecordDetailsModal } from '../components/ui/RecordDetailsModal';
import { SummaryCards } from '../components/ui/SummaryCards';
import { useInsurance } from '../hooks/useInsurance';
import { groupEntries, sortEntriesNewestFirst } from '../utils/calculations';
import { formatINR } from '../utils/formatters';

export function DashboardPage() {
  const navigate = useNavigate();
  const { entries, totals, deleteEntry, markReminderSent, exportExcel } =
    useInsurance();
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [confirmDeleteEntry, setConfirmDeleteEntry] = useState(null);

  const duesBySalesperson = useMemo(() => {
    return groupEntries(entries, (e) => e.sp).sort((a, b) => b.due - a.due);
  }, [entries]);

  const maxDue = useMemo(() => {
    return Math.max(...duesBySalesperson.map((d) => d.due), 1);
  }, [duesBySalesperson]);

  const recentEntries = useMemo(() => {
    return sortEntriesNewestFirst(entries).slice(0, 5);
  }, [entries]);

  const headerActions = (
    <>
      <button
        type="button"
        onClick={() => navigate('/add')}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4696] text-white text-sm font-semibold hover:bg-[#072F6B] transition-colors shadow-xs"
      >
        <Plus className="w-4 h-4" />
        Add New Entry
      </button>
      <button
        type="button"
        onClick={() => navigate('/cancelled/add')}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors shadow-xs"
      >
        <Ban className="w-4 h-4" />
        Add Cancel Policy
      </button>
      <button
        type="button"
        onClick={exportExcel}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA6A00] text-white text-sm font-semibold hover:bg-[#C85A00] transition-colors shadow-xs"
      >
        <Download className="w-4 h-4" />
        Export Excel (.xlsx)
      </button>
    </>
  );

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Overview of policies, commissions, and outstanding dues"
      actions={headerActions}
    >
      <div className="space-y-6">
        {/* 6 Summary Cards */}
        <SummaryCards totals={totals} policyCount={entries.length} />

        {/* Mobile / Tablet Primary Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => navigate('/add')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-xl bg-[#0B4696] text-white text-sm font-semibold hover:bg-[#072F6B] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Entry
          </button>
          <button
            type="button"
            onClick={() => navigate('/cancelled/add')}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors"
          >
            <Ban className="w-4 h-4" />
            Add Cancel Policy
          </button>
          <button
            type="button"
            onClick={exportExcel}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 min-h-[48px] rounded-xl bg-[#EA6A00] text-white text-sm font-semibold hover:bg-[#C85A00] transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Excel (.xlsx)
          </button>
        </div>

        {/* Dues Summary (Full-width compact grid to avoid vertical whitespace) */}
        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-base font-bold text-slate-900">Dues Summary</h2>
            <Link
              to="/reports?tab=Sales%20Due"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0B4696] hover:text-[#072F6B]"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {duesBySalesperson.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              No dues data available.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {duesBySalesperson.map((item) => {
                const pct = Math.max(
                  0,
                  Math.min(100, (item.due / maxDue) * 100)
                );
                return (
                  <div
                    key={item.k}
                    className="rounded-xl bg-slate-50/70 border border-slate-100 p-3"
                  >
                    <div className="flex items-center justify-between text-xs sm:text-sm mb-1.5">
                      <span className="font-semibold text-slate-700 truncate">
                        {item.k}
                      </span>
                      <span
                        className={`font-bold tabular-nums shrink-0 ${
                          item.due > 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {formatINR(item.due)}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0B4696] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Entries (Responsive multi-column compact card grid) */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Recent Entries
            </h2>
            <Link
              to="/records"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0B4696] hover:text-[#072F6B]"
            >
              See All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentEntries.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No insurance entries yet. Click &ldquo;Add New Entry&rdquo; to
              create your first record.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {recentEntries.map((entry) => (
                <RecordCard
                  key={entry.id}
                  entry={entry}
                  onClick={setSelectedEntry}
                  onEdit={(item) => navigate(`/edit/${item.id}`)}
                  onDelete={setConfirmDeleteEntry}
                  onWhatsAppSent={markReminderSent}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <RecordDetailsModal
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
        onEdit={(entry) => {
          setSelectedEntry(null);
          navigate(`/edit/${entry.id}`);
        }}
        onDelete={(entry) => {
          setSelectedEntry(null);
          setConfirmDeleteEntry(entry);
        }}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteEntry)}
        title="Delete Insurance Record"
        message={
          confirmDeleteEntry
            ? `Are you sure you want to permanently delete ${confirmDeleteEntry.pol} for ${confirmDeleteEntry.cname}?`
            : ''
        }
        onCancel={() => setConfirmDeleteEntry(null)}
        onConfirm={() => {
          if (confirmDeleteEntry) {
            deleteEntry(confirmDeleteEntry.id);
          }
          setConfirmDeleteEntry(null);
        }}
      />
    </AppLayout>
  );
}
