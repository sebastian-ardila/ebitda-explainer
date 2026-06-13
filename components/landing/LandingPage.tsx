'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowRight, ChevronDown, Sparkles, TrendingUp } from 'lucide-react';

import { detectLocale, messages, storeLocale, type Locale } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Hero3D } from './Hero3D';
import { STEP_VISUALS } from './StepVisual';

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') ?? c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function LandingPage() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => setLocale(detectLocale()), []);
  const t = messages[locale];
  const l = t.landing;

  function changeLocale(next: Locale) {
    storeLocale(next);
    setLocale(next);
  }

  // null = aún sin decidir (SSR/primer paint → fallback estático, protege LCP).
  const [lite, setLite] = useState<boolean | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setLite(reduced || window.innerWidth < 768 || !hasWebGL());
  }, []);

  // Lenis + GSAP ScrollTrigger (solo en la experiencia completa).
  useEffect(() => {
    if (lite !== false) return;

    gsap.registerPlugin(ScrollTrigger);
    // Mayor duración + lerp suave = scroll menos sensible / más cinematográfico.
    const lenis = new Lenis({ duration: 1.4, lerp: 0.08, wheelMultiplier: 0.8 });
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Progreso del hero → escena 3D. scrub:1.2 suaviza el seguimiento.
      ScrollTrigger.create({
        trigger: heroRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.2,
        onUpdate: (self) => {
          progressRef.current = self.progress;
        },
      });

      // Copy del hero y captions de los 3 beats. Cada beat se SOSTIENE
      // (entra, mantiene, sale), por lo que no parpadea al menor scroll.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
        },
      });
      tl.to('[data-hero-copy]', { autoAlpha: 0, y: -40, duration: 0.06 }, 0.05);

      // Ventanas amplias por beat: in (0.05) → hold (0.13) → out (0.05).
      const starts = [0.16, 0.42, 0.68];
      starts.forEach((at, i) => {
        tl.fromTo(
          `[data-beat="${i}"]`,
          { autoAlpha: 0, y: 30, filter: 'blur(6px)' },
          { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.05 },
          at,
        );
        tl.to(
          `[data-beat="${i}"]`,
          { autoAlpha: 0, y: -22, filter: 'blur(6px)', duration: 0.05 },
          at + 0.18,
        );
      });

      tl.fromTo(
        '[data-hero-cta]',
        { autoAlpha: 0, y: 24, scale: 0.94 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.06 },
        0.92,
      );

      // Revelado de las secciones inferiores con stagger por grupo.
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        const items = el.querySelectorAll<HTMLElement>('[data-reveal-item]');
        const targets = items.length ? items : [el];
        gsap.from(targets, {
          autoAlpha: 0,
          y: 34,
          scale: 0.97,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.12,
          scrollTrigger: { trigger: el, start: 'top 82%' },
        });
      });

      // Pasos: texto y visual entran desde lados opuestos con tilt 3D.
      gsap.utils.toArray<HTMLElement>('[data-step]').forEach((step) => {
        const text = step.querySelector('[data-step-text]');
        const visual = step.querySelector('[data-step-visual]');
        const dot = step.querySelector('[data-step-dot]');
        const tl = gsap.timeline({
          scrollTrigger: { trigger: step, start: 'top 78%' },
          defaults: { ease: 'power3.out', duration: 0.9 },
        });
        if (text) tl.from(text, { autoAlpha: 0, x: -40 }, 0);
        if (visual)
          tl.from(
            visual,
            { autoAlpha: 0, x: 60, rotateY: 12, scale: 0.94, transformOrigin: 'center' },
            0.1,
          );
        if (dot)
          tl.from(dot, { scale: 0, autoAlpha: 0, ease: 'back.out(2)', duration: 0.5 }, 0.25);
      });

      // Relleno del rail vertical atado al scroll de la sección de pasos.
      const fill = document.querySelector<HTMLElement>('[data-steps-fill]');
      if (fill) {
        gsap.to(fill, {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: fill.closest('section'),
            start: 'top 60%',
            end: 'bottom 80%',
            scrub: 0.6,
          },
        });
      }

      // Parallax suave de los orbes decorativos.
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        gsap.to(el, {
          yPercent: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [lite]);

  const full = lite === false;

  return (
    <div ref={rootRef} className="overflow-x-clip bg-[#fafaf9] text-stone-900">
      {/* Header fijo, mínimo */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-stone-200/60 bg-[#fafaf9]/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <span className="inline-flex items-center gap-2 text-lg font-bold tracking-tight">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm"
            >
              <TrendingUp size={15} strokeWidth={2.5} />
            </span>
            {t.appName}
          </span>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle locale={locale} onChange={changeLocale} />
            <Link
              href="/analizar"
              className="btn-press inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-stone-700"
            >
              {l.open}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero 3D (pin de 3 beats; más recorrido = scroll menos sensible) ── */}
      <div ref={heroRef} className={full ? 'relative h-[480vh]' : 'relative'}>
        <div
          className={`${
            full ? 'sticky top-0 h-screen' : 'relative min-h-[100svh]'
          } flex items-center justify-center overflow-hidden`}
        >
          <Hero3D progressRef={progressRef} lite={lite !== false} />

          {/* Copy principal */}
          <div data-hero-copy className="relative z-10 mx-auto max-w-2xl px-6 text-center">
            {/* Halo blanco radial que separa el texto de la animación 3D del fondo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[150%] w-[160%] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  'radial-gradient(closest-side, rgba(250,250,249,0.92) 0%, rgba(250,250,249,0.78) 45%, rgba(250,250,249,0.35) 70%, rgba(250,250,249,0) 100%)',
              }}
            />
            <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
              <Sparkles size={12} aria-hidden="true" />
              {l.badge}
            </p>
            <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-6xl">
              {l.heroTitle}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-base text-stone-600 sm:text-lg">
              {l.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/analizar"
                className="btn-press inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-colors hover:bg-emerald-700"
              >
                {l.heroCta}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href="/analizar"
                className="btn-press inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white/70 px-6 py-3 text-sm font-semibold text-stone-700 backdrop-blur-sm transition-colors hover:bg-white"
              >
                {l.heroSecondary}
              </Link>
            </div>
          </div>

          {/* Captions de los beats (solo experiencia completa) */}
          {full && (
            <>
              {l.beats.map((b, i) => (
                <div
                  key={i}
                  data-beat={i}
                  className="pointer-events-none invisible absolute bottom-[20%] left-1/2 z-10 w-[min(90vw,32rem)] -translate-x-1/2 text-center"
                >
                  <span className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <p className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                    {b.title}
                  </p>
                  <p className="mt-1.5 text-sm text-stone-500 sm:text-base">{b.text}</p>
                </div>
              ))}
              <div
                data-hero-cta
                className="invisible absolute bottom-[12%] left-1/2 z-10 -translate-x-1/2"
              >
                <Link
                  href="/analizar"
                  className="btn-press inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/30 transition-colors hover:bg-emerald-700"
                >
                  {l.heroCta}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
              <div className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2 text-stone-400">
                <span className="flex flex-col items-center gap-0.5 text-[11px] font-medium">
                  {l.scrollHint}
                  <ChevronDown size={15} className="animate-bounce" aria-hidden="true" />
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Cómo funciona: showcase del producto en filas alternadas ── */}
      <section className="relative overflow-hidden">
        <div
          data-parallax
          aria-hidden="true"
          className="animate-orb pointer-events-none absolute -left-40 top-20 -z-10 h-96 w-96 rounded-full bg-emerald-200/35 blur-3xl"
        />
        <div className="mx-auto max-w-5xl px-4 py-24 sm:px-6 sm:py-32">
          <div className="mb-16 max-w-xl">
            <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
              <span className="h-px w-6 bg-emerald-400" aria-hidden="true" />
              {l.howKicker}
            </p>
            <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              {l.howTitle}
            </h2>
          </div>

          {/* Rail vertical con relleno de progreso atado al scroll (escritorio) */}
          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute left-[7px] top-2 hidden h-[calc(100%-1rem)] w-px bg-stone-200 md:block"
            >
              <div data-steps-fill className="w-full origin-top bg-gradient-to-b from-emerald-400 to-teal-500" style={{ height: '100%', transform: 'scaleY(0)' }} />
            </div>

            <div className="space-y-20 sm:space-y-28 md:pl-12">
              {l.steps.map((s, i) => {
                const Visual = STEP_VISUALS[i];
                const flip = i % 2 === 1;
                return (
                  <div
                    key={i}
                    data-step
                    className="relative grid items-center gap-8 md:grid-cols-2 md:gap-14"
                  >
                    {/* Punto del rail */}
                    <span
                      data-step-dot
                      aria-hidden="true"
                      className="absolute -left-12 top-1.5 hidden h-4 w-4 rounded-full border-2 border-emerald-400 bg-[#fafaf9] md:block"
                    />
                    {/* Texto */}
                    <div data-step-text className={flip ? 'md:order-2' : ''}>
                      <div className="mb-4 flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="bg-gradient-to-br from-emerald-500 to-teal-600 bg-clip-text text-5xl font-bold leading-none text-transparent [-webkit-text-stroke:1.5px_theme(colors.emerald.400)] sm:text-6xl"
                        >
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="h-px flex-1 bg-gradient-to-r from-emerald-300/70 to-transparent" />
                      </div>
                      <h3 className="text-xl font-semibold sm:text-2xl">{s.title}</h3>
                      <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-stone-600">
                        {s.text}
                      </p>
                    </div>
                    {/* Visual del producto (tilt + flotación idle) */}
                    <div
                      data-step-visual
                      className={`group [perspective:1200px] ${flip ? 'md:order-1' : ''}`}
                    >
                      <div
                        className="animate-float transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(-6deg)_rotateX(3deg)_translateY(-6px)]"
                        style={{ animationDelay: `${i * 1.2}s` }}
                      >
                        <Visual />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA final con orbe vivo ── */}
      <section className="relative overflow-hidden px-4 py-28 sm:px-6 sm:py-36">
        <div
          aria-hidden="true"
          className="animate-orb pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-emerald-200/50 via-teal-200/40 to-cyan-200/30 blur-3xl"
        />
        <div data-reveal className="mx-auto max-w-3xl text-center">
          <h2
            data-reveal-item
            className="text-balance text-3xl font-bold tracking-tight sm:text-5xl"
          >
            {l.finalTitle}
          </h2>
          <div data-reveal-item className="mt-10">
            <Link
              href="/analizar"
              className="btn-press inline-flex items-center gap-2 rounded-2xl bg-stone-900 px-8 py-4 text-base font-semibold text-white shadow-xl shadow-stone-900/20 transition-colors hover:bg-emerald-600 hover:shadow-emerald-600/30"
            >
              {l.finalCta}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200/70 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-center sm:px-6">
          <p className="text-xs text-stone-500">{l.footerNote}</p>
          <p className="text-xs text-stone-400">
            © {new Date().getFullYear()} {t.appName}
          </p>
        </div>
      </footer>
    </div>
  );
}
