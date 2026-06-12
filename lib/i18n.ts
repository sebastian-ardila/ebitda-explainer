export type Locale = 'es' | 'en';

/** RF-8: sigue al idioma del navegador; inglés como fallback. */
export function detectLocale(): Locale {
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es')) {
    return 'es';
  }
  return 'en';
}

const es = {
    appName: 'Tendencia',
    tagline: 'Sube tu Excel y entiende por qué se movió tu métrica — y qué hacer ahora.',
    dropTitle: 'Arrastra tu archivo aquí',
    dropHint: 'o haz clic para seleccionar (.xlsx o .csv, máx. 2 MB / 200 filas)',
    tryExample: 'Probar con datos de ejemplo',
    downloadTemplate: 'Descargar plantilla de ejemplo',
    privacyNote: 'Tus datos se procesan en memoria y se envían a un proveedor de IA solo para generar el análisis. No se almacenan.',
    previewTitle: 'Confirma tus columnas',
    metricLabel: '¿Qué métrica quieres analizar?',
    periodLabel: '¿Cuál es la columna de periodo?',
    analyze: 'Analizar',
    back: 'Volver',
    analyzing: 'Analizando tus datos…',
    whyMoved: '¿Por qué se movió?',
    whatToDo: 'Qué hacer a futuro',
    impact: 'Impacto',
    effort: 'Esfuerzo',
    horizon: 'Horizonte',
    expectedEffect: 'Efecto esperado',
    evidence: 'Evidencia',
    level: { alto: 'Alto', medio: 'Medio', bajo: 'Bajo' } as Record<string, string>,
    analyzeAnother: 'Analizar otro archivo',
    feedbackQuestion: '¿Te resultó útil este análisis?',
    feedbackThanks: '¡Gracias por tu feedback!',
    retry: 'Reintentar',
    errors: {
      generic: 'Algo salió mal al generar el análisis. Revisa tu conexión e inténtalo de nuevo.',
      badFile: 'No pudimos leer el archivo. Verifica que sea un .xlsx o .csv válido.',
      tooBig: 'El archivo supera el límite de 2 MB.',
      tooManyRows: 'El archivo supera el límite de 200 filas del MVP.',
      noNumeric: 'No encontramos columnas numéricas para analizar.',
      noPeriod: 'No reconocimos una columna de periodo. Selecciónala manualmente.',
      empty: 'El archivo está vacío o no tiene datos reconocibles.',
    },
    disclaimer:
      'Este análisis es generado por IA y no constituye asesoría financiera profesional. Es solo una herramienta de apoyo; para decisiones importantes, consulta a un experto.',
};

export type Messages = typeof es;

const en: Messages = {
    appName: 'Tendencia',
    tagline: 'Upload your Excel and understand why your metric moved — and what to do next.',
    dropTitle: 'Drop your file here',
    dropHint: 'or click to browse (.xlsx or .csv, max 2 MB / 200 rows)',
    tryExample: 'Try with sample data',
    downloadTemplate: 'Download sample template',
    privacyNote: 'Your data is processed in memory and sent to an AI provider only to generate the analysis. Nothing is stored.',
    previewTitle: 'Confirm your columns',
    metricLabel: 'Which metric do you want to analyze?',
    periodLabel: 'Which is the period column?',
    analyze: 'Analyze',
    back: 'Back',
    analyzing: 'Analyzing your data…',
    whyMoved: 'Why did it move?',
    whatToDo: 'What to do next',
    impact: 'Impact',
    effort: 'Effort',
    horizon: 'Horizon',
    expectedEffect: 'Expected effect',
    evidence: 'Evidence',
    level: { alto: 'High', medio: 'Medium', bajo: 'Low' } as Record<string, string>,
    analyzeAnother: 'Analyze another file',
    feedbackQuestion: 'Was this analysis useful?',
    feedbackThanks: 'Thanks for your feedback!',
    retry: 'Retry',
    errors: {
      generic: 'Something went wrong while generating the analysis. Check your connection and try again.',
      badFile: "We couldn't read the file. Make sure it's a valid .xlsx or .csv.",
      tooBig: 'The file exceeds the 2 MB limit.',
      tooManyRows: 'The file exceeds the 200-row MVP limit.',
      noNumeric: "We couldn't find numeric columns to analyze.",
      noPeriod: "We couldn't recognize a period column. Please select it manually.",
      empty: 'The file is empty or has no recognizable data.',
    },
    disclaimer:
      'This analysis is AI-generated and does not constitute professional financial advice. It is a support tool only; for important decisions, consult a qualified expert.',
};

export const messages: Record<Locale, Messages> = { es, en };
