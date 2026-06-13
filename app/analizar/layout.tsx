import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tendencia — Analiza tu Excel',
  description:
    'Sube tu Excel mensual y obtén gráfica, causas con evidencia y acciones priorizadas, generadas por IA.',
};

export default function AnalizarLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
