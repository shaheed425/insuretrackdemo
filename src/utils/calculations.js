import { round2 } from './formatters';

export const INSURANCE_COLUMNS = [
  'Issue Date',
  'Policy / Endorsement Number',
  'Customer ID',
  'Customer Name',
  'Insurer',
  'Premium',
  'Brokerage',
  'Company Commission',
  'Agent Commission',
  'Payment Received',
  'Net',
  'Due to Sales',
  'Salesperson',
];

function safeNum(val) {
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Commission calculation model (with direct Brokerage Amount):
 * - Company Commission = Brokerage Amount
 * - Agent Commission   = Company Commission * Default Agent Share / 100
 * - Net                = Company Commission - Agent Commission
 * - Due to Sales       = Agent Commission - Payment Received
 * Manual overrides take precedence while still feeding downstream auto fields.
 */
export function calculateCommissions(values, agentShare, manualOverrides = {}) {
  const bp = safeNum(values.bp);
  const pay = safeNum(values.pay);
  const share = safeNum(agentShare);

  const cc = manualOverrides.cc
    ? round2(safeNum(values.cc))
    : round2(bp);

  const ac = manualOverrides.ac
    ? round2(safeNum(values.ac))
    : round2((cc * share) / 100);

  const net = manualOverrides.net
    ? round2(safeNum(values.net))
    : round2(cc - ac);

  const due = manualOverrides.due
    ? round2(safeNum(values.due))
    : round2(ac - pay);

  return { cc, ac, net, due };
}

export function generateNextCustomerId(entries = []) {
  const maxNum = entries.reduce((max, entry) => {
    const digits = Number(String(entry.cid || '').replace(/\D/g, '')) || 0;
    return Math.max(max, digits);
  }, 100);
  return `C-${maxNum + 1}`;
}

export function computeTotals(entries = []) {
  return entries.reduce(
    (acc, entry) => {
      const prem = safeNum(entry.prem);
      const purchase = safeNum(entry.purchase);
      const profit = round2(prem - purchase);
      acc.prem = round2(acc.prem + prem);
      acc.purchase = round2(acc.purchase + purchase);
      acc.profit = round2(acc.profit + profit);
      acc.cc = round2(acc.cc + safeNum(entry.cc));
      acc.ac = round2(acc.ac + safeNum(entry.ac));
      acc.pay = round2(acc.pay + safeNum(entry.pay));
      acc.net = round2(acc.net + safeNum(entry.net));
      acc.due = round2(acc.due + safeNum(entry.due));
      return acc;
    },
    { prem: 0, purchase: 0, profit: 0, cc: 0, ac: 0, pay: 0, net: 0, due: 0 }
  );
}

export function groupEntries(entries = [], keyFn) {
  const map = {};
  entries.forEach((entry) => {
    const k = keyFn(entry) || 'Unknown';
    if (!map[k]) {
      map[k] = { k, n: 0, prem: 0, cc: 0, ac: 0, pay: 0, net: 0, due: 0 };
    }
    const row = map[k];
    row.n += 1;
    row.prem = round2(row.prem + safeNum(entry.prem));
    row.cc = round2(row.cc + safeNum(entry.cc));
    row.ac = round2(row.ac + safeNum(entry.ac));
    row.pay = round2(row.pay + safeNum(entry.pay));
    row.net = round2(row.net + safeNum(entry.net));
    row.due = round2(row.due + safeNum(entry.due));
  });
  return Object.values(map).sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
}

export function sortEntriesNewestFirst(entries = []) {
  return [...entries].sort((a, b) => {
    if (b.date !== a.date) return b.date < a.date ? -1 : 1;
    return Number(b.id) - Number(a.id);
  });
}
