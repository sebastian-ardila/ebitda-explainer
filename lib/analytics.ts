/**
 * Stub de analítica (§16 del PRD). Sustituir por el proveedor real
 * (PostHog, Amplitude, etc.) cuando se decida.
 */
export type AnalyticsEvent =
  | 'file_uploaded'
  | 'example_loaded'
  | 'analysis_started'
  | 'analysis_completed'
  | 'analysis_failed'
  | 'feedback_thumb'
  | 'analyze_another_clicked'
  | 'analysis_stopped';

export function track(event: AnalyticsEvent, props?: Record<string, unknown>): void {
  if (process.env.NODE_ENV !== 'production') {
    console.debug('[analytics]', event, props ?? {});
  }
  // TODO: enviar al proveedor de analítica.
}
