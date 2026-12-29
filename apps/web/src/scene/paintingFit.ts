export const DEFAULT_ASPECT = 4 / 3

/** Proporción ancho/alto, o `null` si las medidas no sirven. */
export function aspectOf(size?: { width: number; height: number } | null): number | null {
  const a = size ? size.width / size.height : NaN
  return Number.isFinite(a) && a > 0 ? a : null
}

/** El rectángulo más grande con esa proporción que cabe en `maxW` × `maxH`. */
export function fitContain(maxW: number, maxH: number, aspect: number): { w: number; h: number } {
  const w = Math.min(maxW, maxH * aspect)
  return { w, h: w / aspect }
}
