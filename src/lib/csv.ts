/**
 * CSV cell encoding: always quoted, quotes doubled, and spreadsheet formula
 * injection neutralised (a participant answer starting with = + - @ must not
 * execute when the organiser opens the export in Excel/Sheets).
 */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return '""';
  let text = Array.isArray(value) ? value.join(', ') : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function buildCsv(headers: string[], rows: unknown[][]): string {
  return [headers.map(csvCell).join(","), ...rows.map((row) => row.map(csvCell).join(","))].join("\n");
}
