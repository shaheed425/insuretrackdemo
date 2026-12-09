import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Filter, X } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { useInsurance } from '../hooks/useInsurance';
import {
  computeTotals,
  groupEntries,
  sortEntriesNewestFirst,
} from '../utils/calculations';
import {
  formatDateDMY,
  formatINR,
  formatMonthLabel,
} from '../utils/formatters';
import { getPolicyStatus } from '../utils/whatsapp';

const REPORT_TABS = [
  'Daily',
  'Monthly',
  'Insurer',
  'Sales Due',
  'Outstanding',
  'Insured',
];

const STATUS_BADGE_STYLES = {
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
};

function ReportTable({ rows, keyLabel, formatKey }) {
  if (rows.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
        No data available for this report.
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">{keyLabel}</th>
                <th className="py-3.5 px-4 text-right">Entries</th>
                <th className="py-3.5 px-4 text-right">Premium</th>
                <th className="py-3.5 px-4 text-right">Company Comm.</th>
                <th className="py-3.5 px-4 text-right">Agent Comm.</th>
                <th className="py-3.5 px-4 text-right">Paid</th>
                <th className="py-3.5 px-4 text-right">Net</th>
                <th className="py-3.5 px-4 text-right">Due to Sales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.map((row) => (
                <tr key={row.k} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                    {formatKey ? formatKey(row.k) : row.k}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-600 tabular-nums">
                    {row.n}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatINR(row.prem)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-700 tabular-nums whitespace-nowrap">
                    {formatINR(row.cc)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-700 tabular-nums whitespace-nowrap">
                    {formatINR(row.ac)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-emerald-700 font-medium tabular-nums whitespace-nowrap">
                    {formatINR(row.pay)}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-700 tabular-nums whitespace-nowrap">
                    {formatINR(row.net)}
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-bold tabular-nums whitespace-nowrap ${
                      row.due > 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {formatINR(row.due)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2.5">
        {rows.map((row) => (
          <div
            key={row.k}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-slate-900 text-sm">
                {formatKey ? formatKey(row.k) : row.k}
              </span>
              <span className="font-bold text-slate-900 text-sm tabular-nums">
                {formatINR(row.prem)}
              </span>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {row.n} {row.n === 1 ? 'entry' : 'entries'} · Company comm.{' '}
              {formatINR(row.cc)} · Agent {formatINR(row.ac)}
            </div>
            <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-slate-100 text-xs">
              <span className="text-emerald-700 font-medium tabular-nums">
                Paid {formatINR(row.pay)}
              </span>
              <span
                className={`font-bold tabular-nums ${
                  row.due > 0 ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                Due {formatINR(row.due)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function InsuredList({ entries }) {
  const sorted = useMemo(() => sortEntriesNewestFirst(entries), [entries]);

  if (sorted.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
        No insured customers found for the selected category.
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4">Insured Customer</th>
                <th className="py-3.5 px-4">Policy No.</th>
                <th className="py-3.5 px-4">Insurer</th>
                <th className="py-3.5 px-4">Issue → Expire</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Premium</th>
                <th className="py-3.5 px-4 text-right">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sorted.map((entry) => {
                const status = getPolicyStatus(entry.endDate);
                const badgeClass =
                  STATUS_BADGE_STYLES[status.tone] || STATUS_BADGE_STYLES.emerald;
                return (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">
                        {entry.cname}
                      </div>
                      <div className="text-xs text-slate-500">
                        {entry.cid}
                        {entry.phone ? ` · ${entry.phone}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800 whitespace-nowrap">
                      {entry.pol}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {entry.ins}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap tabular-nums text-xs">
                      {formatDateDMY(entry.date)}
                      {entry.endDate ? ` → ${formatDateDMY(entry.endDate)}` : ''}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeClass}`}
                      >
                        {status.label}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatINR(entry.prem)}
                    </td>
                    <td
                      className={`py-3.5 px-4 text-right font-bold tabular-nums whitespace-nowrap ${
                        entry.due > 0 ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {formatINR(entry.due)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-2.5">
        {sorted.map((entry) => {
          const status = getPolicyStatus(entry.endDate);
          const badgeClass =
            STATUS_BADGE_STYLES[status.tone] || STATUS_BADGE_STYLES.emerald;
          return (
            <div
              key={entry.id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 text-sm truncate">
                    {entry.cname}
                  </div>
                  <div className="text-xs text-slate-500">
                    {entry.cid}
                    {entry.phone ? ` · ${entry.phone}` : ''}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${badgeClass}`}
                >
                  {status.label}
                </span>
              </div>

              <div className="text-xs text-slate-600">
                {entry.pol} · {entry.ins}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <span className="text-slate-500 tabular-nums">
                  {formatDateDMY(entry.date)}
                  {entry.endDate ? ` → ${formatDateDMY(entry.endDate)}` : ''}
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatINR(entry.prem)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { entries, insurers, people, exportExcel } = useInsurance();

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [insurerFilter, setInsurerFilter] = useState('');
  const [salespersonFilter, setSalespersonFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const tabParam = searchParams.get('tab');
  const activeTab = REPORT_TABS.includes(tabParam) ? tabParam : 'Daily';

  const setTab = (tab) => {
    setSearchParams({ tab });
  };

  const hasCategoryFilter = Boolean(
    insurerFilter || salespersonFilter || fromDate || toDate
  );

  const categorizedEntries = useMemo(() => {
    return entries.filter((e) => {
      if (insurerFilter && e.ins !== insurerFilter) return false;
      if (salespersonFilter && e.sp !== salespersonFilter) return false;
      if (fromDate && e.date < fromDate) return false;
      if (toDate && e.date > toDate) return false;
      return true;
    });
  }, [entries, insurerFilter, salespersonFilter, fromDate, toDate]);

  const totals = useMemo(
    () => computeTotals(categorizedEntries),
    [categorizedEntries]
  );

  const dailyRows = useMemo(
    () => groupEntries(categorizedEntries, (e) => e.date).reverse(),
    [categorizedEntries]
  );

  const monthlyRows = useMemo(
    () => groupEntries(categorizedEntries, (e) => e.date.slice(0, 7)).reverse(),
    [categorizedEntries]
  );

  const insurerRows = useMemo(
    () => groupEntries(categorizedEntries, (e) => e.ins),
    [categorizedEntries]
  );

  const salesDueRows = useMemo(
    () => groupEntries(categorizedEntries, (e) => e.sp),
    [categorizedEntries]
  );

  const outstandingRows = useMemo(
    () => [...salesDueRows].sort((a, b) => b.due - a.due),
    [salesDueRows]
  );

  const handleExportClick = () => {
    exportExcel({
      fromDate,
      toDate,
      insurer: insurerFilter,
      salesperson: salespersonFilter,
    });
  };

  const clearCategoryFilters = () => {
    setInsurerFilter('');
    setSalespersonFilter('');
    setFromDate('');
    setToDate('');
  };

  const headerActions = (
    <button
      type="button"
      onClick={handleExportClick}
      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA6A00] text-white text-sm font-semibold hover:bg-[#C85A00] transition-colors"
    >
      <Download className="w-4 h-4" />
      Export Excel (.xlsx)
    </button>
  );

  return (
    <AppLayout
      title="Reports"
      subtitle="Categorized financial breakdowns and insured customer lists"
      actions={headerActions}
    >
      <div className="space-y-4">
        {/* Tabs + Categorize & Export */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Report categories"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
          >
            {REPORT_TABS.map((tab) => {
              const isActive = tab === activeTab;
              return (
                <button
                  key={tab}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setTab(tab)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#0B4696] text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCategoryOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                categoryOpen || hasCategoryFilter
                  ? 'border-[#0B4696] bg-[#EAF1FA] text-[#0B4696]'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>Categorize</span>
              {hasCategoryFilter && (
                <span className="w-2 h-2 rounded-full bg-[#EA6A00]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleExportClick}
              className="lg:hidden flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#EA6A00] text-white text-xs sm:text-sm font-semibold hover:bg-[#C85A00] transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export Excel</span>
            </button>
          </div>
        </div>

        {/* Category Filter Panel */}
        {categoryOpen && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Insurance Company
                </label>
                <select
                  value={insurerFilter}
                  onChange={(e) => setInsurerFilter(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B4696]"
                >
                  <option value="">All companies</option>
                  {insurers.map((ins) => (
                    <option key={ins} value={ins}>
                      {ins}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Salesperson
                </label>
                <select
                  value={salespersonFilter}
                  onChange={(e) => setSalespersonFilter(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B4696]"
                >
                  <option value="">All salespersons</option>
                  {people.map((person) => (
                    <option key={person} value={person}>
                      {person}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#0B4696]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-[#0B4696]"
                />
              </div>
            </div>

            {hasCategoryFilter && (
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-500">
                  Showing {categorizedEntries.length} of {entries.length} records
                </span>
                <button
                  type="button"
                  onClick={clearCategoryFilters}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear Category
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab Content */}
        {activeTab === 'Daily' && (
          <ReportTable
            rows={dailyRows}
            keyLabel="Issue Date"
            formatKey={formatDateDMY}
          />
        )}

        {activeTab === 'Monthly' && (
          <ReportTable
            rows={monthlyRows}
            keyLabel="Month"
            formatKey={formatMonthLabel}
          />
        )}

        {activeTab === 'Insurer' && (
          <ReportTable rows={insurerRows} keyLabel="Insurer" />
        )}

        {activeTab === 'Sales Due' && (
          <ReportTable rows={salesDueRows} keyLabel="Salesperson" />
        )}

        {activeTab === 'Outstanding' && (
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200 border-l-4 border-l-rose-600 p-6 text-center shadow-xs">
              <div className="text-xs sm:text-sm font-medium text-slate-500">
                Total Outstanding Due to Sales
              </div>
              <div className="mt-1.5 text-3xl sm:text-4xl font-bold text-rose-600 tabular-nums">
                {formatINR(totals.due)}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-bold text-slate-900">
                By Salesperson
              </h2>
              <ReportTable rows={outstandingRows} keyLabel="Salesperson" />
            </div>
          </div>
        )}

        {activeTab === 'Insured' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600 px-1">
              <span>
                <strong className="text-slate-900">
                  {categorizedEntries.length}
                </strong>{' '}
                insured {categorizedEntries.length === 1 ? 'policy' : 'policies'}
              </span>
              <span>·</span>
              <span>
                Total Premium:{' '}
                <strong className="text-slate-900 tabular-nums">
                  {formatINR(totals.prem)}
                </strong>
              </span>
            </div>
            <InsuredList entries={categorizedEntries} />
          </div>
        )}
      </div>
    </AppLayout>
  );
}
