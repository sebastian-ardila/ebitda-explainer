import { streamText, convertToModelMessages, type UIMessage } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';

export const maxDuration = 60;

export async function POST(req: Request) {
  const { messages, context, locale } = (await req.json()) as {
    messages?: UIMessage[];
    context?: string;
    locale?: 'es' | 'en';
  };

  if (!messages || !context) {
    return Response.json(
      { error: 'messages y context son requeridos' },
      { status: 400 },
    );
  }

  const idioma = locale === 'es' ? 'español' : 'inglés';

  const result = streamText({
    model: anthropic(process.env.ANALYSIS_MODEL ?? 'claude-sonnet-4-6'),
    maxOutputTokens: Number(process.env.MAX_OUTPUT_TOKENS ?? 2048),
    system:
      'Eres un analista financiero que responde preguntas sobre un análisis ya generado. ' +
      'Usa EXCLUSIVAMENTE el contexto proporcionado (la tabla de datos y el análisis). ' +
      'No inventes datos que no estén en el contexto; si algo no se puede responder con él, dilo. ' +
      'IMPORTANTE: la interfaz ya le muestra al usuario una gráfica de líneas de la métrica, ' +
      'construida con los mismos datos de la tabla del contexto (eje X: periodos, eje Y: valor de la métrica). ' +
      'Si preguntan por "la gráfica", explícala usando esos datos; NUNCA digas que no puedes ver la gráfica. ' +
      'FORMATO: responde corto (2-6 frases, o una lista breve). Usa Markdown sencillo: ' +
      'negritas y listas con viñetas como máximo. NO uses tablas, encabezados (#), ni separadores (---). ' +
      `Responde SIEMPRE en ${idioma}.\n\n` +
      `--- CONTEXTO ---\n${context}\n--- FIN DEL CONTEXTO ---`,
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
