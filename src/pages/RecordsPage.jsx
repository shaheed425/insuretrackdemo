import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Download, Filter, Plus, Search, X } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { RecordCard } from '../components/ui/RecordCard';
import { RecordDetailsModal } from '../components/ui/RecordDetailsModal';
import { RecordsTable } from '../components/ui/RecordsTable';
import { useInsurance } from '../hooks/useInsurance';
import { computeTotals, sortEntriesNewestFirst } from '../utils/calculations';
import { formatINR } from '../utils/formatters';

export function RecordsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    entries,
    insurers,
    people,
    deleteEntry,
    markReminderSent,
    exportExcel,
  } = useInsurance();

  const [query, setQuery] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [insurerFilter, setInsurerFilter] = useState('');
  const [salespersonFilter, setSalespersonFilter] = useState(
    () => searchParams.get('sp') || ''
  );
  const [filtersOpen, setFiltersOpen] = useState(() =>
    Boolean(searchParams.get('sp'))
  );

  const [selectedEntry, setSelectedEntry] = useState(null);
  const [confirmDeleteEntry, setConfirmDeleteEntry] = useState(null);

  const handleSalespersonChange = (val) => {
    setSalespersonFilter(val);
    if (val) {
      setSearchParams({ sp: val });
    } else {
      setSearchParams({});
    }
  };

  const clearAllFilters = () => {
    setQuery('');
    setFromDate('');
    setToDate('');
    setInsurerFilter('');
    setSalespersonFilter('');
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    fromDate || toDate || insurerFilter || salespersonFilter
  );

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = entries.filter((e) => {
      if (q) {
        const haystack = `${e.cname} ${e.pol} ${e.cid} ${e.phone || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (fromDate && e.date < fromDate) return false;
      if (toDate && e.date > toDate) return false;
      if (insurerFilter && e.ins !== insurerFilter) return false;
      if (salespersonFilter && e.sp !== salespersonFilter) return false;
      return true;
    });
    return sortEntriesNewestFirst(filtered);
  }, [entries, query, fromDate, toDate, insurerFilter, salespersonFilter]);

  const filteredTotals = useMemo(
    () => computeTotals(filteredEntries),
    [filteredEntries]
  );

  const handleExportClick = () => {
    exportExcel({
      fromDate,
      toDate,
      insurer: insurerFilter,
      salesperson: salespersonFilter,
    });
  };

  const headerActions = (
    <>
      <button
        type="button"
        onClick={() => navigate('/add')}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4696] text-white text-sm font-semibold hover:bg-[#072F6B] transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add Entry
      </button>
      <button
        type="button"
        onClick={handleExportClick}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA6A00] text-white text-sm font-semibold hover:bg-[#C85A00] transition-colors"
      >
        <Download className="w-4 h-4" />
        Export Excel
      </button>
    </>
  );

  return (
    <AppLayout
      title="Insurance Records"
      subtitle="Search, filter, view, edit, or export policy records"
      actions={headerActions}
    >
      <div className="space-y-4">
        {/* Search and Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by customer name, phone, policy no., or ID..."
              aria-label="Search records"
              className="w-full pl-10 pr-9 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1553D6] focus:ring-2 focus:ring-blue-500/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                filtersOpen || hasActiveFilters
                  ? 'border-[#1553D6] bg-blue-50 text-[#1553D6]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-[#1553D6]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleExportClick}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#EA6A00] text-white text-sm font-semibold hover:bg-[#C85A00] transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Excel</span>
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        {filtersOpen && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label
                  htmlFor="filter-from"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  From Date
                </label>
                <input
                  id="filter-from"
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1553D6]"
                />
              </div>

              <div>
                <label
                  htmlFor="filter-to"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  To Date
                </label>
                <input
                  id="filter-to"
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#1553D6]"
                />
              </div>

              <div>
                <label
                  htmlFor="filter-insurer"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Insurance Company
                </label>
                <select
                  id="filter-insurer"
                  value={insurerFilter}
                  onChange={(e) => setInsurerFilter(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1553D6]"
                >
                  <option value="">All insurers</option>
                  {insurers.map((ins) => (
                    <option key={ins} value={ins}>
                      {ins}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-sp"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Salesperson
                </label>
                <select
                  id="filter-sp"
                  value={salespersonFilter}
                  onChange={(e) => handleSalespersonChange(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#1553D6]"
                >
                  <option value="">All salespersons</option>
                  {people.map((person) => (
                    <option key={person} value={person}>
                      {person}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}

        {/* Filtered Summary Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600 px-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              <strong className="text-slate-900">{filteredEntries.length}</strong>{' '}
              {filteredEntries.length === 1 ? 'record' : 'records'}
            </span>
            <span>·</span>
            <span>
              Premium:{' '}
              <strong className="text-slate-900 tabular-nums">
                {formatINR(filteredTotals.prem)}
              </strong>
            </span>
            <span>·</span>
            <span>
              Due:{' '}
              <strong
                className={`tabular-nums ${
                  filteredTotals.due > 0 ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {formatINR(filteredTotals.due)}
              </strong>
            </span>
          </div>

          {salespersonFilter && (
            <button
              type="button"
              onClick={() => handleSalespersonChange('')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-[#1553D6] text-xs font-semibold hover:bg-blue-100"
            >
              Salesperson: {salespersonFilter}
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Empty State or Records */}
        {filteredEntries.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-600">
              No insurance records match your current search or filters.
            </p>
            {(query || hasActiveFilters) && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden lg:block">
              <RecordsTable
                entries={filteredEntries}
                onView={setSelectedEntry}
                onEdit={(entry) => navigate(`/edit/${entry.id}`)}
                onDelete={setConfirmDeleteEntry}
                onWhatsAppSent={markReminderSent}
              />
            </div>

            {/* Mobile & Tablet Cards */}
            <div className="lg:hidden space-y-3">
              {filteredEntries.map((entry) => (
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
          </>
        )}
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
