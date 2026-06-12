import * as XLSX from 'xlsx';
import type { Row } from './parse';

/**
 * Dataset de ejemplo empaquetado (RF-7): EBITDA mensual 2025 con sus drivers
 * (ventas, COGS, marketing, nómina, otros) y columna de eventos.
 * Cifras en COP millones.
 */
export const SAMPLE_METRIC = 'EBITDA';
export const SAMPLE_PERIOD_COL = 'Periodo';

export const sampleRows: Row[] = [
  { Periodo: '2025-01', Ventas: 120, COGS: 48, 'Gasto Marketing': 8,  'Nómina': 30, 'Otros Gastos': 10, EBITDA: 24, Eventos: null },
  { Periodo: '2025-02', Ventas: 118, COGS: 47, 'Gasto Marketing': 8,  'Nómina': 30, 'Otros Gastos': 10, EBITDA: 23, Eventos: null },
  { Periodo: '2025-03', Ventas: 122, COGS: 50, 'Gasto Marketing': 15, 'Nómina': 30, 'Otros Gastos': 10, EBITDA: 17, Eventos: 'Campaña de lanzamiento del producto X' },
  { Periodo: '2025-04', Ventas: 130, COGS: 53, 'Gasto Marketing': 10, 'Nómina': 30, 'Otros Gastos': 10, EBITDA: 27, Eventos: 'La campaña trajo ~20 clientes nuevos' },
  { Periodo: '2025-05', Ventas: 135, COGS: 55, 'Gasto Marketing': 10, 'Nómina': 30, 'Otros Gastos': 10, EBITDA: 30, Eventos: null },
  { Periodo: '2025-06', Ventas: 128, COGS: 52, 'Gasto Marketing': 10, 'Nómina': 30, 'Otros Gastos': 12, EBITDA: 24, Eventos: 'Aumento de la tarifa de energía' },
  { Periodo: '2025-07', Ventas: 140, COGS: 55, 'Gasto Marketing': 10, 'Nómina': 30, 'Otros Gastos': 12, EBITDA: 33, Eventos: 'Aumento de precios del 5%' },
  { Periodo: '2025-08', Ventas: 138, COGS: 54, 'Gasto Marketing': 10, 'Nómina': 32, 'Otros Gastos': 12, EBITDA: 30, Eventos: 'Contratación de 2 personas en operaciones' },
  { Periodo: '2025-09', Ventas: 142, COGS: 56, 'Gasto Marketing': 10, 'Nómina': 32, 'Otros Gastos': 12, EBITDA: 32, Eventos: null },
  { Periodo: '2025-10', Ventas: 150, COGS: 59, 'Gasto Marketing': 12, 'Nómina': 32, 'Otros Gastos': 12, EBITDA: 35, Eventos: 'Promoción de aniversario' },
  { Periodo: '2025-11', Ventas: 158, COGS: 62, 'Gasto Marketing': 12, 'Nómina': 32, 'Otros Gastos': 12, EBITDA: 40, Eventos: null },
  { Periodo: '2025-12', Ventas: 165, COGS: 65, 'Gasto Marketing': 14, 'Nómina': 34, 'Otros Gastos': 12, EBITDA: 40, Eventos: 'Temporada alta navideña' },
];

/** Descarga el dataset de ejemplo como plantilla .xlsx (RF-7). */
export function downloadSampleXlsx(): void {
  const ws = XLSX.utils.json_to_sheet(sampleRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Finanzas');
  XLSX.writeFile(wb, 'plantilla-tendencia.xlsx');
}
