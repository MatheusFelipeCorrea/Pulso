const XLSX = require('xlsx');
const { parseCsvRows } = require('./csvParser');

const parseXlsx = (buffer, mapping = {}) => {
    const workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
    const sheetName = workbook.SheetNames[0];
    const sheet = sheetName ? workbook.Sheets[sheetName] : null;
    const rows = sheet
        ? XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' })
        : [];
    return { ...parseCsvRows(rows, mapping), parser: 'xlsx' };
};

module.exports = { parseXlsx };
