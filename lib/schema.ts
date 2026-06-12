import { z } from 'zod';

export const analisisSchema = z.object({
  chart: z.object({
    title: z.string().describe("Título, ej. 'EBITDA mensual 2025 (COP mm)'"),
    unit: z.string().describe("Unidad del eje Y, ej. 'COP mm'"),
    yLabel: z.string().describe("Etiqueta del eje Y, ej. 'EBITDA'"),
    series: z
      .array(
        z.object({
          date: z.string().describe("Periodo ISO 'YYYY-MM' (eje X)"),
          value: z.number().describe('Valor de la métrica (eje Y)'),
          annotation: z
            .string()
            .optional()
            .describe('Nota corta para marcar puntos relevantes'),
        }),
      )
      .describe('Un punto por periodo, ordenado cronológicamente'),
  }),
  headline: z.string().describe('Conclusión principal en una frase'),
  drivers: z
    .array(
      z.object({
        period: z.string().describe("Periodo o rango afectado, ej. '2025-03'"),
        direction: z.enum(['up', 'down', 'flat']),
        magnitude: z.string().describe("ej. '-11%' o '+0.5 pp de margen'"),
        cause: z.string().describe('Explicación causal a partir de los drivers'),
        evidence: z
          .array(z.string())
          .describe('Datos concretos de la tabla que la respaldan'),
      }),
    )
    .describe('Por qué se movió la serie'),
  suggestions: z
    .array(
      z.object({
        title: z.string().describe('Acción en una frase'),
        rationale: z.string().describe('Por qué ayuda, vinculado a los drivers'),
        impact: z.enum(['alto', 'medio', 'bajo']),
        effort: z.enum(['alto', 'medio', 'bajo']),
        horizon: z.string().describe("Ventana sugerida, ej. '1-3 meses'"),
        expectedEffect: z
          .string()
          .optional()
          .describe("ej. '+2-3M/mes de EBITDA'"),
      }),
    )
    .describe('Acciones a futuro priorizadas por impacto'),
  followUpQuestions: z
    .array(z.string())
    .describe('3-4 preguntas de seguimiento, cortas y accionables, que el usuario podría querer hacer sobre este análisis'),
});

export type Analisis = z.infer<typeof analisisSchema>;
