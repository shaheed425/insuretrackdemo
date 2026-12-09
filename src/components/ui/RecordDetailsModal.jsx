import { useEffect } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import { INSURANCE_COLUMNS } from '../../utils/calculations';
import { formatDateDMY, formatINR, getTodayISO } from '../../utils/formatters';
import {
  buildWhatsAppReminderUrl,
  getExpiryNoticeText,
  getRemainingDaysInfo,
  isWhatsAppReminderDue,
} from '../../utils/whatsapp';
import { useInsurance } from '../../hooks/useInsurance';
import { WhatsAppIcon } from './WhatsAppIcon';

export function RecordDetailsModal({ entry, onClose, onEdit, onDelete }) {
  const { markReminderSent } = useInsurance();
  useEffect(() => {
    if (!entry) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [entry, onClose]);

  if (!entry) return null;

  const purchase = Number(entry.purchase ?? 0);
  const sell = Number(entry.prem ?? 0);
  const profit = Number(entry.profit ?? sell - purchase);
  const reminderDue = isWhatsAppReminderDue(entry.endDate);
  const remainingInfo = getRemainingDaysInfo(entry.endDate);
  const whatsappUrl = reminderDue ? buildWhatsAppReminderUrl(entry) : '';

  const rows = [
    { label: 'Customer Name', value: entry.cname },
    { label: 'Phone No', value: entry.phone || '—' },
    { label: 'Policy Number', value: entry.pol },
    { label: 'Purchase Amount', value: formatINR(purchase) },
    { label: 'Sell Amount', value: formatINR(sell) },
    {
      label: 'Profit',
      value: formatINR(profit),
      isProfit: true,
    },
    { label: 'Issue Date', value: formatDateDMY(entry.date) },
    {
      label: 'Expire Date',
      value: entry.endDate ? formatDateDMY(entry.endDate) : '—',
    },
    ...(remainingInfo
      ? [{ label: 'Days Remaining', value: remainingInfo.text }]
      : []),
    { label: 'Insurance Type', value: entry.insType || 'Third Party' },
    { label: 'Insurance Company', value: entry.ins },
    { label: 'Broker Name', value: entry.sp },
  ];

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-slate-900/50 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-details-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 max-h-[88vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="min-w-0">
            <h3
              id="record-details-title"
              className="text-base font-bold text-slate-900 truncate"
            >
              {entry.cname}
            </h3>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {entry.pol} · {entry.cid}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-2 divide-y divide-slate-100">
          {rows.map(({ label, value, isProfit }) => {
            const valueColor = isProfit
              ? profit >= 0
                ? 'text-emerald-600'
                : 'text-rose-600'
              : 'text-slate-900';
            return (
              <div
                key={label}
                className="flex items-center justify-between gap-4 py-2.5 text-sm"
              >
                <span className="text-slate-500">{label}</span>
                <span className={`font-semibold text-right tabular-nums ${valueColor}`}>
                  {value}
                </span>
              </div>
            );
          })}
        </div>

        <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/70 rounded-b-2xl flex flex-col gap-2.5">
          {reminderDue && (
            <div className="text-xs font-semibold text-amber-700 text-center">
              {getExpiryNoticeText(entry.endDate)}
            </div>
          )}
          {reminderDue && whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => markReminderSent(entry.id, getTodayISO())}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4" />
              Send WhatsApp Reminder
            </a>
          )}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => onEdit(entry)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#0B4696] text-[#0B4696] bg-white text-sm font-semibold hover:bg-[#EAF1FA] transition-colors"
            >
              <Pencil className="w-4 h-4" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(entry)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
            <button
              type="button"
              onClick={onClose}
              className="sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
