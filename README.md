# Tendencia

Análisis de series temporales asistido por IA a partir de un Excel. Sube un `.xlsx`/`.csv` con tu métrica mensual y sus drivers, y obtén una gráfica de líneas más un análisis generado por Claude que explica **por qué** se movió la serie y **qué hacer a futuro**. (MVP según PRD v0.1.)

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS 4 + AI SDK de Vercel (`ai` v6, `streamText` + `Output.object`) con `@ai-sdk/anthropic`, validación Zod, SheetJS para parseo en cliente y recharts para la gráfica.

## Desarrollo local

```bash
npm install
# edita .env.local y pon tu ANTHROPIC_API_KEY
npm run dev
```

Abre http://localhost:3000. El botón **"Probar con datos de ejemplo"** ejecuta la demo completa sin subir ningún archivo.

## Variables de entorno (`.env.local`)

| Variable | Descripción | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | Clave de la API de Anthropic (requerida) | — |
| `ANALYSIS_MODEL` | Modelo de Claude a usar | `claude-sonnet-4-6` |
| `MAX_OUTPUT_TOKENS` | Límite de tokens de salida | `2048` |

## Deploy en AWS Amplify

1. Conecta el repo en Amplify Hosting (detecta Next.js SSR automáticamente; usa el `amplify.yml` incluido).
2. En **App settings → Environment variables** agrega `ANTHROPIC_API_KEY` (y opcionalmente `ANALYSIS_MODEL`, `MAX_OUTPUT_TOKENS`).
3. El `amplify.yml` vuelca esas variables a `.env.production` en build para que el route handler las vea en runtime.

También es deployable en Vercel sin cambios (las env vars se configuran en el dashboard).

## Estructura

```
app/
  page.tsx              # Pantalla única: subida → confirmación → resultado (streaming)
  layout.tsx
  api/analyze/route.ts  # streamText + Output.object(analisisSchema) → Claude
components/
  FileDrop.tsx          # Drag & drop de .xlsx/.csv
  ColumnConfirm.tsx     # Vista previa + selección de métrica/periodo
  AnalysisChart.tsx     # Line chart (recharts) con anotaciones
  DriverCard.tsx        # Causas con dirección, magnitud y evidencia
  SuggestionCard.tsx    # Acciones con badges de impacto/esfuerzo
  LanguageToggle.tsx    # Toggle ES/EN (re-genera el análisis)
lib/
  schema.ts             # Esquema Zod: contrato IA ↔ UI
  parse.ts              # SheetJS + detección de columnas (RF-2)
  sample-data.ts        # Dataset de ejemplo empaquetado (RF-7)
  i18n.ts               # Mensajes ES/EN + detección de idioma (RF-8)
  analytics.ts          # Stub de eventos (§16)
amplify.yml             # Build spec para AWS Amplify
```

## Notas

- Sin persistencia ni autenticación por diseño (MVP): cada análisis es efímero.
- Límites del MVP: 2 MB / 200 filas por archivo.
- El disclaimer de RF-9 se muestra siempre junto al resultado.
