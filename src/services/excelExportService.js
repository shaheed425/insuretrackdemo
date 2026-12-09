import { BRANDING } from '../config/branding';
import {
  computeTotals,
  groupEntries,
} from '../utils/calculations';
import { formatDateDMY, getTodayISO } from '../utils/formatters';
import { getPolicyStatus } from '../utils/whatsapp';

const CURRENCY_FORMAT = '"AED "#,##0.00';
const DATE_FORMAT = 'dd-mm-yyyy';

export const EXPORT_COLUMNS = [
  { key: 'date', label: 'Issue Date', width: 14, type: 'date' },
  { key: 'pol', label: 'Policy / Endorsement Number', width: 26, type: 'text' },
  { key: 'cid', label: 'Customer ID', width: 14, type: 'text' },
  { key: 'cname', label: 'Customer Name', width: 22, type: 'text' },
  { key: 'ins', label: 'Insurer', width: 22, type: 'text' },
  { key: 'prem', label: 'Premium', width: 16, type: 'currency' },
  { key: 'bp', label: 'Brokerage %', width: 14, type: 'percent' },
  { key: 'cc', label: 'Company Commission', width: 20, type: 'currency' },
  { key: 'ac', label: 'Agent Commission', width: 18, type: 'currency' },
  { key: 'pay', label: 'Payment Received', width: 18, type: 'currency' },
  { key: 'net', label: 'Net', width: 16, type: 'currency' },
  { key: 'due', label: 'Due to Sales', width: 16, type: 'currency' },
  { key: 'sp', label: 'Salesperson', width: 18, type: 'text' },
  { key: 'endDate', label: 'Ending Date', width: 14, type: 'date' },
  { key: 'phone', label: 'WhatsApp Number', width: 18, type: 'text' },
];

export const DEFAULT_EXPORT_SHEETS = {
  records: true,
  dateWise: true,
  salespersonWise: true,
  insurerWise: true,
  dueSummary: true,
  insured: true,
};

const HEADER_FILL = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFEAF1FA' },
};

const TOTAL_FILL = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFF1F5F9' },
};

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
  right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
};

function parseISODateAsUTC(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return new Date(Date.UTC(y, m - 1, d));
}

function styleHeaderRow(row) {
  row.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF0F172A' } };
  row.fill = HEADER_FILL;
  row.alignment = { vertical: 'middle', horizontal: 'left' };
  row.height = 24;
  row.eachCell((cell) => {
    cell.border = THIN_BORDER;
  });
}

function styleTotalRow(row) {
  row.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF0F172A' } };
  row.fill = TOTAL_FILL;
  row.height = 22;
  row.eachCell((cell) => {
    cell.border = THIN_BORDER;
  });
}

function addBrandingBanner(sheet, title, colCount) {
  const safeSpan = Math.max(colCount, 1);
  const titleRow = sheet.addRow([`${BRANDING.companyName} — ${title}`]);
  titleRow.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FF0B4696' } };
  titleRow.height = 24;
  if (safeSpan > 1) {
    sheet.mergeCells(1, 1, 1, safeSpan);
  }

  const metaRow = sheet.addRow([`Generated on ${formatDateDMY(getTodayISO())}`]);
  metaRow.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF64748B' } };
  metaRow.height = 18;
  if (safeSpan > 1) {
    sheet.mergeCells(2, 1, 2, safeSpan);
  }

  sheet.addRow([]);
}

function buildGroupedSheet(workbook, sheetName, keyHeader, groupedRows, totals, totalCount) {
  const sheet = workbook.addWorksheet(sheetName);
  const headers = [
    keyHeader,
    'Entries',
    'Premium',
    'Company Commission',
    'Agent Commission',
    'Payment Received',
    'Net',
    'Due to Sales',
  ];

  addBrandingBanner(sheet, sheetName, headers.length);

  const headerRow = sheet.addRow(headers);
  styleHeaderRow(headerRow);

  groupedRows.forEach((r) => {
    const row = sheet.addRow([r.k, r.n, r.prem, r.cc, r.ac, r.pay, r.net, r.due]);
    row.eachCell((cell, colNum) => {
      cell.border = THIN_BORDER;
      if (colNum >= 3) {
        cell.numFmt = CURRENCY_FORMAT;
      }
    });
  });

  const totalRow = sheet.addRow([
    'TOTAL',
    totalCount,
    totals.prem,
    totals.cc,
    totals.ac,
    totals.pay,
    totals.net,
    totals.due,
  ]);
  styleTotalRow(totalRow);
  totalRow.eachCell((cell, colNum) => {
    if (colNum >= 3) {
      cell.numFmt = CURRENCY_FORMAT;
    }
  });

  sheet.columns = [
    { width: 24 },
    { width: 12 },
    { width: 18 },
    { width: 22 },
    { width: 20 },
    { width: 20 },
    { width: 16 },
    { width: 18 },
  ];
}

