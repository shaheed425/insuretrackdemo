import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowRight } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useInsurance } from '../hooks/useInsurance';
import { groupEntries } from '../utils/calculations';
import { formatINR } from '../utils/formatters';

export function SalespersonsPage() {
  const navigate = useNavigate();
  const {
    entries,
    people,
    share,
    addSalesperson,
    deleteSalesperson,
    updateDefaultShare,
  } = useInsurance();

  const [newName, setNewName] = useState('');
  const [shareInput, setShareInput] = useState(String(share));
  const [confirmDeletePerson, setConfirmDeletePerson] = useState(null);

  useEffect(() => {
    setShareInput(String(share));
  }, [share]);

  const statsByPerson = useMemo(() => {
    const grouped = groupEntries(entries, (e) => e.sp);
    const map = {};
    grouped.forEach((row) => {
      map[row.k] = row;
    });
    return map;
  }, [entries]);

  const handleAddPerson = (e) => {
    e.preventDefault();
    if (addSalesperson(newName)) {
      setNewName('');
    }
  };

  const handleShareBlurOrSave = () => {
    if (shareInput === String(share)) return;
    const ok = updateDefaultShare(shareInput);
    if (!ok) {
      setShareInput(String(share));
    }
  };

  return (
    <AppLayout
      title="Salespersons"
      subtitle="Manage sales team members and default agent commission share"
    >
      <div className="space-y-6">
        {/* Management Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Add Salesperson */}
          <form
            onSubmit={handleAddPerson}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
          >
            <label
              htmlFor="new-salesperson"
              className="block text-sm font-semibold text-slate-900"
            >
              Add Salesperson
            </label>
            <div className="flex gap-2.5">
              <input
                id="new-salesperson"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter salesperson name"
                className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1553D6] focus:ring-2 focus:ring-blue-500/15"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#1553D6] text-white text-sm font-semibold hover:bg-[#0B3A9E] transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
          </form>

          {/* Default Agent Share */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
            <label
              htmlFor="default-agent-share"
              className="block text-sm font-semibold text-slate-900"
            >
              Default Agent Share of Company Commission (%)
            </label>
            <div className="flex items-center gap-2.5">
              <input
                id="default-agent-share"
                type="number"
                inputMode="decimal"
                step="any"
                min="0"
                max="100"
                value={shareInput}
                onChange={(e) => setShareInput(e.target.value)}
                onBlur={handleShareBlurOrSave}
                className="flex-1 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#1553D6] focus:ring-2 focus:ring-blue-500/15"
              />
              <button
                type="button"
                onClick={handleShareBlurOrSave}
                className="px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm font-semibold hover:bg-slate-100 transition-colors shrink-0"
              >
                Apply
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Applies to future automatic calculations without altering saved
              records.
            </p>
          </div>
        </div>

        {/* Salespersons List */}
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Salespersons ({people.length})
          </h2>

          {people.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No salespersons added yet. Add a salesperson above to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {people.map((person) => {
                const stats = statsByPerson[person] || {
                  n: 0,
                  prem: 0,
                  due: 0,
                };
                const hasDue = stats.due > 0;
                const canDelete = stats.n === 0;

                return (
                  <div
                    key={person}
                    onClick={() =>
                      navigate(`/records?sp=${encodeURIComponent(person)}`)
                    }
                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs hover:border-blue-300 hover:bg-blue-50/20 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-base truncate">
                          {person}
                        </div>
                        <div className="text-xs sm:text-sm text-slate-500 mt-0.5">
                          {stats.n} {stats.n === 1 ? 'policy' : 'policies'} ·
                          Premium {formatINR(stats.prem)}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                          Due
                        </div>
                        <div
                          className={`text-sm sm:text-base font-bold tabular-nums ${
                            hasDue ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          {formatINR(stats.due)}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1553D6]">
                        View records
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>

                      {canDelete && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeletePerson(person);
                          }}
                          aria-label={`Remove ${person}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeletePerson)}
        title="Remove Salesperson"
        message={
          confirmDeletePerson
            ? `Are you sure you want to remove ${confirmDeletePerson}?`
            : ''
        }
        confirmLabel="Remove"
        onCancel={() => setConfirmDeletePerson(null)}
        onConfirm={() => {
          if (confirmDeletePerson) {
            deleteSalesperson(confirmDeletePerson);
          }
          setConfirmDeletePerson(null);
        }}
      />
    </AppLayout>
  );
}
