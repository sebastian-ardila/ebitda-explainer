export type GlossaryEntry = {
  es: string;
  en: string;
};

/** Glosario de términos financieros. Claves en minúscula. */
export const GLOSSARY: Record<string, GlossaryEntry> = {
  ebitda: {
    es: 'Beneficio antes de intereses, impuestos, depreciación y amortización; mide la rentabilidad operativa del negocio.',
    en: 'Earnings before interest, taxes, depreciation and amortization; measures the business\'s operating profitability.',
  },
  cogs: {
    es: 'Costo de los bienes vendidos: los costos directos de producir lo que vendes.',
    en: 'Cost of Goods Sold: the direct costs of producing what you sell.',
  },
  ventas: {
    es: 'Ingresos totales generados por la venta de productos o servicios en un periodo.',
    en: 'Total revenue generated from selling products or services in a period.',
  },
  'gasto marketing': {
    es: 'Inversión en publicidad, promociones y actividades para atraer y retener clientes.',
    en: 'Spend on advertising, promotions and activities to attract and retain customers.',
  },
  nómina: {
    es: 'Costo total de los salarios y beneficios pagados a los empleados de la empresa.',
    en: 'Total cost of salaries and benefits paid to company employees.',
  },
  'otros gastos': {
    es: 'Gastos operativos que no pertenecen a ninguna categoría específica principal.',
    en: 'Operating costs that do not belong to any primary specific category.',
  },
  margen: {
    es: 'Porcentaje del ingreso que queda como beneficio después de deducir los costos asociados.',
    en: 'Percentage of revenue that remains as profit after deducting associated costs.',
  },
};

/**
 * Busca un término en el glosario normalizando con trim + toLowerCase.
 * Devuelve null si no existe.
 */
export function lookupGlossary(term: string): GlossaryEntry | null {
  const key = term.trim().toLowerCase();
  return GLOSSARY[key] ?? null;
}
