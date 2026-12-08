import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { useInsurance } from '../hooks/useInsurance';
import { groupEntries } from '../utils/calculations';
import {
  formatDateDMY,
  formatINR,
  formatMonthLabel,
} from '../utils/formatters';

const REPORT_TABS = ['Daily', 'Monthly', 'Insurer', 'Sales Due', 'Outstanding'];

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

export function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { entries, totals, exportExcel } = useInsurance();

  const tabParam = searchParams.get('tab');
  const activeTab = REPORT_TABS.includes(tabParam) ? tabParam : 'Daily';

  const setTab = (tab) => {
    setSearchParams({ tab });
  };

  const dailyRows = useMemo(
    () => groupEntries(entries, (e) => e.date).reverse(),
    [entries]
  );

  const monthlyRows = useMemo(
    () => groupEntries(entries, (e) => e.date.slice(0, 7)).reverse(),
    [entries]
  );

  const insurerRows = useMemo(
    () => groupEntries(entries, (e) => e.ins),
    [entries]
  );

  const salesDueRows = useMemo(
    () => groupEntries(entries, (e) => e.sp),
    [entries]
  );

  const outstandingRows = useMemo(
    () => [...salesDueRows].sort((a, b) => b.due - a.due),
    [salesDueRows]
  );

  const headerActions = (
    <button
      type="button"
      onClick={exportExcel}
      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
    >
      <Download className="w-4 h-4" />
      Export Excel (.xlsx)
    </button>
  );

  return (
    <AppLayout
      title="Reports"
      subtitle="Financial breakdowns by date, month, insurer, and salesperson"
      actions={headerActions}
    >
      <div className="space-y-5">
        {/* Tabs + Mobile Export */}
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
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[#1553D6] text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={exportExcel}
            className="lg:hidden w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Excel (.xlsx)
          </button>
        </div>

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
      </div>
    </AppLayout>
  );
}
