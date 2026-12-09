import React, {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_INSURANCE_TYPES, DEFAULT_INSURERS } from '../data/seedData';
import { exportInsuranceWorkbook } from '../services/excelExportService';
import { storageService } from '../services/storageService';
import { computeTotals } from '../utils/calculations';
import { round2 } from '../utils/formatters';
import { ExportExcelModal } from '../components/ui/ExportExcelModal';

export const InsuranceContext = createContext(null);

export function InsuranceProvider({ children }) {
  const [data, setData] = useState(() => storageService.loadAppData());
  const [toast, setToast] = useState(null);
  const [exportModalState, setExportModalState] = useState({
    open: false,
    initialFilters: {},
  });
  const toastTimerRef = useRef(null);

  useEffect(() => {
    storageService.saveAppData(data);
  }, [data]);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type, id: Date.now() });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast(null);
  }, []);

  const insurers = useMemo(() => {
    const base = Array.isArray(data.insurers)
      ? data.insurers
      : DEFAULT_INSURERS;
    const fromEntries = data.entries
      .map((e) => e.ins)
      .filter((ins) => typeof ins === 'string' && ins.trim().length > 0);
    return [...new Set([...base, ...fromEntries])];
  }, [data.insurers, data.entries]);

  const insTypes = useMemo(() => {
    const base = Array.isArray(data.insTypes)
      ? data.insTypes
      : DEFAULT_INSURANCE_TYPES;
    const fromEntries = data.entries
      .map((e) => e.insType)
      .filter((t) => typeof t === 'string' && t.trim().length > 0);
    return [...new Set([...base, ...fromEntries])];
  }, [data.insTypes, data.entries]);

  const totals = useMemo(() => computeTotals(data.entries), [data.entries]);

  const addEntry = useCallback(
    (entryData) => {
      setData((prev) => {
        const nextId =
          Math.max(0, ...prev.entries.map((e) => Number(e.id) || 0)) + 1;
        return {
          ...prev,
          entries: [...prev.entries, { ...entryData, id: nextId }],
        };
      });
      showToast('Insurance entry saved');
    },
    [showToast]
  );

  const updateEntry = useCallback(
    (id, entryData) => {
      const numericId = Number(id);
      setData((prev) => ({
        ...prev,
        entries: prev.entries.map((e) =>
          Number(e.id) === numericId ? { ...entryData, id: numericId } : e
        ),
      }));
      showToast('Insurance entry updated');
    },
    [showToast]
  );

  const deleteEntry = useCallback(
    (id) => {
      const numericId = Number(id);
      setData((prev) => ({
        ...prev,
        entries: prev.entries.filter((e) => Number(e.id) !== numericId),
      }));
      showToast('Record deleted');
    },
    [showToast]
  );

  const markReminderSent = useCallback((id, sentDate) => {
    const numericId = Number(id);
    setData((prev) => ({
      ...prev,
      entries: prev.entries.map((e) =>
        Number(e.id) === numericId ? { ...e, reminderSentOn: sentDate } : e
      ),
    }));
  }, []);

  const cancelledPolicies = useMemo(
    () => (Array.isArray(data.cancelledPolicies) ? data.cancelledPolicies : []),
    [data.cancelledPolicies]
  );

  const addCancelledPolicy = useCallback(
    (payload) => {
      setData((prev) => {
        const list = Array.isArray(prev.cancelledPolicies)
          ? prev.cancelledPolicies
          : [];
        const nextId = Math.max(0, ...list.map((c) => Number(c.id) || 0)) + 1;
        return {
          ...prev,
          cancelledPolicies: [...list, { ...payload, id: nextId }],
        };
      });
      showToast('Cancelled policy saved');
    },
    [showToast]
  );

  const updateCancelledPolicy = useCallback(
    (id, payload) => {
      const numericId = Number(id);
      setData((prev) => ({
        ...prev,
        cancelledPolicies: (
          Array.isArray(prev.cancelledPolicies) ? prev.cancelledPolicies : []
        ).map((c) => (Number(c.id) === numericId ? { ...payload, id: numericId } : c)),
      }));
      showToast('Cancelled policy updated');
    },
    [showToast]
  );

  const deleteCancelledPolicy = useCallback(
    (id) => {
      const numericId = Number(id);
      setData((prev) => ({
        ...prev,
        cancelledPolicies: (
          Array.isArray(prev.cancelledPolicies) ? prev.cancelledPolicies : []
        ).filter((c) => Number(c.id) !== numericId),
      }));
      showToast('Cancelled policy deleted');
    },
    [showToast]
  );

  const addSalesperson = useCallback(
    (name) => {
      const trimmed = name.trim();
      if (!trimmed) {
        showToast('Enter a salesperson name', 'error');
        return false;
      }
      const exists = data.people.some(
        (p) => p.toLowerCase() === trimmed.toLowerCase()
      );
      if (exists) {
        showToast('Salesperson already exists', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        people: [...prev.people, trimmed],
      }));
      showToast('Salesperson added');
      return true;
    },
    [data.people, showToast]
  );

  const deleteSalesperson = useCallback(
    (name) => {
      const hasRecords = data.entries.some((e) => e.sp === name);
      if (hasRecords) {
        showToast('Cannot delete salesperson with existing records', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        people: prev.people.filter((p) => p !== name),
      }));
      showToast('Salesperson removed');
      return true;
    },
    [data.entries, showToast]
  );

  const addInsurer = useCallback(
    (name) => {
      const trimmed = name.trim();
      if (!trimmed) {
        showToast('Enter an insurance company name', 'error');
        return false;
      }
      const current = Array.isArray(data.insurers)
        ? data.insurers
        : DEFAULT_INSURERS;
      const exists = current.some(
        (i) => i.toLowerCase() === trimmed.toLowerCase()
      );
      if (exists) {
        showToast('Insurance company already exists', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        insurers: [
          ...(Array.isArray(prev.insurers) ? prev.insurers : DEFAULT_INSURERS),
          trimmed,
        ],
      }));
      showToast('Insurance company added');
      return true;
    },
    [data.insurers, showToast]
  );

  const deleteInsurer = useCallback(
    (name) => {
      const hasRecords = data.entries.some((e) => e.ins === name);
      if (hasRecords) {
        showToast('Cannot delete company with existing records', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        insurers: (
          Array.isArray(prev.insurers) ? prev.insurers : DEFAULT_INSURERS
        ).filter((i) => i !== name),
      }));
      showToast('Insurance company removed');
      return true;
    },
    [data.entries, showToast]
  );

  const addInsType = useCallback(
    (name) => {
      const trimmed = name.trim();
      if (!trimmed) {
        showToast('Enter an insurance type', 'error');
        return false;
      }
      const current = Array.isArray(data.insTypes)
        ? data.insTypes
        : DEFAULT_INSURANCE_TYPES;
      const exists = current.some(
        (t) => t.toLowerCase() === trimmed.toLowerCase()
      );
      if (exists) {
        showToast('Insurance type already exists', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        insTypes: [
          ...(Array.isArray(prev.insTypes)
            ? prev.insTypes
            : DEFAULT_INSURANCE_TYPES),
          trimmed,
        ],
      }));
      showToast('Insurance type added');
      return true;
    },
    [data.insTypes, showToast]
  );

  const deleteInsType = useCallback(
    (name) => {
      const hasRecords = data.entries.some((e) => e.insType === name);
      if (hasRecords) {
        showToast('Cannot delete type used by existing records', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        insTypes: (
          Array.isArray(prev.insTypes)
            ? prev.insTypes
            : DEFAULT_INSURANCE_TYPES
        ).filter((t) => t !== name),
      }));
      showToast('Insurance type removed');
      return true;
    },
    [data.entries, showToast]
  );

  const updateDefaultShare = useCallback(
    (newShare) => {
      const num = Number(newShare);
      if (!Number.isFinite(num) || num < 0 || num > 100) {
        showToast('Default agent share must be between 0 and 100', 'error');
        return false;
      }
      const rounded = round2(num);
      setData((prev) => ({
        ...prev,
        share: rounded,
      }));
      showToast('Default agent share updated');
      return true;
    },
    [showToast]
  );

  const exportExcel = useCallback((initialFilters = {}) => {
    setExportModalState({
      open: true,
      initialFilters:
        initialFilters && typeof initialFilters === 'object' && !initialFilters.nativeEvent
          ? initialFilters
          : {},
    });
  }, []);

  const handleConfirmExport = useCallback(
    async ({ entries: customEntries, options }) => {
      try {
        await exportInsuranceWorkbook({
          entries: customEntries,
          people: data.people,
          options,
        });
        setExportModalState({ open: false, initialFilters: {} });
        showToast('Excel workbook exported');
      } catch (error) {
        console.error('Excel export failed:', error);
        showToast('Failed to export Excel workbook', 'error');
      }
    },
    [data.people, showToast]
  );

  const value = useMemo(
    () => ({
      entries: data.entries,
      cancelledPolicies,
      people: data.people,
      share: data.share,
      insurers,
      insTypes,
      totals,
      toast,
      showToast,
      dismissToast,
      addEntry,
      updateEntry,
      deleteEntry,
      markReminderSent,
      addCancelledPolicy,
      updateCancelledPolicy,
      deleteCancelledPolicy,
      addSalesperson,
      deleteSalesperson,
      addInsurer,
      deleteInsurer,
      addInsType,
      deleteInsType,
      updateDefaultShare,
      exportExcel,
    }),
    [
      data.entries,
      cancelledPolicies,
      data.people,
      data.share,
      insurers,
      insTypes,
      totals,
      toast,
      showToast,
      dismissToast,
      addEntry,
      updateEntry,
      deleteEntry,
      markReminderSent,
      addCancelledPolicy,
      updateCancelledPolicy,
      deleteCancelledPolicy,
      addSalesperson,
      deleteSalesperson,
      addInsurer,
      deleteInsurer,
      addInsType,
      deleteInsType,
      updateDefaultShare,
      exportExcel,
    ]
  );

  return (
    <InsuranceContext.Provider value={value}>
      {children}
      <ExportExcelModal
        open={exportModalState.open}
        initialFilters={exportModalState.initialFilters}
        entries={data.entries}
        insurers={insurers}
        people={data.people}
        onClose={() => setExportModalState({ open: false, initialFilters: {} })}
        onConfirmExport={handleConfirmExport}
      />
    </InsuranceContext.Provider>
  );
}
