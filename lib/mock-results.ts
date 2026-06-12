import * as XLSX from 'xlsx';
import type { Row } from './parse';

export type MockScenario = {
  id: string;
  name: { es: string; en: string };
  description: { es: string; en: string };
  rows: Row[];
  metric: string;
  periodCol: string;
  headline: { es: string; en: string };
  bullets: { es: string[]; en: string[] };
};

// ─── Escenario 1: PYME en crecimiento ────────────────────────────────────────
// Ventas suben de 100 a 175 COP mm. Márgenes estables → EBITDA crece sostenido.
// REGLA: EBITDA = Ventas - COGS - Gasto Marketing - Nómina - Otros Gastos
const growthRows: Row[] = [
  { Periodo: '2025-01', Ventas: 100, COGS: 40, 'Gasto Marketing': 8, Nómina: 25, 'Otros Gastos': 7, EBITDA: 20, Eventos: null },
  // 100-40-8-25-7 = 20 ✓
  { Periodo: '2025-02', Ventas: 105, COGS: 42, 'Gasto Marketing': 8, Nómina: 25, 'Otros Gastos': 7, EBITDA: 23, Eventos: null },
  // 105-42-8-25-7 = 23 ✓
  { Periodo: '2025-03', Ventas: 110, COGS: 44, 'Gasto Marketing': 9, Nómina: 25, 'Otros Gastos': 7, EBITDA: 25, Eventos: 'Inicio de temporada Q2' },
  // 110-44-9-25-7 = 25 ✓
  { Periodo: '2025-04', Ventas: 115, COGS: 46, 'Gasto Marketing': 9, Nómina: 25, 'Otros Gastos': 7, EBITDA: 28, Eventos: null },
  // 115-46-9-25-7 = 28 ✓
  { Periodo: '2025-05', Ventas: 122, COGS: 48, 'Gasto Marketing': 10, Nómina: 27, 'Otros Gastos': 7, EBITDA: 30, Eventos: null },
  // 122-48-10-27-7 = 30 ✓
  { Periodo: '2025-06', Ventas: 128, COGS: 51, 'Gasto Marketing': 10, Nómina: 27, 'Otros Gastos': 8, EBITDA: 32, Eventos: null },
  // 128-51-10-27-8 = 32 ✓
  { Periodo: '2025-07', Ventas: 135, COGS: 54, 'Gasto Marketing': 10, Nómina: 27, 'Otros Gastos': 8, EBITDA: 36, Eventos: 'Aumento de precios del 4%' },
  // 135-54-10-27-8 = 36 ✓
  { Periodo: '2025-08', Ventas: 140, COGS: 56, 'Gasto Marketing': 11, Nómina: 27, 'Otros Gastos': 8, EBITDA: 38, Eventos: null },
  // 140-56-11-27-8 = 38 ✓
  { Periodo: '2025-09', Ventas: 148, COGS: 59, 'Gasto Marketing': 11, Nómina: 29, 'Otros Gastos': 8, EBITDA: 41, Eventos: null },
  // 148-59-11-29-8 = 41 ✓
  { Periodo: '2025-10', Ventas: 155, COGS: 62, 'Gasto Marketing': 12, Nómina: 29, 'Otros Gastos': 8, EBITDA: 44, Eventos: null },
  // 155-62-12-29-8 = 44 ✓
  { Periodo: '2025-11', Ventas: 163, COGS: 65, 'Gasto Marketing': 12, Nómina: 29, 'Otros Gastos': 9, EBITDA: 48, Eventos: null },
  // 163-65-12-29-9 = 48 ✓
  { Periodo: '2025-12', Ventas: 175, COGS: 70, 'Gasto Marketing': 13, Nómina: 29, 'Otros Gastos': 9, EBITDA: 54, Eventos: 'Cierre de año récord' },
  // 175-70-13-29-9 = 54 ✓
];

