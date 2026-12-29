/** Duraciones (s) de las entradas que ocultan el pop-in. */
export const IMAGE_FADE = 0.35
export const MODEL_FADE = 0.3
export const ROOM_FADE = 0.3

/** Un frame lento (subir una textura, compilar un shader) no puede consumir la transición entera. */
const MAX_STEP = 1 / 30

/** Avance lineal 0..1 tras `dt` segundos, con el paso acotado. */
export function stepFade(progress: number, dt: number, duration: number): number {
  if (duration <= 0) return 1
  return Math.min(1, Math.max(0, progress) + Math.min(MAX_STEP, Math.max(0, dt)) / duration)
}

/** Curva de entrada (ease-out cúbica): 0 → 0, 1 → 1, sin pasarse. */
export function easeEntrance(progress: number): number {
  const p = Math.min(1, Math.max(0, progress))
  return 1 - (1 - p) ** 3
}

/** Valor entre `from` y 1 para el avance dado (escalas de entrada). */
export const entranceScale = (from: number, progress: number) => from + (1 - from) * easeEntrance(progress)

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
