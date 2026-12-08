import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { DEFAULT_BROKERAGE_PCT } from '../../data/seedData';
import {
  calculateCommissions,
  generateNextCustomerId,
} from '../../utils/calculations';
import { getTodayISO, round2 } from '../../utils/formatters';

function buildInitialState(initialEntry, entries) {
  if (initialEntry) {
    return {
      date: initialEntry.date || getTodayISO(),
      endDate: initialEntry.endDate || '',
      pol: initialEntry.pol || '',
      cid: initialEntry.cid || '',
      cname: initialEntry.cname || '',
      phone: initialEntry.phone || '',
      ins: initialEntry.ins || '',
      prem: String(initialEntry.prem ?? ''),
      bp: String(initialEntry.bp ?? DEFAULT_BROKERAGE_PCT),
      cc: String(initialEntry.cc ?? 0),
      ac: String(initialEntry.ac ?? 0),
      pay: String(initialEntry.pay ?? 0),
      net: String(initialEntry.net ?? 0),
      due: String(initialEntry.due ?? 0),
      sp: initialEntry.sp || '',
    };
  }

  return {
    date: getTodayISO(),
    endDate: '',
    pol: '',
    cid: generateNextCustomerId(entries),
    cname: '',
    phone: '',
    ins: '',
    prem: '',
    bp: String(DEFAULT_BROKERAGE_PCT),
    cc: '0',
    ac: '0',
    pay: '0',
    net: '0',
    due: '0',
    sp: '',
  };
}

