/**
 * Resumen determinista de la forma de una serie (para el preview del archivo
 * subido, al estilo de los ejemplos). No usa el LLM: clasifica la tendencia a
 * partir de los valores y devuelve una frase corta en ES/EN.
 */
export function trendSummary(values: number[]): { es: string; en: string } {
  const clean = values.filter((v) => Number.isFinite(v));
  if (clean.length < 2) {
    return { es: 'Serie de datos lista para analizar.', en: 'Data series ready to analyze.' };
  }

  const first = clean[0];
  const last = clean[clean.length - 1];
  const max = Math.max(...clean);
  const min = Math.min(...clean);
  const range = max - min || 1;
  const netChange = last - first;

  // Volatilidad: cambio medio mes a mes en relación al rango total.
  let swings = 0;
  for (let i = 1; i < clean.length; i++) swings += Math.abs(clean[i] - clean[i - 1]);
  const avgSwing = swings / (clean.length - 1);
  const seasonal = avgSwing / range > 0.35;

  if (seasonal && Math.abs(netChange) / range < 0.5) {
    return {
      es: 'Con picos y valles marcados a lo largo del periodo.',
      en: 'With marked peaks and valleys across the period.',
    };
  }
  if (netChange > range * 0.15) {
    return { es: 'Tendencia general al alza.', en: 'Overall upward trend.' };
  }
  if (netChange < -range * 0.15) {
    return { es: 'Tendencia general a la baja.', en: 'Overall downward trend.' };
  }
  return { es: 'Relativamente estable en el periodo.', en: 'Relatively stable over the period.' };
}
