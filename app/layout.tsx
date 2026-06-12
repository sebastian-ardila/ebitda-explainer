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
    <html lang="es">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
