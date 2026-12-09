import { useMemo, useState } from 'react';
import { Building2, Plus, Trash2 } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useInsurance } from '../hooks/useInsurance';

export function SettingsPage() {
  const { entries, insurers, addInsurer, deleteInsurer } = useInsurance();
  const [newCompany, setNewCompany] = useState('');
  const [confirmDeleteCompany, setConfirmDeleteCompany] = useState(null);

  const policyCountByInsurer = useMemo(() => {
    const counts = {};
    entries.forEach((e) => {
      if (e.ins) {
        counts[e.ins] = (counts[e.ins] || 0) + 1;
      }
    });
    return counts;
  }, [entries]);

  const handleAddCompany = (e) => {
    e.preventDefault();
    if (addInsurer(newCompany)) {
      setNewCompany('');
    }
  };

  return (
    <AppLayout
      title="Settings"
      subtitle="Manage insurance companies used in the policy entry form"
    >
      <div className="space-y-6 max-w-3xl">
        {/* Add Insurance Company */}
        <form
          onSubmit={handleAddCompany}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
        >
          <label
            htmlFor="new-insurer"
            className="block text-sm font-semibold text-slate-900"
          >
            Add Insurance Company
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="new-insurer"
              type="text"
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              placeholder="e.g. Oriental Insurance, Sukoon Insurance"
              className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1553D6] focus:ring-2 focus:ring-blue-500/15"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#0B4696] text-white text-sm font-semibold hover:bg-[#072F6B] transition-colors shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Company
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Companies added here will appear in the Insurer dropdown on the
            Add / Edit Insurance Entry form.
          </p>
        </form>

        {/* Insurance Companies List */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Insurance Companies ({insurers.length})
          </h2>

          {insurers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No insurance companies configured yet. Add one above.
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs overflow-hidden">
              {insurers.map((company) => {
                const count = policyCountByInsurer[company] || 0;
                const canDelete = count === 0;

                return (
                  <div
                    key={company}
                    className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#EAF1FA] text-[#0B4696] flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 text-sm truncate">
                          {company}
                        </div>
                        <div className="text-xs text-slate-500">
                          {count} {count === 1 ? 'policy' : 'policies'}
                        </div>
                      </div>
                    </div>

                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteCompany(company)}
                        aria-label={`Remove ${company}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 shrink-0">
                        In use
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteCompany)}
        title="Remove Insurance Company"
        message={
          confirmDeleteCompany
            ? `Are you sure you want to remove "${confirmDeleteCompany}" from the list?`
            : ''
        }
        confirmLabel="Remove"
        onCancel={() => setConfirmDeleteCompany(null)}
        onConfirm={() => {
          if (confirmDeleteCompany) {
            deleteInsurer(confirmDeleteCompany);
          }
          setConfirmDeleteCompany(null);
        }}
      />
    </AppLayout>
  );
}