// ─── Escenario 2: Caída de margen ────────────────────────────────────────────
// Ventas suben de 150 a 210 COP mm pero COGS + costos crecen más rápido.
// EBITDA baja de 38 a 22 a lo largo del año.
const marginRows: Row[] = [
  { Periodo: '2025-01', Ventas: 150, COGS: 68, 'Gasto Marketing': 12, Nómina: 28, 'Otros Gastos': 4, EBITDA: 38, Eventos: null },
  // 150-68-12-28-4 = 38 ✓
  { Periodo: '2025-02', Ventas: 155, COGS: 72, 'Gasto Marketing': 13, Nómina: 28, 'Otros Gastos': 5, EBITDA: 37, Eventos: null },
  // 155-72-13-28-5 = 37 ✓
  { Periodo: '2025-03', Ventas: 160, COGS: 77, 'Gasto Marketing': 13, Nómina: 28, 'Otros Gastos': 6, EBITDA: 36, Eventos: 'Alza de materias primas +12%' },
  // 160-77-13-28-6 = 36 ✓
  { Periodo: '2025-04', Ventas: 165, COGS: 82, 'Gasto Marketing': 14, Nómina: 30, 'Otros Gastos': 6, EBITDA: 33, Eventos: null },
  // 165-82-14-30-6 = 33 ✓
  { Periodo: '2025-05', Ventas: 170, COGS: 87, 'Gasto Marketing': 14, Nómina: 30, 'Otros Gastos': 7, EBITDA: 32, Eventos: null },
  // 170-87-14-30-7 = 32 ✓
  { Periodo: '2025-06', Ventas: 175, COGS: 92, 'Gasto Marketing': 15, Nómina: 32, 'Otros Gastos': 7, EBITDA: 29, Eventos: 'Contratación de equipo logístico' },
  // 175-92-15-32-7 = 29 ✓
  { Periodo: '2025-07', Ventas: 182, COGS: 97, 'Gasto Marketing': 15, Nómina: 32, 'Otros Gastos': 8, EBITDA: 30, Eventos: null },
  // 182-97-15-32-8 = 30 ✓
  { Periodo: '2025-08', Ventas: 188, COGS: 103, 'Gasto Marketing': 16, Nómina: 34, 'Otros Gastos': 8, EBITDA: 27, Eventos: null },
  // 188-103-16-34-8 = 27 ✓
  { Periodo: '2025-09', Ventas: 193, COGS: 108, 'Gasto Marketing': 17, Nómina: 34, 'Otros Gastos': 9, EBITDA: 25, Eventos: 'Nuevo contrato de distribución' },
  // 193-108-17-34-9 = 25 ✓
  { Periodo: '2025-10', Ventas: 198, COGS: 113, 'Gasto Marketing': 18, Nómina: 35, 'Otros Gastos': 9, EBITDA: 23, Eventos: null },
  // 198-113-18-35-9 = 23 ✓
  { Periodo: '2025-11', Ventas: 205, COGS: 120, 'Gasto Marketing': 18, Nómina: 35, 'Otros Gastos': 10, EBITDA: 22, Eventos: null },
  // 205-120-18-35-10 = 22 ✓
  { Periodo: '2025-12', Ventas: 210, COGS: 126, 'Gasto Marketing': 19, Nómina: 35, 'Otros Gastos': 10, EBITDA: 20, Eventos: 'COGS acumulado +85% vs ene' },
  // 210-126-19-35-10 = 20 ✓
];