export async function exportInsuranceWorkbook({
  entries = [],
  people = [],
  options = {},
}) {
  const { default: ExcelJS } = await import('exceljs');
  const sheetsConfig = { ...DEFAULT_EXPORT_SHEETS, ...(options.sheets || {}) };
  const selectedColumnKeys =
    Array.isArray(options.columns) && options.columns.length > 0
      ? options.columns
      : EXPORT_COLUMNS.map((c) => c.key);

  const activeColumns = EXPORT_COLUMNS.filter((c) =>
    selectedColumnKeys.includes(c.key)
  );

  const sortedEntries = [...entries].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : Number(a.id) - Number(b.id)
  );
  const totals = computeTotals(sortedEntries);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = BRANDING.companyName;
  workbook.created = new Date();

  // Sheet 1: Insurance Records
  if (sheetsConfig.records && activeColumns.length > 0) {
    const recordsSheet = workbook.addWorksheet('Insurance Records');
    addBrandingBanner(recordsSheet, 'Insurance Records', activeColumns.length);

    const recHeader = recordsSheet.addRow(activeColumns.map((c) => c.label));
    styleHeaderRow(recHeader);

    sortedEntries.forEach((e) => {
      const rowValues = activeColumns.map((col) => {
        if (col.key === 'date') return parseISODateAsUTC(e.date);
        if (col.key === 'endDate') return e.endDate ? parseISODateAsUTC(e.endDate) : '';
        return e[col.key] ?? '';
      });
      const row = recordsSheet.addRow(rowValues);
      row.eachCell((cell, colIdx) => {
        const colDef = activeColumns[colIdx - 1];
        cell.border = THIN_BORDER;
        if (colDef.type === 'date' && cell.value instanceof Date) {
          cell.numFmt = DATE_FORMAT;
        } else if (colDef.type === 'currency') {
          cell.numFmt = CURRENCY_FORMAT;
        } else if (colDef.type === 'percent') {
          cell.numFmt = '0.00"%"';
        }
      });
    });

    const totalRowValues = activeColumns.map((col, idx) => {
      if (col.type === 'currency') return totals[col.key];
      if (idx === 0) return 'TOTAL';
      return '';
    });
    const recTotalRow = recordsSheet.addRow(totalRowValues);
    styleTotalRow(recTotalRow);
    activeColumns.forEach((col, idx) => {
      if (col.type === 'currency') {
        recTotalRow.getCell(idx + 1).numFmt = CURRENCY_FORMAT;
      }
    });

    recordsSheet.columns = activeColumns.map((c) => ({ width: c.width }));
  }

  // Sheet 2: Date-wise Report
  if (sheetsConfig.dateWise) {
    const dateGrouped = groupEntries(sortedEntries, (e) => e.date).map((r) => ({
      ...r,
      k: formatDateDMY(r.k),
    }));
    buildGroupedSheet(
      workbook,
      'Date-wise Report',
      'Date',
      dateGrouped,
      totals,
      sortedEntries.length
    );
  }

  // Sheet 3: Salesperson-wise Report
  const spGrouped = groupEntries(sortedEntries, (e) => e.sp);
  people.forEach((p) => {
    if (!spGrouped.some((row) => row.k === p)) {
      spGrouped.push({ k: p, n: 0, prem: 0, cc: 0, ac: 0, pay: 0, net: 0, due: 0 });
    }
  });
  if (sheetsConfig.salespersonWise) {
    buildGroupedSheet(
      workbook,
      'Salesperson-wise Report',
      'Salesperson',
      spGrouped,
      totals,
      sortedEntries.length
    );
  }

  // Sheet 4: Insurer-wise Report
  if (sheetsConfig.insurerWise) {
    const insurerGrouped = groupEntries(sortedEntries, (e) => e.ins);
    buildGroupedSheet(
      workbook,
      'Insurer-wise Report',
      'Insurer',
      insurerGrouped,
      totals,
      sortedEntries.length
    );
  }

  // Sheet 5: Due Summary
  if (sheetsConfig.dueSummary) {
    const dueSheet = workbook.addWorksheet('Due Summary');
    addBrandingBanner(dueSheet, 'Due Summary', 2);
    const dueHeader = dueSheet.addRow(['Salesperson', 'Due to Sales']);
    styleHeaderRow(dueHeader);

    spGrouped.forEach((r) => {
      const row = dueSheet.addRow([r.k, r.due]);
      row.getCell(1).border = THIN_BORDER;
      row.getCell(2).border = THIN_BORDER;
      row.getCell(2).numFmt = CURRENCY_FORMAT;
    });

    const dueTotalRow = dueSheet.addRow(['TOTAL DUE TO SALES', totals.due]);
    styleTotalRow(dueTotalRow);
    dueTotalRow.getCell(2).numFmt = CURRENCY_FORMAT;

    dueSheet.columns = [{ width: 26 }, { width: 22 }];
  }

  // Sheet 6: Insured Customers
  if (sheetsConfig.insured) {
    const insuredSheet = workbook.addWorksheet('Insured Customers');
    const insuredHeaders = [
      'Customer ID',
      'Customer Name',
      'Phone / WhatsApp',
      'Policy No.',
      'Insurer',
      'Issue Date',
      'Ending Date',
      'Status',
      'Premium',
      'Due to Sales',
    ];
    addBrandingBanner(insuredSheet, 'Insured Customers', insuredHeaders.length);
    const headerRow = insuredSheet.addRow(insuredHeaders);
    styleHeaderRow(headerRow);

    sortedEntries.forEach((e) => {
      const status = getPolicyStatus(e.endDate).label;
      const row = insuredSheet.addRow([
        e.cid,
        e.cname,
        e.phone || '',
        e.pol,
        e.ins,
        parseISODateAsUTC(e.date),
        e.endDate ? parseISODateAsUTC(e.endDate) : '',
        status,
        e.prem,
        e.due,
      ]);
      row.eachCell((cell, colNum) => {
        cell.border = THIN_BORDER;
        if ((colNum === 6 || colNum === 7) && cell.value instanceof Date) {
          cell.numFmt = DATE_FORMAT;
        } else if (colNum === 9 || colNum === 10) {
          cell.numFmt = CURRENCY_FORMAT;
        }
      });
    });

    insuredSheet.columns = [
      { width: 14 },
      { width: 22 },
      { width: 18 },
      { width: 22 },
      { width: 22 },
      { width: 14 },
      { width: 14 },
      { width: 16 },
      { width: 16 },
      { width: 16 },
    ];
  }

  // Generate & download
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Insurance_Records_${getTodayISO()}.xlsx`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
