import { BRANDING } from '../config/branding';
import {
  INSURANCE_COLUMNS,
  computeTotals,
  groupEntries,
} from '../utils/calculations';
import { formatDateDMY, getTodayISO } from '../utils/formatters';

const CURRENCY_FORMAT = '"AED "#,##0.00';
const DATE_FORMAT = 'dd-mm-yyyy';

const HEADER_FILL = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFEAF1FF' },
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
  const titleRow = sheet.addRow([`${BRANDING.companyName} — ${title}`]);
  titleRow.font = { name: 'Calibri', size: 13, bold: true, color: { argb: 'FF1553D6' } };
  titleRow.height = 24;
  sheet.mergeCells(1, 1, 1, colCount);

  const metaRow = sheet.addRow([`Generated on ${formatDateDMY(getTodayISO())}`]);
  metaRow.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FF64748B' } };
  metaRow.height = 18;
  sheet.mergeCells(2, 1, 2, colCount);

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

export async function exportInsuranceWorkbook({ entries = [], people = [] }) {
  const { default: ExcelJS } = await import('exceljs');
  const sortedEntries = [...entries].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : Number(a.id) - Number(b.id)
  );
  const totals = computeTotals(sortedEntries);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = BRANDING.companyName;
  workbook.created = new Date();

  // Sheet 1: Insurance Records
  const recordsSheet = workbook.addWorksheet('Insurance Records');
  const recordColumns = [...INSURANCE_COLUMNS, 'Ending Date', 'WhatsApp Number'];
  addBrandingBanner(recordsSheet, 'Insurance Records', recordColumns.length);

  const recHeader = recordsSheet.addRow(recordColumns);
  styleHeaderRow(recHeader);

  sortedEntries.forEach((e) => {
    const row = recordsSheet.addRow([
      parseISODateAsUTC(e.date),
      e.pol,
      e.cid,
      e.cname,
      e.ins,
      e.prem,
      e.bp,
      e.cc,
      e.ac,
      e.pay,
      e.net,
      e.due,
      e.sp,
      e.endDate ? parseISODateAsUTC(e.endDate) : '',
      e.phone || '',
    ]);
    row.eachCell((cell, colNum) => {
      cell.border = THIN_BORDER;
      if ((colNum === 1 || colNum === 14) && cell.value instanceof Date) {
        cell.numFmt = DATE_FORMAT;
      } else if ([6, 8, 9, 10, 11, 12].includes(colNum)) {
        cell.numFmt = CURRENCY_FORMAT;
      } else if (colNum === 7) {
        cell.numFmt = '0.00"%"';
      }
    });
  });

  const recTotalRow = recordsSheet.addRow([
    '',
    '',
    '',
    '',
    'TOTAL',
    totals.prem,
    '',
    totals.cc,
    totals.ac,
    totals.pay,
    totals.net,
    totals.due,
    '',
    '',
    '',
  ]);
  styleTotalRow(recTotalRow);
  [6, 8, 9, 10, 11, 12].forEach((colNum) => {
    recTotalRow.getCell(colNum).numFmt = CURRENCY_FORMAT;
  });

  recordsSheet.columns = [
    { width: 14 },
    { width: 26 },
    { width: 14 },
    { width: 22 },
    { width: 22 },
    { width: 16 },
    { width: 14 },
    { width: 20 },
    { width: 18 },
    { width: 18 },
    { width: 16 },
    { width: 16 },
    { width: 18 },
    { width: 14 },
    { width: 18 },
  ];

  // Sheet 2: Date-wise Report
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

  // Sheet 3: Salesperson-wise Report
  const spGrouped = groupEntries(sortedEntries, (e) => e.sp);
  people.forEach((p) => {
    if (!spGrouped.some((row) => row.k === p)) {
      spGrouped.push({ k: p, n: 0, prem: 0, cc: 0, ac: 0, pay: 0, net: 0, due: 0 });
    }
  });
  buildGroupedSheet(
    workbook,
    'Salesperson-wise Report',
    'Salesperson',
    spGrouped,
    totals,
    sortedEntries.length
  );

  // Sheet 4: Insurer-wise Report
  const insurerGrouped = groupEntries(sortedEntries, (e) => e.ins);
  buildGroupedSheet(
    workbook,
    'Insurer-wise Report',
    'Insurer',
    insurerGrouped,
    totals,
    sortedEntries.length
  );

  // Sheet 5: Due Summary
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
