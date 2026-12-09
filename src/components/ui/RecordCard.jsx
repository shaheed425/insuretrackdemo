import { AlertCircle, Check, Phone, Pencil, Trash2 } from 'lucide-react';
import { formatDateDMY, formatINR, getTodayISO } from '../../utils/formatters';
import {
  buildWhatsAppReminderUrl,
  getExpiryNoticeText,
  getPolicyStatus,
  getRemainingDaysInfo,
  isWhatsAppReminderDue,
} from '../../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

const STATUS_BADGE_STYLES = {
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
};

export function RecordCard({
  entry,
  onClick,
  onEdit,
  onDelete,
  onWhatsAppSent,
}) {
  const purchase = Number(entry.purchase ?? 0);
  const sell = Number(entry.prem ?? 0);
  const profit = Number(entry.profit ?? sell - purchase);
  const reminderDue = isWhatsAppReminderDue(entry.endDate);
  const remainingInfo = getRemainingDaysInfo(entry.endDate);
  const expiryNotice = reminderDue ? getExpiryNoticeText(entry.endDate) : '';
  const whatsappUrl = reminderDue ? buildWhatsAppReminderUrl(entry) : '';
  const status = getPolicyStatus(entry.endDate);
  const badgeClass =
    STATUS_BADGE_STYLES[status.tone] || STATUS_BADGE_STYLES.emerald;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onClick(entry)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(entry);
        }
      }}
      className="w-full text-left bg-white rounded-2xl border border-slate-200 p-3.5 shadow-xs hover:border-blue-300 transition-colors cursor-pointer space-y-2 flex flex-col justify-between"
    >
      <div className="space-y-2">
        {/* Header: Name, Phone, Status */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-bold text-slate-900 text-sm uppercase tracking-tight truncate">
              {entry.cname}
            </div>
            {entry.phone && (
              <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {entry.phone}
              </div>
            )}
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${badgeClass}`}
          >
            {status.label}
          </span>
        </div>

        {/* Key-Value Details */}
        <div className="space-y-1 text-xs">
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500">Policy no</span>
          <span className="font-semibold text-slate-900 text-right truncate">
            {entry.pol}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500">Company</span>
          <span className="font-semibold text-slate-900 text-right truncate">
            {entry.ins}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500">Type</span>
          <span className="font-semibold text-slate-900 text-right truncate">
            {entry.insType || 'Third Party'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500">Broker</span>
          <span className="font-semibold text-slate-900 text-right truncate">
            {entry.sp}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500">Issue → Expire</span>
          <span className="font-semibold text-slate-900 text-right tabular-nums">
            {formatDateDMY(entry.date)}
            {entry.endDate ? ` → ${formatDateDMY(entry.endDate)}` : ''}
          </span>
        </div>

        {remainingInfo && (
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-500">Days Remaining</span>
            <span
              className={`font-semibold text-right tabular-nums ${
                remainingInfo.isExpired
                  ? 'text-rose-600'
                  : reminderDue
                  ? 'text-amber-700'
                  : 'text-emerald-700'
              }`}
            >
              {remainingInfo.text}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500">Purchase / Sell</span>
          <span className="font-bold text-slate-900 text-right tabular-nums">
            {formatINR(purchase)} / {formatINR(sell)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500">Profit</span>
          <span
            className={`font-bold text-right tabular-nums ${
              profit >= 0 ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {formatINR(profit)}
          </span>
        </div>
      </div>

      {/* 1-Month Expiry Notice */}
      {expiryNotice && (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/70 rounded-lg px-2.5 py-1">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{expiryNotice}</span>
        </div>
      )}

      {/* Reminder Sent Indicator */}
      {entry.reminderSentOn && (
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>Reminder sent on {formatDateDMY(entry.reminderSentOn)}</span>
        </div>
      )}
      </div>

      {/* Action Buttons Row */}
      <div
        className="pt-1 flex flex-wrap items-center gap-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        {reminderDue && whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onWhatsAppSent?.(entry.id, getTodayISO())}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap hover:bg-emerald-700 transition-colors"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
            <span>WhatsApp reminder</span>
          </a>
        )}

        {entry.phone && (
          <a
            href={`tel:${entry.phone}`}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold whitespace-nowrap hover:bg-slate-50 transition-colors"
          >
            <Phone className="w-3.5 h-3.5 shrink-0" />
            <span>Call</span>
          </a>
        )}

        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(entry)}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold whitespace-nowrap hover:bg-slate-50 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5 shrink-0" />
            <span>Edit</span>
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(entry)}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold whitespace-nowrap hover:bg-rose-700 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>Delete</span>
          </button>
        )}
      </div>
    </div>
  );
}