// ─── Escenario 3: Negocio estacional ─────────────────────────────────────────
// Valle en feb-mar (~8-10), pico en nov-dic (~55-65). Temporada alta marcada en Eventos.
const seasonalRows: Row[] = [
  { Periodo: '2025-01', Ventas: 130, COGS: 55, 'Gasto Marketing': 12, Nómina: 32, 'Otros Gastos': 10, EBITDA: 21, Eventos: 'Temporada normal' },
  // 130-55-12-32-10 = 21 ✓
  { Periodo: '2025-02', Ventas: 90,  COGS: 40, 'Gasto Marketing': 10, Nómina: 32, 'Otros Gastos': 8,  EBITDA: 0,  Eventos: 'Temporada baja' },
  // 90-40-10-32-8 = 0 ✓
  { Periodo: '2025-03', Ventas: 88,  COGS: 39, 'Gasto Marketing': 10, Nómina: 32, 'Otros Gastos': 7,  EBITDA: 0,  Eventos: 'Temporada baja — mínimo del año' },
  // 88-39-10-32-7 = 0 ✓
  { Periodo: '2025-04', Ventas: 110, COGS: 46, 'Gasto Marketing': 11, Nómina: 32, 'Otros Gastos': 8,  EBITDA: 13, Eventos: 'Recuperación gradual' },
  // 110-46-11-32-8 = 13 ✓
  { Periodo: '2025-05', Ventas: 125, COGS: 51, 'Gasto Marketing': 12, Nómina: 32, 'Otros Gastos': 8,  EBITDA: 22, Eventos: null },
  // 125-51-12-32-8 = 22 ✓
  { Periodo: '2025-06', Ventas: 140, COGS: 57, 'Gasto Marketing': 13, Nómina: 33, 'Otros Gastos': 9,  EBITDA: 28, Eventos: null },
  // 140-57-13-33-9 = 28 ✓
  { Periodo: '2025-07', Ventas: 155, COGS: 62, 'Gasto Marketing': 14, Nómina: 33, 'Otros Gastos': 9,  EBITDA: 37, Eventos: 'Temporada media-alta' },
  // 155-62-14-33-9 = 37 ✓
  { Periodo: '2025-08', Ventas: 160, COGS: 64, 'Gasto Marketing': 14, Nómina: 33, 'Otros Gastos': 9,  EBITDA: 40, Eventos: null },
  // 160-64-14-33-9 = 40 ✓
  { Periodo: '2025-09', Ventas: 148, COGS: 59, 'Gasto Marketing': 13, Nómina: 33, 'Otros Gastos': 9,  EBITDA: 34, Eventos: null },
  // 148-59-13-33-9 = 34 ✓
  { Periodo: '2025-10', Ventas: 165, COGS: 66, 'Gasto Marketing': 14, Nómina: 33, 'Otros Gastos': 10, EBITDA: 42, Eventos: 'Pre-temporada alta' },
  // 165-66-14-33-10 = 42 ✓
  { Periodo: '2025-11', Ventas: 210, COGS: 80, 'Gasto Marketing': 18, Nómina: 33, 'Otros Gastos': 10, EBITDA: 69, Eventos: 'Temporada alta — pico nov' },
  // 210-80-18-33-10 = 69 ✓
  { Periodo: '2025-12', Ventas: 240, COGS: 90, 'Gasto Marketing': 20, Nómina: 35, 'Otros Gastos': 11, EBITDA: 84, Eventos: 'Temporada alta — pico dic navideño' },
  // 240-90-20-35-11 = 84 ✓
];

