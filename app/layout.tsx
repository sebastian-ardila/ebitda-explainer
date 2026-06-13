import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tendencia — Análisis de series temporales con IA',
  description:
    'Sube un Excel con tus datos de negocio y obtén una gráfica más un análisis de IA que explica por qué se movió tu métrica y qué hacer a futuro.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body className="min-h-screen">
        {/* Resplandor decorativo superior */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-80 bg-gradient-to-b from-emerald-100/60 via-emerald-50/30 to-transparent"
        />
        {children}
      </body>
    </html>
  );
}
