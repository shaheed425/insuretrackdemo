import {
  createSeedData,
  DEFAULT_AGENT_SHARE,
  DEFAULT_INSURANCE_TYPES,
  DEFAULT_INSURERS,
} from '../data/seedData';
import { round2 } from '../utils/formatters';

const STORAGE_KEY = 'insure1';

function sanitizeEntry(raw, fallbackId) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: Number(raw.id) || fallbackId,
    date: typeof raw.date === 'string' ? raw.date : '',
    endDate: typeof raw.endDate === 'string' ? raw.endDate : '',
    pol: typeof raw.pol === 'string' ? raw.pol : '',
    cid: typeof raw.cid === 'string' ? raw.cid : '',
    cname: typeof raw.cname === 'string' ? raw.cname : '',
    phone: typeof raw.phone === 'string' ? raw.phone : '',
    reminderSentOn:
      typeof raw.reminderSentOn === 'string' ? raw.reminderSentOn : '',
    ins: typeof raw.ins === 'string' ? raw.ins : '',
    insType: typeof raw.insType === 'string' && raw.insType.trim() ? raw.insType : 'Third Party',
    purchase: round2(raw.purchase ?? (Number(raw.prem || 0) - Number(raw.cc || 0))),
    prem: round2(raw.prem),
    profit: round2(raw.profit ?? (Number(raw.prem || 0) - Number(raw.purchase ?? (Number(raw.prem || 0) - Number(raw.cc || 0))))),
    bp: round2(raw.bp),
    cc: round2(raw.cc),
    ac: round2(raw.ac),
    pay: round2(raw.pay),
    net: round2(raw.net),
    due: round2(raw.due),
    sp: typeof raw.sp === 'string' ? raw.sp : '',
  };
}

function sanitizeCancelledPolicy(raw, fallbackId) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: Number(raw.id) || fallbackId,
    cancelDate: typeof raw.cancelDate === 'string' ? raw.cancelDate : '',
    phone: typeof raw.phone === 'string' ? raw.phone : '',
    whatsapp: typeof raw.whatsapp === 'string' ? raw.whatsapp : '',
    cname: typeof raw.cname === 'string' ? raw.cname : '',
    pol: typeof raw.pol === 'string' ? raw.pol : '',
    issueDate: typeof raw.issueDate === 'string' ? raw.issueDate : '',
    expiredDate: typeof raw.expiredDate === 'string' ? raw.expiredDate : '',
    ins: typeof raw.ins === 'string' ? raw.ins : '',
    broker: typeof raw.broker === 'string' ? raw.broker : '',
  };
}

function normalizeStoredData(parsed) {
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.entries)) {
    return null;
  }

  const shareNum = Number(parsed.share);
  const share =
    Number.isFinite(shareNum) && shareNum >= 0 && shareNum <= 100
      ? round2(shareNum)
      : DEFAULT_AGENT_SHARE;

  const people = Array.isArray(parsed.people)
    ? parsed.people
        .filter((p) => typeof p === 'string' && p.trim().length > 0)
        .map((p) => p.trim())
    : [];

  const entries = parsed.entries
    .map((entry, idx) => sanitizeEntry(entry, idx + 1))
    .filter(Boolean);

  const entryInsurers = entries
    .map((e) => e.ins)
    .filter((ins) => typeof ins === 'string' && ins.trim().length > 0);

  const storedInsurers = Array.isArray(parsed.insurers)
    ? parsed.insurers
        .filter((i) => typeof i === 'string' && i.trim().length > 0)
        .map((i) => i.trim())
    : DEFAULT_INSURERS;

  const insurers = [...new Set([...storedInsurers, ...entryInsurers])];

  const entryTypes = entries
    .map((e) => e.insType)
    .filter((t) => typeof t === 'string' && t.trim().length > 0);

  const storedTypes = Array.isArray(parsed.insTypes)
    ? parsed.insTypes
        .filter((t) => typeof t === 'string' && t.trim().length > 0)
        .map((t) => t.trim())
    : DEFAULT_INSURANCE_TYPES;

  const insTypes = [...new Set([...storedTypes, ...entryTypes])];

  const cancelledPolicies = Array.isArray(parsed.cancelledPolicies)
    ? parsed.cancelledPolicies
        .map((item, idx) => sanitizeCancelledPolicy(item, idx + 1))
        .filter(Boolean)
    : [];

  return { share, people, insurers, insTypes, entries, cancelledPolicies };
}

export const storageService = {
  loadAppData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedData();
        this.saveAppData(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      const normalized = normalizeStoredData(parsed);
      if (!normalized) {
        const seed = createSeedData();
        this.saveAppData(seed);
        return seed;
      }
      return normalized;
    } catch {
      const seed = createSeedData();
      this.saveAppData(seed);
      return seed;
    }
  },

  saveAppData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  },
};
