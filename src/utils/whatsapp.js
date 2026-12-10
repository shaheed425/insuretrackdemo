import { BRANDING } from '../config/branding';
import { formatDateDMY, getTodayISO } from './formatters';

/**
 * Returns true when today's date is within 1 calendar month before endDate
 * (i.e. today >= oneMonthBefore(endDate)), or if the policy has recently expired.
 */
export function isWhatsAppReminderDue(endDateISO, todayISO = getTodayISO()) {
  if (!endDateISO || typeof endDateISO !== 'string') return false;
  const parts = endDateISO.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return false;

  const [year, month, day] = parts;
  const reminderStart = new Date(year, month - 1, day);
  reminderStart.setMonth(reminderStart.getMonth() - 1);

  const rYear = reminderStart.getFullYear();
  const rMonth = String(reminderStart.getMonth() + 1).padStart(2, '0');
  const rDay = String(reminderStart.getDate()).padStart(2, '0');
  const reminderStartISO = `${rYear}-${rMonth}-${rDay}`;

  return todayISO >= reminderStartISO;
}

export function getPolicyStatus(endDateISO, todayISO = getTodayISO()) {
  if (!endDateISO || typeof endDateISO !== 'string') {
    return { label: 'Active', tone: 'emerald' };
  }
  if (todayISO > endDateISO) {
    return { label: 'Expired', tone: 'rose' };
  }
  if (isWhatsAppReminderDue(endDateISO, todayISO)) {
    return { label: 'Expiring Soon', tone: 'amber' };
  }
  return { label: 'Active', tone: 'emerald' };
}

export function getRemainingDaysInfo(endDateISO, todayISO = getTodayISO()) {
  if (!endDateISO || typeof endDateISO !== 'string') return null;
  const parts = endDateISO.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

  const [ey, em, ed] = parts;
  const [ty, tm, td] = todayISO.split('-').map(Number);
  const endMs = Date.UTC(ey, em - 1, ed);
  const todayMs = Date.UTC(ty, tm - 1, td);
  const diffDays = Math.round((endMs - todayMs) / 86400000);

  if (diffDays < 0) {
    const abs = Math.abs(diffDays);
    return {
      days: diffDays,
      text: `Expired ${abs} ${abs === 1 ? 'day' : 'days'} ago`,
      isExpired: true,
    };
  }
  if (diffDays === 0) {
    return { days: 0, text: 'Ends today', isExpired: false };
  }
  if (diffDays === 1) {
    return { days: 1, text: '1 day left', isExpired: false };
  }
  return { days: diffDays, text: `${diffDays} days left`, isExpired: false };
}

export function getExpiryNoticeText(endDateISO, todayISO = getTodayISO()) {
  if (!isWhatsAppReminderDue(endDateISO, todayISO)) return '';
  const info = getRemainingDaysInfo(endDateISO, todayISO);
  if (!info) return '';
  if (info.isExpired) return info.text;
  if (info.days === 0) return 'Ending today';
  if (info.days === 1) return 'Ending tomorrow';
  return `Ending in ${info.days} days`;
}

export function normalizeWhatsAppNumber(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  digits = digits.replace(/^0+/, '');
  // Local UAE mobile (9 digits starting with 5, e.g. 0553394617 -> 553394617)
  if (digits.length === 9 && digits.startsWith('5')) return `971${digits}`;
  // Local Indian mobile (10 digits starting with 6-9, e.g. 9847010001)
  if (digits.length === 10 && /^[6-9]/.test(digits)) return `91${digits}`;
  return digits;
}

export function buildWhatsAppReminderUrl(entry) {
  const normalizedPhone = normalizeWhatsAppNumber(entry.phone);
  if (!normalizedPhone) return '';

  const message = `Hello ${entry.cname}, this is a reminder from ${BRANDING.companyName} that your insurance policy ${entry.pol} (${entry.ins}) is ending on ${formatDateDMY(
    entry.endDate
  )}. Please contact us to renew it on time.`;

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

export function buildCancelPolicyWhatsAppUrl(item) {
  const rawNumber = item?.whatsapp || item?.phone;
  const normalizedPhone = normalizeWhatsAppNumber(rawNumber);
  if (!normalizedPhone) return '';

  const message = `Hello ${item.cname}, regarding your cancelled insurance policy ${item.pol} (${item.ins}) cancelled on ${formatDateDMY(
    item.cancelDate
  )}.`;

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
