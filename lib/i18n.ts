export type Locale = 'es' | 'en';

const LOCALE_KEY = 'tendencia.locale';

/**
 * RF-8: idioma elegido por el usuario (persistido) → idioma del navegador →
 * inglés como fallback. Así el toggle se respeta entre la landing y la app.
 */
export function detectLocale(): Locale {
  if (typeof window !== 'undefined') {
    try {
      const stored = window.localStorage.getItem(LOCALE_KEY);
      if (stored === 'es' || stored === 'en') return stored;
    } catch {
      /* localStorage no disponible */
    }
    if (navigator.language?.toLowerCase().startsWith('es')) return 'es';
  }
  return 'en';
}

/** Persiste la elección manual del toggle ES/EN. */
export function storeLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    /* localStorage no disponible */
  }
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
    menu: {
      home: 'Inicio',
      newAnalysis: 'Nuevo análisis',
      newAnalysisShort: 'Nuevo',
      template: 'Plantilla',
      open: 'Abrir menú',
      close: 'Cerrar menú',
    },
    readyTitle: 'Datos listos para analizar',
    readySubtitle:
      'Revisa la métrica y el periodo en la pestaña Datos, o lanza el análisis directamente.',
    analyzeNow: 'Analizar ahora',
    reviewData: 'Revisar datos',
    uploadAnother: 'Subir otro archivo',
    viewProgress: 'Ver progreso',
    yourData: 'Tus datos',
    reanalyze: 'Volver a analizar',
    changeData: 'Cambiar datos',
    suggestionsHint: 'Toca una acción para explorarla en el chat.',
    suggestionQuestion: (title: string) =>
      `Cuéntame más sobre esta acción: "${title}". ¿Cómo la implemento, qué impacto tendría y por dónde empiezo?`,
    driversHint: 'Toca un movimiento y el chat te lo explica con la evidencia.',
    driverQuestion: (metric: string, period: string, magnitude: string) =>
      `Explícame el movimiento de ${metric} en ${period} (${magnitude}): ¿qué lo causó según mis datos y qué evidencia concreta hay en la tabla?`,
    crumb: { home: 'Inicio', preview: 'Vista previa', result: 'Análisis' },
    sampleData: 'Datos de ejemplo',
    sampleFileName: 'ejemplo-ebitda.xlsx',
    viewData: 'Ver datos',
    rowsLabel: (n: number) => `${n} filas`,
    stop: 'Detener',
    stopped: 'Análisis detenido.',
    resume: 'Reanudar',
    aiBadge: 'IA',
    aiGenerated: 'Generado por IA',
    chat: {
      title: 'Pregunta sobre tu análisis',
      placeholder: 'Escribe tu pregunta…',
      send: 'Enviar',
      suggested: 'Preguntas sugeridas',
      open: 'Abrir chat',
      close: 'Cerrar chat',
      error: 'No se pudo responder. Inténtalo de nuevo.',
      empty: 'Hazme una pregunta sobre el análisis.',
    },
    heroTitle: 'Analiza tu EBITDA fácilmente y sin alucinaciones',
    heroSubtitle: 'Sube tu Excel y entiende por qué se movió tu métrica — y qué hacer ahora.',
    examplesTitle: 'Explora ejemplos',
    examplesSubtitle: 'Resultados de muestra para que veas cómo funciona. Descarga la plantilla y prueba con tus datos.',
    steps: {
      aria: 'Progreso',
      upload: 'Subir datos',
      confirm: 'Confirmar columnas',
      result: 'Resultado',
    },
    progress: {
      reading: 'Leyendo tu tabla',
      chart: 'Generando la gráfica',
      drivers: 'Identificando causas',
      suggestions: 'Preparando recomendaciones',
    },
    adjustColumns: 'Ajustar columnas',
    metricTag: 'Métrica',
    periodTag: 'Periodo',
    analyzeSummary: (metric: string, n: number) =>
      `Analizaremos ${metric} a lo largo de ${n} periodos.`,
    tabs: { data: 'Datos', analysis: 'Análisis', result: 'Resultado' },
    emptyTitle: 'Tu análisis aparecerá aquí',
    emptySubtitle:
      'Sube un archivo o prueba con los datos de ejemplo para ver la gráfica, las causas y las recomendaciones.',
    dataHint: 'Carga un archivo o elige un ejemplo para ver y confirmar los datos.',
    yourFile: 'Tu archivo',
    landing: {
      open: 'Abrir la app',
      badge: 'Métricas · IA · Tendencias',
      heroTitle: 'Tus datos ya saben por qué.',
      heroSubtitle:
        'Tendencia convierte tus métricas mes a mes en una historia: qué se movió, por qué pasó y qué hacer ahora.',
      heroCta: 'Analizar mis datos',
      heroSecondary: 'Ver un ejemplo',
      scrollHint: 'Desplázate',
      beats: [
        { title: 'Datos dispersos', text: 'Tus métricas viven sueltas, sin contexto.' },
        { title: 'La IA conecta las causas', text: 'Métrica, drivers y eventos se correlacionan solos.' },
        { title: 'Una tendencia clara', text: 'Gráfica, causas con evidencia y acciones priorizadas.' },
      ],
      howKicker: 'En 3 pasos',
      howTitle: 'De tus datos a decisiones, sin fricción',
      steps: [
        { title: 'Trae tus datos', text: 'Sube una tabla o conecta tu fuente. Sin configuración.' },
        { title: 'La IA analiza', text: 'Correlaciona tu métrica con sus drivers y eventos, periodo a periodo.' },
        { title: 'Decide con evidencia', text: 'Recibes la gráfica, las causas citando tus datos y acciones priorizadas.' },
      ],
      finalTitle: '¿Listo para entender tus números?',
      finalCta: 'Abrir Tendencia',
      footerNote:
        'El análisis es generado por IA y no constituye asesoría financiera profesional.',
    },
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
    menu: {
      home: 'Home',
      newAnalysis: 'New analysis',
      newAnalysisShort: 'New',
      template: 'Template',
      open: 'Open menu',
      close: 'Close menu',
    },
    readyTitle: 'Data ready to analyze',
    readySubtitle:
      'Review the metric and period in the Data tab, or launch the analysis right away.',
    analyzeNow: 'Analyze now',
    reviewData: 'Review data',
    uploadAnother: 'Upload another file',
    viewProgress: 'View progress',
    yourData: 'Your data',
    reanalyze: 'Re-analyze',
    changeData: 'Change data',
    suggestionsHint: 'Tap an action to explore it in the chat.',
    suggestionQuestion: (title: string) =>
      `Tell me more about this action: "${title}". How do I implement it, what impact would it have, and where do I start?`,
    driversHint: 'Tap a movement and the chat explains it with the evidence.',
    driverQuestion: (metric: string, period: string, magnitude: string) =>
      `Explain the ${metric} movement in ${period} (${magnitude}): what caused it according to my data, and what concrete evidence is in the table?`,
    crumb: { home: 'Home', preview: 'Preview', result: 'Analysis' },
    sampleData: 'Sample data',
    sampleFileName: 'ejemplo-ebitda.xlsx',
    viewData: 'View data',
    rowsLabel: (n: number) => `${n} rows`,
    stop: 'Stop',
    stopped: 'Analysis stopped.',
    resume: 'Resume',
    aiBadge: 'AI',
    aiGenerated: 'AI-generated',
    chat: {
      title: 'Ask about your analysis',
      placeholder: 'Type your question…',
      send: 'Send',
      suggested: 'Suggested questions',
      open: 'Open chat',
      close: 'Close chat',
      error: "Couldn't answer. Try again.",
      empty: 'Ask me a question about the analysis.',
    },
    heroTitle: 'Analyze your EBITDA easily and without hallucinations',
    heroSubtitle: 'Upload your Excel and understand why your metric moved — and what to do next.',
    examplesTitle: 'Explore examples',
    examplesSubtitle: 'Sample results so you can see how it works. Download the template and try it with your data.',
    steps: {
      aria: 'Progress',
      upload: 'Upload data',
      confirm: 'Confirm columns',
      result: 'Result',
    },
    progress: {
      reading: 'Reading your table',
      chart: 'Building the chart',
      drivers: 'Identifying causes',
      suggestions: 'Preparing recommendations',
    },
    adjustColumns: 'Adjust columns',
    metricTag: 'Metric',
    periodTag: 'Period',
    analyzeSummary: (metric: string, n: number) =>
      `We'll analyze ${metric} across ${n} periods.`,
    tabs: { data: 'Data', analysis: 'Analysis', result: 'Result' },
    emptyTitle: 'Your analysis will appear here',
    emptySubtitle:
      'Upload a file or try the sample data to see the chart, causes, and recommendations.',
    dataHint: 'Upload a file or pick an example to view and confirm the data.',
    yourFile: 'Your file',
    landing: {
      open: 'Open the app',
      badge: 'Metrics · AI · Trends',
      heroTitle: 'Your data already knows why.',
      heroSubtitle:
        'Tendencia turns your metrics period by period into a story: what moved, why it happened, and what to do next.',
      heroCta: 'Analyze my data',
      heroSecondary: 'See an example',
      scrollHint: 'Scroll',
      beats: [
        { title: 'Scattered data', text: 'Your metrics live loose, without context.' },
        { title: 'AI connects the causes', text: 'Metric, drivers, and events correlate themselves.' },
        { title: 'One clear trend', text: 'Chart, evidence-backed causes, and prioritized actions.' },
      ],
      howKicker: 'In 3 steps',
      howTitle: 'From your data to decisions, friction-free',
      steps: [
        { title: 'Bring your data', text: 'Upload a table or connect your source. Zero setup.' },
        { title: 'AI analyzes', text: 'It correlates your metric with its drivers and events, period by period.' },
        { title: 'Decide with evidence', text: 'Get the chart, causes citing your data, and prioritized actions.' },
      ],
      finalTitle: 'Ready to understand your numbers?',
      finalCta: 'Open Tendencia',
      footerNote:
        'The analysis is AI-generated and does not constitute professional financial advice.',
    },
};

export const messages: Record<Locale, Messages> = { es, en };
