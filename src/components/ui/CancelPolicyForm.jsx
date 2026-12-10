import { useEffect, useState } from 'react';
import { getTodayISO } from '../../utils/formatters';
import { WhatsAppIcon } from './WhatsAppIcon';

function buildInitialState(initialPolicy) {
  if (initialPolicy) {
    return {
      cancelDate: initialPolicy.cancelDate || getTodayISO(),
      phone: initialPolicy.phone || '',
      whatsapp: initialPolicy.whatsapp || '',
      cname: initialPolicy.cname || '',
      pol: initialPolicy.pol || '',
      issueDate: initialPolicy.issueDate || '',
      expiredDate: initialPolicy.expiredDate || '',
      ins: initialPolicy.ins || '',
      broker: initialPolicy.broker || '',
    };
  }

  return {
    cancelDate: getTodayISO(),
    phone: '',
    whatsapp: '',
    cname: '',
    pol: '',
    issueDate: '',
    expiredDate: '',
    ins: '',
    broker: '',
  };
}

export function CancelPolicyForm({
  initialPolicy = null,
  entries = [],
  insurers = [],
  people = [],
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState(() => buildInitialState(initialPolicy));
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    setForm(buildInitialState(initialPolicy));
    setFieldErrors({});
  }, [initialPolicy]);

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleChange = (field, value) => {
    clearFieldError(field);
    setForm((prev) => {
      const updated = { ...prev, [field]: value };

      // Auto-fill details if Policy Number matches an existing record
      if (field === 'pol' && !initialPolicy) {
        const match = entries.find(
          (e) => e.pol.toLowerCase() === value.trim().toLowerCase()
        );
        if (match) {
          if (!prev.phone.trim() && match.phone) {
            updated.phone = match.phone;
            clearFieldError('phone');
          }
          if (!prev.cname.trim() && match.cname) {
            updated.cname = match.cname;
            clearFieldError('cname');
          }
          if (!prev.issueDate && match.date) {
            updated.issueDate = match.date;
            clearFieldError('issueDate');
          }
          if (!prev.expiredDate && match.endDate) {
            updated.expiredDate = match.endDate;
            clearFieldError('expiredDate');
          }
          if (!prev.ins && match.ins) {
            updated.ins = match.ins;
            clearFieldError('ins');
          }
          if (!prev.broker.trim() && match.sp) {
            updated.broker = match.sp;
            clearFieldError('broker');
          }
        }
      }

      return updated;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      cancelDate: form.cancelDate.trim(),
      phone: form.phone.trim(),
      whatsapp: form.whatsapp.trim(),
      cname: form.cname.trim(),
      pol: form.pol.trim(),
      issueDate: form.issueDate.trim(),
      expiredDate: form.expiredDate.trim(),
      ins: form.ins.trim(),
      broker: form.broker.trim(),
    };

    const errors = {};
    if (!payload.cancelDate) errors.cancelDate = 'Date is required';
    if (!payload.phone) errors.phone = 'Phone number is required';
    if (!payload.cname) errors.cname = 'Customer name is required';
    if (!payload.pol) errors.pol = 'Policy number is required';
    if (!payload.issueDate) errors.issueDate = 'Issue date is required';
    if (!payload.expiredDate) errors.expiredDate = 'Expired date is required';
    if (!payload.ins) errors.ins = 'Insurance company is required';
    if (!payload.broker) errors.broker = 'Insurance broker is required';

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const idMap = {
        cancelDate: 'cp-date',
        phone: 'cp-phone',
        cname: 'cp-cname',
        pol: 'cp-pol',
        issueDate: 'cp-issue',
        expiredDate: 'cp-expired',
        ins: 'cp-ins',
        broker: 'cp-broker',
      };
      const firstKey = Object.keys(errors)[0];
      const el = document.getElementById(idMap[firstKey]);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
      return;
    }

    onSave(payload);
  };

  const getInputClass = (field) =>
    `w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 transition-colors ${
      fieldErrors[field]
        ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15'
        : 'border-slate-200 focus:border-[#0B4696] focus:ring-blue-500/15'
    }`;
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
      {/* 1. Date, 2. Phone number & 3. WhatsApp number */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="cp-date" className={labelClass}>
            1. Date <span className="text-rose-600">*</span>
          </label>
          {renderError('cancelDate')}
          <input
            id="cp-date"
            type="date"
            value={form.cancelDate}
            onChange={(e) => handleChange('cancelDate', e.target.value)}
            className={getInputClass('cancelDate')}
            required
          />
        </div>

        <div>
          <label htmlFor="cp-phone" className={labelClass}>
            2. Phone Number <span className="text-rose-600">*</span>
          </label>
          {renderError('phone')}
          <input
            id="cp-phone"
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="e.g. 9847010001"
            className={getInputClass('phone')}
            required
          />
        </div>

        <div>
          <label
            htmlFor="cp-whatsapp"
            className={`${labelClass} flex items-center gap-1.5`}
          >
            <WhatsAppIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>3. WhatsApp Number</span>
          </label>
          <input
            id="cp-whatsapp"
            type="tel"
            inputMode="tel"
            value={form.whatsapp}
            onChange={(e) => handleChange('whatsapp', e.target.value)}
            placeholder="e.g. 9847010001 (optional)"
            className={getInputClass('whatsapp')}
          />
        </div>
      </div>

      {/* 4. Customer name & 5. Policy number */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cp-cname" className={labelClass}>
            4. Customer Name <span className="text-rose-600">*</span>
          </label>
          {renderError('cname')}
          <input
            id="cp-cname"
            type="text"
            value={form.cname}
            onChange={(e) => handleChange('cname', e.target.value)}
            placeholder="Enter customer name"
            className={getInputClass('cname')}
            required
          />
        </div>

        <div>
          <label htmlFor="cp-pol" className={labelClass}>
            5. Policy Number <span className="text-rose-600">*</span>
          </label>
          {renderError('pol')}
          <input
            id="cp-pol"
            type="text"
            value={form.pol}
            onChange={(e) => handleChange('pol', e.target.value)}
            placeholder="e.g. POL/26/1010"
            className={getInputClass('pol')}
            required
          />
        </div>
      </div>

      {/* 6. Issue date & 7. Expired date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cp-issue" className={labelClass}>
            6. Issue Date <span className="text-rose-600">*</span>
          </label>
          {renderError('issueDate')}
          <input
            id="cp-issue"
            type="date"
            value={form.issueDate}
            onChange={(e) => handleChange('issueDate', e.target.value)}
            className={getInputClass('issueDate')}
            required
          />
        </div>

        <div>
          <label htmlFor="cp-expired" className={labelClass}>
            7. Expired Date <span className="text-rose-600">*</span>
          </label>
          {renderError('expiredDate')}
          <input
            id="cp-expired"
            type="date"
            value={form.expiredDate}
            onChange={(e) => handleChange('expiredDate', e.target.value)}
            className={getInputClass('expiredDate')}
            required
          />
        </div>
      </div>

      {/* 8. Insurance company & 9. Insurance broker */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="cp-ins" className={labelClass}>
            8. Insurance Company <span className="text-rose-600">*</span>
          </label>
          {renderError('ins')}
          <select
            id="cp-ins"
            value={form.ins}
            onChange={(e) => handleChange('ins', e.target.value)}
            className={getInputClass('ins')}
            required
          >
            <option value="">Select insurance company</option>
            {insurers.map((ins) => (
              <option key={ins} value={ins}>
                {ins}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cp-broker" className={labelClass}>
            9. Insurance Broker <span className="text-rose-600">*</span>
          </label>
          {renderError('broker')}
          <input
            id="cp-broker"
            type="text"
            list="cp-broker-suggestions"
            value={form.broker}
            onChange={(e) => handleChange('broker', e.target.value)}
            placeholder="Select or enter broker name"
            className={getInputClass('broker')}
            required
          />
          <datalist id="cp-broker-suggestions">
            {people.map((person) => (
              <option key={person} value={person} />
            ))}
          </datalist>
        </div>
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
          className="w-full sm:w-auto px-6 py-2.5 min-h-[44px] rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors"
        >
          {initialPolicy ? 'Update Cancel Policy' : 'Save Cancel Policy'}
        </button>
      </div>
    </form>
  );
}
