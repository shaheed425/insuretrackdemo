import {
  createSeedData,
  DEFAULT_AGENT_SHARE,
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
    prem: round2(raw.prem),
    bp: round2(raw.bp),
    cc: round2(raw.cc),
    ac: round2(raw.ac),
    pay: round2(raw.pay),
    net: round2(raw.net),
    due: round2(raw.due),
    sp: typeof raw.sp === 'string' ? raw.sp : '',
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

  return { share, people, insurers, entries };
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
