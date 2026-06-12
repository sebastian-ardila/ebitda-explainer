import * as XLSX from 'xlsx';

export type CellValue = string | number | null;
export type Row = Record<string, CellValue>;

export interface ColumnInfo {
  all: string[];
  /** Columna de periodo detectada (fechas o '2025-01', 'Ene-2025'...) */
  period: string | null;
  /** Columnas numéricas candidatas a métrica */
  numeric: string[];
  /** Columna de texto libre detectada como eventos/notas */
  events: string | null;
}

export const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_ROWS = 200;

const MONTHS: Record<string, string> = {
  ene: '01', jan: '01', feb: '02', mar: '03', abr: '04', apr: '04',
  may: '05', jun: '06', jul: '07', ago: '08', aug: '08', sep: '09',
  oct: '10', nov: '11', dic: '12', dec: '12',
};

function dateToIsoMonth(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Normaliza un valor de periodo a 'YYYY-MM' cuando es posible; si no, lo devuelve tal cual. */
export function normalizePeriod(value: CellValue): string {
  if (value == null) return '';
  const s = String(value).trim();

  let m = s.match(/^(\d{4})[-/.](\d{1,2})/); // 2025-01, 2025/1
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}`;

  m = s.match(/^(\d{1,2})[-/.](\d{4})$/); // 01-2025
  if (m) return `${m[2]}-${m[1].padStart(2, '0')}`;

  m = s.match(/^([A-Za-zÁÉÍÓÚáéíóú]{3,})[\s\-/.]*(\d{2,4})$/); // Ene-2025, March 2025
  if (m) {
    const month = MONTHS[m[1].slice(0, 3).toLowerCase()];
    if (month) {
      const year = m[2].length === 2 ? `20${m[2]}` : m[2];
      return `${year}-${month}`;
    }
  }

  const d = new Date(s);
  if (!Number.isNaN(d.getTime()) && /\d{4}/.test(s)) return dateToIsoMonth(d);
  return s;
}

function looksLikePeriod(value: CellValue): boolean {
  if (value == null) return false;
  const normalized = normalizePeriod(value);
  return /^\d{4}-\d{2}$/.test(normalized);
}

/** Lee un .xlsx/.csv y devuelve filas normalizadas (fechas → 'YYYY-MM'). */
export async function parseFile(file: File): Promise<Row[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) throw new Error('EMPTY_FILE');

  const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: null,
    raw: true,
  });

  const rows: Row[] = raw.map((r) => {
    const out: Row = {};
    for (const [key, value] of Object.entries(r)) {
      const k = String(key).trim();
      if (!k || k.startsWith('__EMPTY')) continue;
      if (value instanceof Date) out[k] = dateToIsoMonth(value);
      else if (typeof value === 'number' || typeof value === 'string' || value === null) out[k] = value;
      else out[k] = String(value);
    }
    return out;
  });

  const nonEmpty = rows.filter((r) => Object.values(r).some((v) => v !== null && v !== ''));
  if (nonEmpty.length === 0) throw new Error('EMPTY_FILE');
  if (nonEmpty.length > MAX_ROWS) throw new Error('TOO_MANY_ROWS');
  return nonEmpty;
}

/** Heurísticas de detección de columnas (RF-2). */
export function detectColumns(rows: Row[]): ColumnInfo {
  const headers = Object.keys(rows[0] ?? {});
  const numeric: string[] = [];
  let period: string | null = null;
  const textCols: { key: string; filled: number }[] = [];

  for (const key of headers) {
    const values = rows.map((r) => r[key]).filter((v) => v !== null && v !== '');
    if (values.length === 0) continue;

    const numericCount = values.filter((v) => typeof v === 'number').length;
    const periodCount = values.filter((v) => looksLikePeriod(v)).length;

    if (periodCount / values.length > 0.8 && !period) {
      period = key;
    } else if (numericCount / values.length > 0.8) {
      numeric.push(key);
    } else if (numericCount === 0) {
      textCols.push({ key, filled: values.length });
    }
  }

  // Columna de eventos: la columna de texto (no periodo) con más celdas llenas
  textCols.sort((a, b) => b.filled - a.filled);
  const events = textCols[0]?.key ?? null;

  return { all: headers, period, numeric, events };
}

/** Serializa la tabla completa a Markdown para el prompt (RF-3). */
export function tableToMarkdown(rows: Row[], periodCol: string | null): string {
  const headers = Object.keys(rows[0] ?? {});
  const head = `| ${headers.join(' | ')} |`;
  const sep = `| ${headers.map(() => '---').join(' | ')} |`;
  const body = rows
    .map(
      (r) =>
        `| ${headers
          .map((h) => {
            const v = r[h];
            if (v === null || v === '') return '';
            return h === periodCol ? normalizePeriod(v) : String(v);
          })
          .join(' | ')} |`,
    )
    .join('\n');
  return [head, sep, body].join('\n');
}
