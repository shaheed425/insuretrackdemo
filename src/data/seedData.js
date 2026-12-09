export const DEFAULT_INSURERS = [
  'Star Health',
  'HDFC Ergo',
  'ICICI Lombard',
  'New India Assurance',
  'Bajaj Allianz',
  'TATA AIG',
];

export const DEFAULT_INSURANCE_TYPES = ['Third Party', 'Comprehensive'];

export const DEFAULT_AGENT_SHARE = 50;
export const DEFAULT_BROKERAGE_PCT = 15;

export function getRelativeDayISO(daysAgo = 0) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function round2(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100) / 100;
}

export function createSeedData() {
  const names = [
    'Arun Nair',
    'Meera Menon',
    'Suresh Kumar',
    'Lakshmi Pillai',
    'Joseph Mathew',
    'Fathima Beevi',
    'Rahul Varma',
    'Anitha S',
    'Vinod Kurup',
    'Shafeeq M',
    'Divya Raj',
    'Manoj P',
  ];
  const salespersons = ['Rahul P', 'Sneha K', 'Anil Das', 'Priya M'];
  const premiums = [
    12500, 48000, 8200, 23500, 67000, 15400, 9800, 31200, 54000, 7600, 19800, 42500,
  ];
  const brokerages = [15, 12, 18, 10, 14, 20, 16, 12, 11, 18, 15, 13];
  const paidRatios = [1, 0.5, 0, 1, 0.5, 0, 1, 1, 0.5, 0, 1, 0.5];
  const endOffsetsDays = [12, 24, 95, 140, 18, 180, 210, 250, 28, 300, 320, 345];

  const entries = names.map((cname, index) => {
    const prem = premiums[index];
    const brokeragePct = brokerages[index];
    const bp = round2((prem * brokeragePct) / 100);
    const purchase = round2(prem - bp);
    const profit = round2(prem - purchase);
    const cc = profit;
    const ac = round2((cc * DEFAULT_AGENT_SHARE) / 100);
    const pay = round2(ac * paidRatios[index]);
    const net = round2(cc - ac);
    const due = round2(ac - pay);

    return {
      id: index + 1,
      date: getRelativeDayISO(55 - index * 4),
      endDate: getRelativeDayISO(-endOffsetsDays[index]),
      pol: index === 5 ? 'END/26/0042' : `POL/26/${1001 + index}`,
      cid: `C-${101 + index}`,
      cname,
      phone: `98470${String(10001 + index)}`,
      insType: DEFAULT_INSURANCE_TYPES[index % DEFAULT_INSURANCE_TYPES.length],
      ins: DEFAULT_INSURERS[index % DEFAULT_INSURERS.length],
      purchase,
      prem,
      profit,
      bp,
      cc,
      ac,
      pay,
      net,
      due,
      sp: salespersons[index % salespersons.length],
    };
  });

  return {
    share: DEFAULT_AGENT_SHARE,
    people: salespersons,
    insurers: [...DEFAULT_INSURERS],
    insTypes: [...DEFAULT_INSURANCE_TYPES],
    entries,
    cancelledPolicies: [],
  };
}
