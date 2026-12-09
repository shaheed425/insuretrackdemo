import { useEffect, useMemo, useState } from 'react';
import { Download, FileSpreadsheet, X } from 'lucide-react';
import {
  DEFAULT_EXPORT_SHEETS,
  EXPORT_COLUMNS,
} from '../../services/excelExportService';

const SHEET_LABELS = [
  { key: 'records', label: 'Insurance Records' },
  { key: 'dateWise', label: 'Date-wise Report' },
  { key: 'salespersonWise', label: 'Salesperson-wise Report' },
  { key: 'insurerWise', label: 'Insurer-wise Report' },
  { key: 'dueSummary', label: 'Due Summary' },
  { key: 'insured', label: 'Insured Customers' },
];

export function ExportExcelModal({
  open,
  initialFilters = {},
  entries = [],
  insurers = [],
  people = [],
  onClose,
  onConfirmExport,
}) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [insurer, setInsurer] = useState('');
  const [salesperson, setSalesperson] = useState('');
  const [sheets, setSheets] = useState(DEFAULT_EXPORT_SHEETS);
  const [selectedCols, setSelectedCols] = useState(() =>
    EXPORT_COLUMNS.map((c) => c.key)
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setFromDate(initialFilters.fromDate || '');
    setToDate(initialFilters.toDate || '');
    setInsurer(initialFilters.insurer || '');
    setSalesperson(initialFilters.salesperson || '');
    setSheets(DEFAULT_EXPORT_SHEETS);
    setSelectedCols(EXPORT_COLUMNS.map((c) => c.key));
    setError('');
  }, [open, initialFilters]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      if (fromDate && e.date < fromDate) return false;
      if (toDate && e.date > toDate) return false;
      if (insurer && e.ins !== insurer) return false;
      if (salesperson && e.sp !== salesperson) return false;
      return true;
    });
  }, [entries, fromDate, toDate, insurer, salesperson]);

  if (!open) return null;

  const toggleSheet = (key) => {
    setError('');
    setSheets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleCol = (key) => {
    setError('');
    setSelectedCols((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleExport = () => {
    const anySheet = Object.values(sheets).some(Boolean);
    if (!anySheet) {
      setError('Please select at least one worksheet to export.');
      return;
    }
    if (sheets.records && selectedCols.length === 0) {
      setError('Please select at least one column for Insurance Records.');
      return;
    }
    onConfirmExport({
      entries: filteredEntries,
      options: {
        sheets,
        columns: selectedCols,
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#EA6A00] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <div>
              <h3
                id="export-modal-title"
                className="text-base font-bold text-slate-900"
              >
                Customize Excel Export
              </h3>
              <p className="text-xs text-slate-500">
                Choose records, worksheets, and columns to download
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export options"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 py-4 space-y-5 text-sm">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* 1. Filter Records */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-slate-900">
                1. Filter Records ({filteredEntries.length} of {entries.length}{' '}
                selected)
              </h4>
              {(fromDate || toDate || insurer || salesperson) && (
                <button
                  type="button"
                  onClick={() => {
                    setFromDate('');
                    setToDate('');
                    setInsurer('');
                    setSalesperson('');
                  }}
                  className="text-xs font-semibold text-[#0B4696] hover:underline"
                >
                  Reset filters
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0B4696]"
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
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0B4696]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Insurance Company
                </label>
                <select
                  value={insurer}
                  onChange={(e) => setInsurer(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#0B4696]"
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
                  value={salesperson}
                  onChange={(e) => setSalesperson(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#0B4696]"
                >
                  <option value="">All salespersons</option>
                  {people.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 2. Worksheets */}
          <div className="space-y-2.5">
            <h4 className="font-semibold text-slate-900">
              2. Worksheets to Include
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SHEET_LABELS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(sheets[key])}
                    onChange={() => toggleSheet(key)}
                    className="w-4 h-4 accent-[#0B4696] rounded"
                  />
                  <span className="text-xs sm:text-sm font-medium text-slate-700">
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* 3. Columns for Insurance Records */}
          {sheets.records && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-slate-900">
                  3. Columns in &ldquo;Insurance Records&rdquo;
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedCols(
                      selectedCols.length === EXPORT_COLUMNS.length
                        ? []
                        : EXPORT_COLUMNS.map((c) => c.key)
                    )
                  }
                  className="text-xs font-semibold text-[#0B4696] hover:underline"
                >
                  {selectedCols.length === EXPORT_COLUMNS.length
                    ? 'Unselect all'
                    : 'Select all'}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {EXPORT_COLUMNS.map((col) => (
                  <label
                    key={col.key}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200/80 hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCols.includes(col.key)}
                      onChange={() => toggleCol(col.key)}
                      className="w-3.5 h-3.5 accent-[#0B4696] rounded"
                    />
                    <span className="text-xs text-slate-700 truncate">
                      {col.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/70 rounded-b-2xl flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA6A00] text-white text-sm font-semibold hover:bg-[#C85A00] transition-colors"
          >
            <Download className="w-4 h-4" />
            Download Excel (.xlsx)
          </button>
        </div>
      </div>
    </div>
  );
}
