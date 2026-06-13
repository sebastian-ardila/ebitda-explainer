import type { Metadata } from 'next';
import { LandingPage } from '@/components/landing/LandingPage';

export const metadata: Metadata = {
  title: 'Tendencia — Tu Excel ya sabe por qué',
  description:
    'Convierte tu Excel mensual en una historia: qué se movió, por qué pasó y qué hacer ahora. Gráfica, causas con evidencia y acciones priorizadas, generadas por IA.',
};

export default function Landing() {
  return <LandingPage />;
}