export function InsuranceForm({
  initialEntry = null,
  entries,
  insurers,
  people,
  agentShare,
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState(() => buildInitialState(initialEntry, entries));
  const [manualOverrides, setManualOverrides] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(buildInitialState(initialEntry, entries));
    setManualOverrides({});
    setError('');
  }, [initialEntry]);

  const applyCalculations = (nextForm, nextManual) => {
    const calculated = calculateCommissions(nextForm, agentShare, nextManual);
    return {
      ...nextForm,
      cc: nextManual.cc ? nextForm.cc : String(calculated.cc),
      ac: nextManual.ac ? nextForm.ac : String(calculated.ac),
      net: nextManual.net ? nextForm.net : String(calculated.net),
      due: nextManual.due ? nextForm.due : String(calculated.due),
    };
  };

  const handleFieldChange = (field, value) => {
    setError('');
    setForm((prev) => {
      const updated = { ...prev, [field]: value };

      // Auto-populate customer name & phone when typing an existing Customer ID
      if (field === 'cid') {
        const match = entries.find(
          (e) => e.cid.toLowerCase() === value.trim().toLowerCase()
        );
        if (match) {
          if (!prev.cname.trim()) updated.cname = match.cname;
          if (!prev.phone.trim() && match.phone) updated.phone = match.phone;
        }
      }

      if (field === 'prem' || field === 'bp' || field === 'pay') {
        return applyCalculations(updated, manualOverrides);
      }

      return updated;
    });
  };

  const handleManualFieldChange = (field, value) => {
    setError('');
    const nextManual = { ...manualOverrides, [field]: true };
    setManualOverrides(nextManual);
    setForm((prev) => {
      const updated = { ...prev, [field]: value };
      return applyCalculations(updated, nextManual);
    });
  };

  const handleResetToAuto = () => {
    setManualOverrides({});
    setForm((prev) => applyCalculations(prev, {}));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedDate = form.date.trim();
    const trimmedEndDate = form.endDate.trim();
    const trimmedPol = form.pol.trim();
    const trimmedCid = form.cid.trim() || generateNextCustomerId(entries);
    const trimmedCname = form.cname.trim();
    const trimmedPhone = form.phone.trim();
    const trimmedIns = form.ins.trim();
    const trimmedSp = form.sp.trim();

    const prem = round2(form.prem);
    const bp = round2(form.bp);
    const cc = round2(form.cc);
    const ac = round2(form.ac);
    const pay = round2(form.pay);
    const net = round2(form.net);
    const due = round2(form.due);

    if (!trimmedDate || !trimmedPol || !trimmedCname || !trimmedIns || !trimmedSp) {
      setError('Please fill in all required (*) fields.');
      return;
    }

    if (!Number.isFinite(prem) || prem <= 0) {
      setError('Premium must be greater than zero.');
      return;
    }

    if (!Number.isFinite(bp) || bp < 0 || bp > 100) {
      setError('Brokerage % must be between 0 and 100.');
      return;
    }

    if (![cc, ac, pay, net, due].every(Number.isFinite)) {
      setError('Please enter valid numeric values for all financial fields.');
      return;
    }

    onSave({
      date: trimmedDate,
      endDate: trimmedEndDate,
      pol: trimmedPol,
      cid: trimmedCid,
      cname: trimmedCname,
      phone: trimmedPhone,
      ins: trimmedIns,
      prem,
      bp,
      cc,
      ac,
      pay,
      net,
      due,
      sp: trimmedSp,
    });
  };

  const inputClass =
    'w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-slate-900 text-sm focus:outline-none focus:border-[#1553D6] focus:ring-2 focus:ring-blue-500/15 transition-colors';
  const labelClass = 'block text-xs sm:text-sm font-medium text-slate-700 mb-1.5';

  const hasManualOverrides = Object.keys(manualOverrides).length > 0;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-5"
    >
      {error && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium"
        >
          {error}
        </div>
      )}

      {/* 1. Issue Date, Ending Date & 2. Policy / Endorsement Number */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="field-date" className={labelClass}>
            1. Issue Date <span className="text-rose-600">*</span>
          </label>
          <input
            id="field-date"
            type="date"
            value={form.date}
            onChange={(e) => handleFieldChange('date', e.target.value)}
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="field-end-date" className={labelClass}>
            Ending Date
          </label>
          <input
            id="field-end-date"
            type="date"
            value={form.endDate}
            onChange={(e) => handleFieldChange('endDate', e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="field-pol" className={labelClass}>
            2. Policy / Endorsement Number <span className="text-rose-600">*</span>
          </label>
          <input
            id="field-pol"
            type="text"
            value={form.pol}
            onChange={(e) => handleFieldChange('pol', e.target.value)}
            placeholder="e.g. POL/26/1010"
            className={inputClass}
            required
          />
        </div>
      </div>

      {/* 3. Customer ID, 4. Customer Name & WhatsApp Number */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="field-cid" className={labelClass}>
            3. Customer ID
          </label>
          <input
            id="field-cid"
            type="text"
            value={form.cid}
            onChange={(e) => handleFieldChange('cid', e.target.value)}
            placeholder="e.g. C-113"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="field-cname" className={labelClass}>
            4. Customer Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="field-cname"
            type="text"
            value={form.cname}
            onChange={(e) => handleFieldChange('cname', e.target.value)}
            placeholder="Enter customer full name"
            className={inputClass}
            required
          />
        </div>

        <div>
          <label htmlFor="field-phone" className={labelClass}>
            WhatsApp / Phone Number
          </label>
          <input
            id="field-phone"
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(e) => handleFieldChange('phone', e.target.value)}
            placeholder="e.g. 9847010001"
            className={inputClass}
          />
        </div>
      </div>

      {/* 5. Insurer (Insurance Company) */}
      <div>
        <label htmlFor="field-ins" className={labelClass}>
          5. Insurer (Insurance Company) <span className="text-rose-600">*</span>
        </label>
        <select
          id="field-ins"
          value={form.ins}
          onChange={(e) => handleFieldChange('ins', e.target.value)}
          className={inputClass}
          required
        >
          <option value="">Select insurance company</option>
          {insurers.map((insurer) => (
            <option key={insurer} value={insurer}>
              {insurer}
            </option>
          ))}
        </select>
      </div>

      {/* 6. Premium & 7. Brokerage % */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="field-prem" className={labelClass}>
            6. Premium <span className="text-rose-600">*</span>
          </label>
          <input
            id="field-prem"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            value={form.prem}
            onChange={(e) => handleFieldChange('prem', e.target.value)}
            placeholder="0.00"
            className={`${inputClass} tabular-nums`}
            required
          />
        </div>

        <div>
          <label htmlFor="field-bp" className={labelClass}>
            7. Brokerage %
          </label>
          <input
            id="field-bp"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            max="100"
            value={form.bp}
            onChange={(e) => handleFieldChange('bp', e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </div>
      </div>

      {/* 8. Company Commission & 9. Agent Commission */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="field-cc" className="text-xs sm:text-sm font-medium text-slate-700">
              8. Company Commission
            </label>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                manualOverrides.cc
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-blue-50 text-[#1553D6]'
              }`}
            >
              {manualOverrides.cc ? 'manual' : 'auto'}
            </span>
          </div>
          <input
            id="field-cc"
            type="number"
            inputMode="decimal"
            step="any"
            value={form.cc}
            onChange={(e) => handleManualFieldChange('cc', e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="field-ac" className="text-xs sm:text-sm font-medium text-slate-700">
              9. Agent Commission
            </label>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                manualOverrides.ac
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-blue-50 text-[#1553D6]'
              }`}
            >
              {manualOverrides.ac ? 'manual' : 'auto'}
            </span>
          </div>
          <input
            id="field-ac"
            type="number"
            inputMode="decimal"
            step="any"
            value={form.ac}
            onChange={(e) => handleManualFieldChange('ac', e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </div>
      </div>

      {/* 10. Payment Received & 11. Net */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="field-pay" className={labelClass}>
            10. Payment Received
          </label>
          <input
            id="field-pay"
            type="number"
            inputMode="decimal"
            step="any"
            value={form.pay}
            onChange={(e) => handleFieldChange('pay', e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="field-net" className="text-xs sm:text-sm font-medium text-slate-700">
              11. Net
            </label>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                manualOverrides.net
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-blue-50 text-[#1553D6]'
              }`}
            >
              {manualOverrides.net ? 'manual' : 'auto'}
            </span>
          </div>
          <input
            id="field-net"
            type="number"
            inputMode="decimal"
            step="any"
            value={form.net}
            onChange={(e) => handleManualFieldChange('net', e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </div>
      </div>

      {/* 12. Due to Sales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="field-due" className="text-xs sm:text-sm font-medium text-slate-700">
              12. Due to Sales
            </label>
            <span
              className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                manualOverrides.due
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-blue-50 text-[#1553D6]'
              }`}
            >
              {manualOverrides.due ? 'manual' : 'auto'}
            </span>
          </div>
          <input
            id="field-due"
            type="number"
            inputMode="decimal"
            step="any"
            value={form.due}
            onChange={(e) => handleManualFieldChange('due', e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
        </div>
      </div>

      {/* Auto-calculation helper & Reset */}
      <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Fields marked <strong className="text-[#1553D6]">auto</strong> calculate
          automatically (Company = Premium × Brokerage %, Agent = {agentShare}% of
          Company, Net = Company − Agent, Due = Agent − Payment). Edit any field to
          override.
        </span>
        <button
          type="button"
          onClick={handleResetToAuto}
          className={`inline-flex items-center gap-1.5 font-semibold shrink-0 px-3 py-1.5 rounded-lg transition-colors ${
            hasManualOverrides
              ? 'bg-blue-50 text-[#1553D6] hover:bg-blue-100'
              : 'text-[#1553D6] hover:bg-blue-50'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset to Auto
        </button>
      </div>

      {/* 13. Salesperson */}
      <div>
        <label htmlFor="field-sp" className={labelClass}>
          13. Salesperson <span className="text-rose-600">*</span>
        </label>
        <select
          id="field-sp"
          value={form.sp}
          onChange={(e) => handleFieldChange('sp', e.target.value)}
          className={inputClass}
          required
        >
          <option value="">Select salesperson</option>
          {people.map((person) => (
            <option key={person} value={person}>
              {person}
            </option>
          ))}
        </select>
      </div>

      {/* Actions */}
      <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="w-full sm:w-auto px-6 py-2.5 min-h-[44px] rounded-xl bg-[#1553D6] text-white text-sm font-semibold hover:bg-[#0B3A9E] transition-colors"
        >
          {initialEntry ? 'Update Entry' : 'Save Entry'}
        </button>
      </div>
    </form>
  );
}
