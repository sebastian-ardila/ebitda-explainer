# Diseño: Chat, controles de UI y badges de IA

Fecha: 2026-06-12
Estado: Aprobado para implementación

## Objetivo

Ampliar la app `Tendencia` (Next.js 16, App Router) con seis funcionalidades de
interfaz y conversación sobre el análisis generado, manteniendo el flujo actual
(`upload → confirm → result`) y sin añadir dependencias nuevas.

## Contexto actual

- `app/page.tsx` maneja las tres etapas con un estado `Stage`.
- El análisis se genera por streaming con `experimental_useObject` (`@ai-sdk/react`)
  contra `app/api/analyze/route.ts`, que usa `streamText` + `Output.object` con
  `analisisSchema` (`lib/schema.ts`).
- El dato de ejemplo (`lib/sample-data.ts`) hoy se lanza con un botón que salta
  directo a `result`, sin previsualización.
- Los archivos reales sí pasan por `ColumnConfirm` (tabla + selectores) antes de
  analizar.

## Funcionalidades

### 1. Cabecera con menú responsive — `components/AppHeader.tsx` (nuevo)

Reemplaza el `<header>` actual de `page.tsx`.

- Marca **Tendencia** a la izquierda.
- Navegación a la derecha: **Inicio**, **Plantilla**, selector de **Idioma**.
  - **Inicio** → `handleReset()` (vuelve a `upload`).
  - **Plantilla** → `downloadSampleXlsx()`.
  - **Idioma** → reutiliza `LanguageToggle` (sin cambios de lógica).
- Responsive:
  - Escritorio (`≥ sm`): enlaces en línea.
  - Móvil (`< sm`): botón hamburguesa `☰` que abre/cierra un panel desplegable
    con los mismos enlaces. Estado `open` local; se cierra al pulsar un enlace.
- Accesibilidad: `aria-expanded`, `aria-controls`, `aria-label` en el botón.

### 2. Breadcrumb — `components/Breadcrumb.tsx` (nuevo)

Debajo de la cabecera. Refleja la etapa actual:

| Stage     | Breadcrumb                  |
|-----------|-----------------------------|
| `upload`  | Inicio                      |
| `confirm` | Inicio › Vista previa       |
| `result`  | Inicio › Análisis           |

- Recibe `stage` y un callback `onNavigate(target)`.
- Niveles anteriores son clicables: **Inicio** → `handleReset()`. El nivel actual
  no es clicable (`aria-current="page"`).

### 3. Detener el streaming — edición de `app/page.tsx`

- `useObject` ya expone `stop()` ("aborta y conserva el objeto parcial").
- En `result`, mientras `isLoading`, junto a "Analizando…" se muestra un botón
  **`■ Detener`** → llama a `stop()` y marca un estado local `stopped = true`.
- Tras detener: lo parcial (`object`) permanece en pantalla. Se muestra un aviso
  "Análisis detenido" + botón **`Reanudar`** que re-lanza `submit(lastPayload)`
  (limpia `stopped`).
- `stopped` se resetea en cada `startAnalysis` y en `handleReset`.

### 4. Ejemplo como archivo adjunto — `components/SampleFileCard.tsx` (nuevo)

En `upload`, debajo de la zona de subida real (que NO se modifica):

- Tarjeta con `📄 ejemplo-ebitda.xlsx · {n} filas` (n = `sampleRows.length`).
- **`👁 Ver datos`** → carga `sampleRows`/columnas y va a `confirm` (misma vista
  previa que los archivos reales). Nuevo handler `verEjemplo()`.
- **`▶ Analizar`** → atajo directo a `result` (comportamiento actual de
  `handleExample`, renombrado a `analizarEjemplo()`).
- Debajo, el enlace de descargar plantilla (se mantiene).

### 5. Chat sobre el análisis — `components/ChatPanel.tsx` + `app/api/chat/route.ts` (nuevos)

Visible solo en `result`.

**Backend (`app/api/chat/route.ts`):**
- `POST` con `streamText` + `anthropic(process.env.ANALYSIS_MODEL ?? 'claude-sonnet-4-6')`.
- Recibe `messages` (historial UI) + `context` (string con la tabla markdown y un
  resumen del análisis generado: headline, drivers, suggestions).
- System prompt: responde SOLO sobre el contexto provisto; no inventa datos; usa
  el idioma activo; mismo tono de analista financiero que `/api/analyze`.
- Devuelve `result.toUIMessageStreamResponse()`.

