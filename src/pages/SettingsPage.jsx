import { useMemo, useState } from 'react';
import { Building2, Plus, Shield, Trash2 } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useInsurance } from '../hooks/useInsurance';

export function SettingsPage() {
  const {
    entries,
    insurers,
    insTypes,
    addInsurer,
    deleteInsurer,
    addInsType,
    deleteInsType,
  } = useInsurance();

  const [newCompany, setNewCompany] = useState('');
  const [newType, setNewType] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const policyCountByInsurer = useMemo(() => {
    const counts = {};
    entries.forEach((e) => {
      if (e.ins) counts[e.ins] = (counts[e.ins] || 0) + 1;
    });
    return counts;
  }, [entries]);

  const policyCountByType = useMemo(() => {
    const counts = {};
    entries.forEach((e) => {
      if (e.insType) counts[e.insType] = (counts[e.insType] || 0) + 1;
    });
    return counts;
  }, [entries]);

  const handleAddCompany = (e) => {
    e.preventDefault();
    if (addInsurer(newCompany)) {
      setNewCompany('');
    }
  };

  const handleAddType = (e) => {
    e.preventDefault();
    if (addInsType(newType)) {
      setNewType('');
    }
  };

  return (
    <AppLayout
      title="Settings"
      subtitle="Manage insurance companies and insurance types for the entry form"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Insurance Companies Section */}
        <div className="space-y-4">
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
                className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#0B4696] focus:ring-2 focus:ring-blue-500/15"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#0B4696] text-white text-sm font-semibold hover:bg-[#072F6B] transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </form>

          <section className="space-y-2.5">
            <h2 className="text-base font-bold text-slate-900">
              Insurance Companies ({insurers.length})
            </h2>

            {insurers.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
                No insurance companies configured yet.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs overflow-hidden">
                {insurers.map((company) => {
                  const count = policyCountByInsurer[company] || 0;
                  const canDelete = count === 0;
                  return (
                    <div
                      key={company}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-[#EAF1FA] text-[#0B4696] flex items-center justify-center shrink-0">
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
                          onClick={() =>
                            setConfirmDelete({ kind: 'insurer', name: company })
                          }
                          aria-label={`Remove ${company}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-colors shrink-0"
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

        {/* Insurance Types Section */}
        <div className="space-y-4">
          <form
            onSubmit={handleAddType}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
          >
            <label
              htmlFor="new-ins-type"
              className="block text-sm font-semibold text-slate-900"
            >
              Add Insurance Type
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="new-ins-type"
                type="text"
                value={newType}
                onChange={(e) => setNewType(e.target.value)}
                placeholder="e.g. Third Party + Passenger, Comprehensive"
                className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#0B4696] focus:ring-2 focus:ring-blue-500/15"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#EA6A00] text-white text-sm font-semibold hover:bg-[#C85A00] transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </form>

          <section className="space-y-2.5">
            <h2 className="text-base font-bold text-slate-900">
              Insurance Types ({insTypes.length})
            </h2>

            {insTypes.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
                No insurance types configured yet.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-xs overflow-hidden">
                {insTypes.map((type) => {
                  const count = policyCountByType[type] || 0;
                  const canDelete = count === 0;
                  return (
                    <div
                      key={type}
                      className="flex items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-[#FFF3E6] text-[#EA6A00] flex items-center justify-center shrink-0">
                          <Shield className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 text-sm truncate">
                            {type}
                          </div>
                          <div className="text-xs text-slate-500">
                            {count} {count === 1 ? 'policy' : 'policies'}
                          </div>
                        </div>
                      </div>

                      {canDelete ? (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({ kind: 'type', name: type })
                          }
                          aria-label={`Remove ${type}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-colors shrink-0"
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
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={
          confirmDelete?.kind === 'type'
            ? 'Remove Insurance Type'
            : 'Remove Insurance Company'
        }
        message={
          confirmDelete
            ? `Are you sure you want to remove "${confirmDelete.name}"?`
            : ''
        }
        confirmLabel="Remove"
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete?.kind === 'type') {
            deleteInsType(confirmDelete.name);
          } else if (confirmDelete?.kind === 'insurer') {
            deleteInsurer(confirmDelete.name);
          }
          setConfirmDelete(null);
        }}
      />
    </AppLayout>
  );
}