export const MOCK_SCENARIOS: MockScenario[] = [
  {
    id: 'growth',
    name: { es: 'PYME en crecimiento', en: 'Growing SMB' },
    description: {
      es: 'Ventas suben de 100 a 175 COP mm con márgenes estables — EBITDA crece mes a mes.',
      en: 'Revenue climbs from 100 to 175 COP mm with stable margins — EBITDA grows every month.',
    },
    rows: growthRows,
    metric: 'EBITDA',
    periodCol: 'Periodo',
    headline: {
      es: 'EBITDA creció 170% en el año, de 20 a 54 COP mm, con márgenes estables.',
      en: 'EBITDA grew 170% for the year, from 20 to 54 COP mm, with stable margins.',
    },
    bullets: {
      es: [
        'Las ventas aumentaron 75% (de 100 a 175 COP mm) impulsadas por el ajuste de precios en julio.',
        'El margen EBITDA se mantuvo entre 20% y 31%, evidenciando disciplina operativa.',
        'El cierre de diciembre registró el mayor EBITDA mensual del año: 54 COP mm.',
      ],
      en: [
        'Revenue increased 75% (from 100 to 175 COP mm), boosted by the July price adjustment.',
        'EBITDA margin held between 20% and 31%, reflecting strong operational discipline.',
        'December closed with the highest monthly EBITDA of the year: 54 COP mm.',
      ],
    },
  },
  {
    id: 'margin',
    name: { es: 'Caída de margen', en: 'Margin squeeze' },
    description: {
      es: 'Ventas suben +40% pero COGS y costos crecen más rápido — EBITDA cae de 38 a 20 COP mm.',
      en: 'Revenue up +40% but COGS and costs grow faster — EBITDA drops from 38 to 20 COP mm.',
    },
    rows: marginRows,
    metric: 'EBITDA',
    periodCol: 'Periodo',
    headline: {
      es: 'Las ventas crecieron 40% pero el EBITDA cayó 47% por el alza descontrolada de COGS.',
      en: 'Revenue grew 40% but EBITDA fell 47% due to uncontrolled COGS inflation.',
    },
    bullets: {
      es: [
        'Las ventas pasaron de 150 a 210 COP mm (+40%), mientras el COGS saltó de 68 a 126 COP mm (+85%).',
        'El margen bruto se comprimió del 55% al 40%, absorbiendo toda la ganancia de escala.',
        'El EBITDA bajó de 38 COP mm en enero a 20 COP mm en diciembre a pesar de mayores ingresos.',
      ],
      en: [
        'Revenue rose from 150 to 210 COP mm (+40%), while COGS surged from 68 to 126 COP mm (+85%).',
        'Gross margin compressed from 55% to 40%, erasing all scale benefits.',
        'EBITDA fell from 38 COP mm in January to 20 COP mm in December despite higher revenues.',
      ],
    },
  },
  {
    id: 'seasonal',
    name: { es: 'Negocio estacional', en: 'Seasonal business' },
    description: {
      es: 'Valle profundo en feb-mar (0 COP mm) y pico navideño en nov-dic (84 COP mm).',
      en: 'Deep trough in Feb-Mar (0 COP mm) and holiday peak in Nov-Dec (84 COP mm).',
    },
    rows: seasonalRows,
    metric: 'EBITDA',
    periodCol: 'Periodo',
    headline: {
      es: 'EBITDA oscila entre 0 COP mm (feb-mar) y 84 COP mm (dic) — estacionalidad pronunciada.',
      en: 'EBITDA swings from 0 COP mm (Feb-Mar) to 84 COP mm (Dec) — pronounced seasonality.',
    },
    bullets: {
      es: [
        'Los meses de feb y mar registraron EBITDA cero: la estructura de costos fija (nómina 32 COP mm) consumió todo el margen.',
        'La temporada alta de nov-dic aportó 153 COP mm de EBITDA, el 43% del total anual.',
        'La planificación de caja es crítica: la empresa necesita reservas de al menos 8–10 meses de nómina antes del valle.',
      ],
      en: [
        'Feb and Mar posted zero EBITDA: the fixed cost base (payroll 32 COP mm) consumed the entire margin.',
        'The Nov-Dec peak season contributed 153 COP mm of EBITDA, 43% of the full-year total.',
        'Cash planning is critical: the business needs reserves covering at least 8–10 months of payroll before the trough.',
      ],
    },
  },
];

/** Descarga las filas del escenario como plantilla .xlsx. */
export function downloadScenarioXlsx(scenario: MockScenario): void {
  const ws = XLSX.utils.json_to_sheet(scenario.rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Finanzas');
  XLSX.writeFile(wb, `plantilla-${scenario.id}.xlsx`);
}