**Cliente (`ChatPanel`):**
- `useChat` de `@ai-sdk/react`, con transporte apuntando a `/api/chat` y enviando
  `context` + `locale` en el body.
- Lista de mensajes (usuario / asistente) con streaming.
- Input de texto + envío.
- **Preguntas sugeridas:** chips clicables con los `followUpQuestions` del
  análisis (ver §7). Al pulsar un chip se envía esa pregunta.
- Cada respuesta del asistente lleva un `AiBadge`.

**Responsive:**
- Escritorio (`≥ lg`): en `result`, layout de dos columnas — análisis a la
  izquierda (flex) y `ChatPanel` como panel fijo a la derecha (`sticky`, ancho
  ~`w-96`). El contenedor de `main` se ensancha a `max-w-6xl` solo en `result`.
- Tablet/móvil (`< lg`): el análisis ocupa el ancho completo; un botón flotante
  `💬` abre el chat como panel deslizante (slide-over) casi a pantalla completa,
  con botón de cerrar. Estado `chatOpen` local.

### 6. Badge "generado con IA" — `components/AiBadge.tsx` (nuevo)

- Píldora reutilizable: `✨ IA` (ES) / `✨ AI` (EN), estilo sutil.
- Se coloca en cada bloque generado por IA: titular (`headline`), gráfico,
  sección "¿Por qué se movió?", sección "Qué hacer" y las respuestas del chat.

### 7. Preguntas de seguimiento — `lib/schema.ts` + `app/api/analyze/route.ts`

- Se añade al `analisisSchema` un campo:
  `followUpQuestions: z.array(z.string()).describe('3-4 preguntas de seguimiento que el usuario podría querer hacer sobre este análisis')`.
- Llegan junto con el análisis (sin llamada extra ni latencia adicional).
- El system prompt de `/api/analyze` se amplía para pedir 3-4 preguntas de
  seguimiento accionables, en el idioma activo.

## Strings i18n (ES/EN) a añadir en `lib/i18n.ts`

- `menu.home` = Inicio / Home
- `menu.template` = Plantilla / Template
- `menu.open` = Abrir menú / Open menu (aria)
- `menu.close` = Cerrar menú / Close menu (aria)
- `crumb.preview` = Vista previa / Preview
- `crumb.result` = Análisis / Analysis
- `sampleData` = Datos de ejemplo / Sample data
- `sampleFileName` = ejemplo-ebitda.xlsx (igual en ambos)
- `viewData` = Ver datos / View data
- `rowsLabel(n)` = "{n} filas" / "{n} rows"
- `stop` = Detener / Stop
- `stopped` = Análisis detenido / Analysis stopped
- `resume` = Reanudar / Resume
- `aiBadge` = IA / AI
- `chat.title` = Pregunta sobre tu análisis / Ask about your analysis
- `chat.placeholder` = Escribe tu pregunta… / Type your question…
- `chat.send` = Enviar / Send
- `chat.suggested` = Preguntas sugeridas / Suggested questions
- `chat.open` = Abrir chat / Open chat
- `chat.close` = Cerrar chat / Close chat
- `chat.error` = No se pudo responder. Inténtalo de nuevo. / Couldn't answer. Try again.

## Arquitectura y límites

- Cada componente nuevo tiene una responsabilidad única y recibe lo que necesita
  por props (sin acoplarse al estado global de `page.tsx`).
- `page.tsx` orquesta: estados de etapa, datos, `stopped`, `chatOpen`, y compone
  los componentes. La lógica de cada pieza vive en su componente.
- El chat es un módulo aislado: su único contrato con el resto es el `context`
  (tabla + resumen del análisis) y el `locale`.

## Manejo de errores

- Chat: si la petición falla, se muestra `chat.error` y se permite reintentar.
- Detener: `stop()` no produce error; deja `isLoading=false` y `stopped=true`.
- El resto del manejo de errores existente (análisis, subida) se mantiene igual.

## Fuera de alcance (YAGNI)

- Persistencia del historial de chat (se pierde al reiniciar/reset).
- Exportar la conversación.
- Autenticación o multiusuario.
- Cambiar el flujo de subida de archivos reales.

## Verificación

- `npm run build` sin errores de tipos.
- Manual: en escritorio y en móvil (DevTools responsive) comprobar:
  cabecera/menú, breadcrumb por etapa, detener+reanudar, tarjeta de ejemplo
  (ver datos y analizar), chat (sugeridas, preguntar, responsive), badges.
