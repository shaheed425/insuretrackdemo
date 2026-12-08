import { Eye, Pencil, Trash2 } from 'lucide-react';
import { formatDateDMY, formatINR, getTodayISO } from '../../utils/formatters';
import {
  buildWhatsAppReminderUrl,
  getRemainingDaysInfo,
  isWhatsAppReminderDue,
} from '../../utils/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

export function RecordsTable({
  entries,
  onView,
  onEdit,
  onDelete,
  onWhatsAppSent,
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-3.5 px-4">Issue Date</th>
              <th className="py-3.5 px-4">Policy / Endorsement</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Insurer</th>
              <th className="py-3.5 px-4">Salesperson</th>
              <th className="py-3.5 px-4 text-right">Premium</th>
              <th className="py-3.5 px-4 text-right">Due to Sales</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {entries.map((entry) => {
              const hasDue = entry.due > 0;
              const reminderDue = isWhatsAppReminderDue(entry.endDate);
              const remainingInfo = getRemainingDaysInfo(entry.endDate);
              const whatsappUrl = reminderDue
                ? buildWhatsAppReminderUrl(entry)
                : '';
              return (
                <tr
                  key={entry.id}
                  onClick={() => onView(entry)}
                  className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                >
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap tabular-nums">
                    <div>{formatDateDMY(entry.date)}</div>
                    {entry.endDate && (
                      <div
                        className={`text-xs mt-0.5 ${
                          remainingInfo?.isExpired
                            ? 'text-rose-600 font-semibold'
                            : reminderDue
                            ? 'text-amber-700 font-semibold'
                            : 'text-slate-500'
                        }`}
                      >
                        Ends {formatDateDMY(entry.endDate)}
                        {remainingInfo ? ` · ${remainingInfo.text}` : ''}
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {entry.pol}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-slate-900">{entry.cname}</div>
                    <div className="text-xs text-slate-500">{entry.cid}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                    {entry.ins}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                    {entry.sp}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                    {formatINR(entry.prem)}
                  </td>
                  <td
                    className={`py-3.5 px-4 text-right font-semibold whitespace-nowrap tabular-nums ${
                      hasDue ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {formatINR(entry.due)}
                  </td>
                  <td
                    className="py-3.5 px-4 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center justify-end gap-1">
                      {reminderDue && whatsappUrl && (
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onWhatsAppSent?.(entry.id, getTodayISO())}
                          title="Send WhatsApp Renewal Reminder"
                          aria-label={`Send WhatsApp reminder to ${entry.cname}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors mr-1"
                        >
                          <WhatsAppIcon className="w-4 h-4" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onView(entry)}
                        title="View Details"
                        aria-label={`View details for ${entry.cname}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-[#1553D6] hover:bg-blue-50 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(entry)}
                        title="Edit Record"
                        aria-label={`Edit record for ${entry.cname}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-[#1553D6] hover:bg-blue-50 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(entry)}
                        title="Delete Record"
                        aria-label={`Delete record for ${entry.cname}`}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
