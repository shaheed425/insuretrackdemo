import { useEffect, useMemo, useState } from 'react';
import { generateNextCustomerId } from '../../utils/calculations';
import { formatINR, getTodayISO, round2 } from '../../utils/formatters';

function buildInitialState(initialEntry) {
  if (initialEntry) {
    return {
      cname: initialEntry.cname || '',
      phone: initialEntry.phone || '',
      pol: initialEntry.pol || '',
      purchase:
        initialEntry.purchase !== undefined && initialEntry.purchase !== null
          ? String(initialEntry.purchase)
          : '',
      prem:
        initialEntry.prem !== undefined && initialEntry.prem !== null
          ? String(initialEntry.prem)
          : '',
      date: initialEntry.date || getTodayISO(),
      endDate: initialEntry.endDate || '',
      insType: initialEntry.insType || '',
      ins: initialEntry.ins || '',
      sp: initialEntry.sp || '',
    };
  }

  return {
    cname: '',
    phone: '',
    pol: '',
    purchase: '',
    prem: '',
    date: getTodayISO(),
    endDate: '',
    insType: '',
    ins: '',
    sp: '',
  };
}

export function InsuranceForm({
  initialEntry = null,
  entries,
  insurers,
  insTypes = [],
  people,
  agentShare = 50,
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState(() => buildInitialState(initialEntry));
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    setForm(buildInitialState(initialEntry));
    setFieldErrors({});
  }, [initialEntry]);

  const profit = useMemo(() => {
    const sell = Number(form.prem) || 0;
    const buy = Number(form.purchase) || 0;
    if (!Number.isFinite(sell) || !Number.isFinite(buy)) return 0;
    return round2(sell - buy);
  }, [form.prem, form.purchase]);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFieldChange = (field, value) => {
    clearFieldError(field);
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const cname = form.cname.trim();
    const phone = form.phone.trim();
    const pol = form.pol.trim();
    const purchase = round2(form.purchase);
    const prem = round2(form.prem);
    const date = form.date.trim();
    const endDate = form.endDate.trim();
    const insType = form.insType.trim();
    const ins = form.ins.trim();
    const sp = form.sp.trim();

    const errors = {};
    if (!cname) errors.cname = 'Customer name is required';
    if (!phone) errors.phone = 'Phone number is required';
    if (!pol) errors.pol = 'Policy number is required';
    if (!form.purchase.trim() || !Number.isFinite(purchase) || purchase < 0) {
      errors.purchase = 'Enter a valid purchase amount';
    }
    if (!form.prem.trim() || !Number.isFinite(prem) || prem <= 0) {
      errors.prem = 'Sell amount must be greater than zero';
    }
    if (!date) errors.date = 'Issue date is required';
    if (!endDate) errors.endDate = 'Expire date is required';
    if (!insType) errors.insType = 'Insurance type is required';
    if (!ins) errors.ins = 'Insurance company is required';
    if (!sp) errors.sp = 'Broker name is required';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstKey = Object.keys(errors)[0];
      const el = document.getElementById(`field-${firstKey}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
      return;
    }

    const calculatedProfit = round2(prem - purchase);
    const cc = initialEntry ? round2(initialEntry.cc ?? calculatedProfit) : calculatedProfit;
    const ac = initialEntry
      ? round2(initialEntry.ac ?? (cc * agentShare) / 100)
      : round2((cc * agentShare) / 100);
    const pay = initialEntry ? round2(initialEntry.pay ?? 0) : 0;
    const net = round2(cc - ac);
    const due = round2(ac - pay);

    onSave({
      cid: initialEntry?.cid || generateNextCustomerId(entries),
      cname,
      phone,
      pol,
      purchase,
      prem,
      profit: calculatedProfit,
      date,
      endDate,
      insType,
      ins,
      sp,
      bp: calculatedProfit,
      cc,
      ac,
      pay,
      net,
      due,
      ...(initialEntry?.reminderSentOn
        ? { reminderSentOn: initialEntry.reminderSentOn }
        : {}),
    });
  };

  const getInputClass = (field, extra = '') =>
    `w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 transition-colors ${
      fieldErrors[field]
        ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15'
        : 'border-slate-200 focus:border-[#0B4696] focus:ring-blue-500/15'
    } ${extra}`;

  const labelClass = 'block text-xs sm:text-sm font-medium text-slate-700 mb-1.5';

  const renderError = (field) =>
    fieldErrors[field] ? (
      <p role="alert" className="text-xs font-semibold text-rose-600 mb-1">
        {fieldErrors[field]}
      </p>
    ) : null;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-5"
    >
      {/* 1. Customer name & 2. Phone no */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="field-cname" className={labelClass}>
            1. Customer Name <span className="text-rose-600">*</span>
          </label>
          {renderError('cname')}
          <input
            id="field-cname"
            type="text"
            value={form.cname}
            onChange={(e) => handleFieldChange('cname', e.target.value)}
            placeholder="Enter customer name"
            className={getInputClass('cname')}
            required
          />
        </div>

        <div>
          <label htmlFor="field-phone" className={labelClass}>
            2. Phone No <span className="text-rose-600">*</span>
          </label>
          {renderError('phone')}
          <input
            id="field-phone"
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(e) => handleFieldChange('phone', e.target.value)}
            placeholder="e.g. 9847010001"
            className={getInputClass('phone')}
            required
          />
        </div>
      </div>

      {/* 3. Policy number */}
      <div>
        <label htmlFor="field-pol" className={labelClass}>
          3. Policy Number <span className="text-rose-600">*</span>
        </label>
        {renderError('pol')}
        <input
          id="field-pol"
          type="text"
          value={form.pol}
          onChange={(e) => handleFieldChange('pol', e.target.value)}
          placeholder="e.g. POL/26/1010"
          className={getInputClass('pol')}
          required
        />
      </div>

      {/* 4. Purchase amount & 5. Sell amount */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="field-purchase" className={labelClass}>
              4. Purchase Amount (AED) <span className="text-rose-600">*</span>
            </label>
            {renderError('purchase')}
            <input
              id="field-purchase"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={form.purchase}
              onChange={(e) => handleFieldChange('purchase', e.target.value)}
              placeholder="0.00"
              className={getInputClass('purchase', 'tabular-nums')}
              required
            />
          </div>

          <div>
            <label htmlFor="field-prem" className={labelClass}>
              5. Sell Amount (AED) <span className="text-rose-600">*</span>
            </label>
            {renderError('prem')}
            <input
              id="field-prem"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={form.prem}
              onChange={(e) => handleFieldChange('prem', e.target.value)}
              placeholder="0.00"
              className={getInputClass('prem', 'tabular-nums')}
              required
            />
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 flex items-center justify-between text-xs sm:text-sm">
          <span className="text-slate-600 font-medium">
            Calculated Profit (Sell − Purchase)
          </span>
          <span
            className={`font-bold tabular-nums ${
              profit >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {formatINR(profit)}
          </span>
        </div>
      </div>

      {/* 6. Issue date & 7. Expire date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="field-date" className={labelClass}>
            6. Issue Date <span className="text-rose-600">*</span>
          </label>
          {renderError('date')}
          <input
            id="field-date"
            type="date"
            value={form.date}
            onChange={(e) => handleFieldChange('date', e.target.value)}
            className={getInputClass('date')}
            required
          />
        </div>

        <div>
          <label htmlFor="field-endDate" className={labelClass}>
            7. Expire Date <span className="text-rose-600">*</span>
          </label>
          {renderError('endDate')}
          <input
            id="field-endDate"
            type="date"
            value={form.endDate}
            onChange={(e) => handleFieldChange('endDate', e.target.value)}
            className={getInputClass('endDate')}
            required
          />
        </div>
      </div>

      {/* 8. Insurance type & 9. Insurance company */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="field-insType" className={labelClass}>
            8. Insurance Type <span className="text-rose-600">*</span>
          </label>
          {renderError('insType')}
          <select
            id="field-insType"
            value={form.insType}
            onChange={(e) => handleFieldChange('insType', e.target.value)}
            className={getInputClass('insType')}
            required
          >
            <option value="">Select insurance type</option>
            {insTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="field-ins" className={labelClass}>
            9. Insurance Company <span className="text-rose-600">*</span>
          </label>
          {renderError('ins')}
          <select
            id="field-ins"
            value={form.ins}
            onChange={(e) => handleFieldChange('ins', e.target.value)}
            className={getInputClass('ins')}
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
      </div>

      {/* 10. Broker name */}
      <div>
        <label htmlFor="field-sp" className={labelClass}>
          10. Broker Name <span className="text-rose-600">*</span>
        </label>
        {renderError('sp')}
        <input
          id="field-sp"
          type="text"
          list="broker-name-suggestions"
          value={form.sp}
          onChange={(e) => handleFieldChange('sp', e.target.value)}
          placeholder="Select or enter broker name"
          className={getInputClass('sp')}
          required
        />
        <datalist id="broker-name-suggestions">
          {people.map((person) => (
            <option key={person} value={person} />
          ))}
        </datalist>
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
          className="w-full sm:w-auto px-6 py-2.5 min-h-[44px] rounded-xl bg-[#0B4696] text-white text-sm font-semibold hover:bg-[#072F6B] transition-colors"
        >
          {initialEntry ? 'Update Entry' : 'Save Entry'}
        </button>
      </div>
    </form>
  );
}
