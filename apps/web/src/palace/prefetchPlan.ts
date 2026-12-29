/** Tope de descargas anticipadas por anillo de salas (distancia 1 y distancia 2) en cada cambio de sala. */
export const MODEL_BUDGET = 3
export const IMAGE_BUDGET = 3

/** Solo modelos servidos por nuestro servidor (misma forma que `DynamicAssetSchema`): nunca URLs externas. */
export const isPreloadableModel = (url: string | undefined): url is string =>
  !!url && /^\/api\/assets\/[A-Za-z0-9_-]{1,64}\.glb$/.test(url)

/**
 * Qué conviene descargar por adelantado de las salas que están a `distance` saltos: en orden de sala, sin repetir
 * lo que ya está en `done` y como mucho `budget` elementos. Pura: quien la llama marca `done` al descargar.
 */
export function planPrefetch<R extends { id: string }>(
  rooms: readonly R[],
  distances: ReadonlyMap<string, number>,
  distance: number,
  itemsOf: (room: R) => readonly string[],
  done: ReadonlySet<string>,
  budget: number,
): string[] {
  const plan = new Set<string>()
  for (const room of rooms) {
    if (distances.get(room.id) !== distance) continue
    for (const item of itemsOf(room)) {
      if (plan.size >= budget) return [...plan]
      if (!done.has(item)) plan.add(item)
    }
  }
  return [...plan]
}
