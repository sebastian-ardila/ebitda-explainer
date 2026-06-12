import { streamText, Output } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { analisisSchema } from '@/lib/schema';

export const maxDuration = 60;

export async function POST(req: Request) {
  const { tablaMarkdown, metrica, locale } = (await req.json()) as {
    tablaMarkdown?: string;
    metrica?: string;
    locale?: 'es' | 'en';
  };

  if (!tablaMarkdown || !metrica) {
    return Response.json(
      { error: 'tablaMarkdown y metrica son requeridos' },
      { status: 400 },
    );
  }

  const idioma = locale === 'es' ? 'español' : 'inglés'; // 'en' es el fallback (RF-8)

  const result = streamText({
    model: anthropic(process.env.ANALYSIS_MODEL ?? 'claude-sonnet-4-6'),
    maxOutputTokens: Number(process.env.MAX_OUTPUT_TOKENS ?? 2048),
    output: Output.object({
      schema: analisisSchema,
      name: 'analisis_serie_temporal',
      description:
        'Serie temporal lista para un line chart + drivers causales + sugerencias a futuro',
    }),
    system:
      'Eres un analista financiero. Recibes una tabla mensual con una métrica y TODOS sus drivers ' +
      '(componentes que la generan) más una columna de eventos. Usa TODAS las columnas para inferir ' +
      'por qué se movió la métrica; cada causa debe apoyarse en datos concretos de la tabla (campo evidence) ' +
      'y NUNCA inventes datos que no estén en ella. ' +
      'Genera entre 2 y 5 drivers y entre 3 y 5 sugerencias accionables, priorizadas por impacto descendente. ' +
      'En chart.series incluye un punto por periodo en orden cronológico, con date en formato ISO YYYY-MM, ' +
      'y agrega annotation solo en los puntos relevantes. ' +
      'Incluye además en followUpQuestions entre 3 y 4 preguntas de seguimiento, cortas y accionables, ' +
      'que el usuario podría querer hacerle a un analista sobre este análisis. ' +
      `Redacta TODO el contenido textual de la salida (headline, cause, evidence, suggestions, etiquetas) en ${idioma}.`,
    prompt:
      `Métrica a analizar: ${metrica}.\n\n` +
      `Tabla completa (no omitas ninguna columna):\n\n${tablaMarkdown}`,
  });

  return result.toTextStreamResponse();
}
