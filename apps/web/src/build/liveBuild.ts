import { edgesAtArrival, type GraphEdge, type InputImage, type Museum, type Room, type Source } from '@mus3o/shared'
import {
  ApiError,
  describeAiError,
  generateMuseum,
  generateMuseumFromFiles,
  generateMuseumFromFilesStream,
  generateMuseumStream,
  looksLikeTopic,
  type FilesStage,
} from '../lib/api'
import { prefetchRoomImages } from '../lib/images'
import { useStore } from '../store'
import { newBuildSession } from './session'

/** Pausa entre salas al reproducir un museo que no llegó por streaming (el servidor falló o no tiene el endpoint). */
const REPLAY_GAP_MS = 450
// Plazos del cliente: más largos que los del servidor (60 s la primera sala y el cierre, 30 s de silencio), que así
// avisa primero con un `error`; estos cubren la red caída y el servidor colgado.
/** Desde que se pide el museo hasta la primera sala (`meta` no cuenta: llega antes de que la IA escriba). */
export const FIRST_ROOM_TIMEOUT_MS = 75_000
/** Entre eventos una vez que hay salas. */
export const IDLE_TIMEOUT_MS = 75_000
/** Peticiones que contestan de una sola vez: el resumen de archivos largos y la generación sin streaming. */
export const WHOLE_REQUEST_TIMEOUT_MS = 120_000
const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms)
    signal.addEventListener('abort', () => (clearTimeout(timer), resolve()), { once: true })
  })

/**
 * Vigila una petición de la sesión: `race` termina si vence el plazo (`ApiError` 504) o si la sesión se corta,
 * aunque lo que se espera no responda nunca. En ambos casos la petición (`signal`) se aborta.
 */
function watchRequest(session: AbortSignal) {
  const request = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  let fail!: (reason: unknown) => void
  const stopped = new Promise<never>((_, reject) => (fail = reject))
  stopped.catch(() => undefined)
  const end = (reason: unknown) => {
    clearTimeout(timer)
    fail(reason)
    request.abort()
  }
  const onAbort = () => end(new ApiError('Cancelado', 499))
  if (session.aborted) onAbort()
  else session.addEventListener('abort', onAbort, { once: true })
  return {
    signal: request.signal,
    /** Reinicia el plazo. */
    arm(ms: number) {
      clearTimeout(timer)
      if (!request.signal.aborted) timer = setTimeout(() => end(new ApiError('Aris tardó demasiado', 504)), ms)
    },
    race: <T>(work: Promise<T>): Promise<T> => Promise.race([work, stopped]),
    close() {
      clearTimeout(timer)
      session.removeEventListener('abort', onAbort)
      request.abort()
    },
  }
}

/** Publica una sala. Si no se puede ubicar se omite: `done` la trae de nuevo y las demás siguen. */
function addRoom(room: Room, edges?: GraphEdge[]) {
  try {
    useStore.getState().addBuiltRoom(room, edges)
  } catch (e) {
    console.warn(`No se pudo levantar una sala: ${(e as Error).name}`)
    return
  }
  // En paralelo a que la sala se levanta: el cuadro principal primero, luego los de las piezas.
  void prefetchRoomImages(room)
}

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/**
 * Qué se le pide a la IA:
 * - `text`: el texto del editor sin archivos adjuntos (una línea corta es un tema; el resto, apuntes).
 * - `files`: el flujo completo con archivos e imágenes adjuntos (`text` es lo que se usa para verificar las citas).
 */
export type LiveBuildRequest =
  | { kind: 'text'; text: string }
  | { kind: 'files'; prompt: string; sources: Source[]; images: InputImage[]; text: string; userImages: Record<string, string> }

/** Ni reintentar sin streaming sirve de nada: la IA no está configurada, hay demasiadas solicitudes, el pedido no vale o ya se esperó demasiado. */
const NO_FALLBACK = new Set([400, 429, 503, 504])

/**
 * "Generar con IA": entra al palacio de inmediato (solar vacío, cámara aérea) y lo va levantando sala a
 * sala según la IA las escribe. Un fallo antes de la primera sala vuelve a la landing con el error (tras
 * reintentar una vez sin streaming si el fallo no era de configuración o de límite); uno a mitad conserva las
 * salas que ya hay. Nunca se queda esperando: si la IA calla más de la cuenta, cuenta como fallo.
 */
export async function startLiveBuild(request: LiveBuildRequest, onStage?: (stage: FilesStage) => void): Promise<void> {
  const files = request.kind === 'files'
  const text = request.text.trim()
  const store = () => useStore.getState()
  store().beginBuildingPalace({
    title: files ? 'Tu museo' : looksLikeTopic(text) ? text : 'Tu museo',
    sourceText: text || null,
    userImages: files ? request.userImages : {},
    reducedMotion: prefersReducedMotion(),
  })
  // Abre la sesión nueva (y corta la de una generación anterior, cuyos eventos tardíos se descartan).
  const { signal } = newBuildSession()

  const built = () => store().palace?.rooms.length ?? 0
  let finished = false
  const watch = watchRequest(signal)
  // El resumen previo de archivos largos tiene su propio plazo; el de la primera sala empieza al pedir el museo.
  const stage = (s: FilesStage) => {
    watch.arm(s === 'digesting' ? WHOLE_REQUEST_TIMEOUT_MS : FIRST_ROOM_TIMEOUT_MS)
    onStage?.(s)
  }

  try {
    watch.arm(FIRST_ROOM_TIMEOUT_MS)
    const events = files
      ? generateMuseumFromFilesStream({ prompt: request.prompt, sources: request.sources, images: request.images }, stage, watch.signal)
      : generateMuseumStream(text, watch.signal)
    const iterator = events[Symbol.asyncIterator]()
    while (!finished) {
      const next = await watch.race(iterator.next())
      if (signal.aborted) return
      if (next.done) break
      const event = next.value
      if (event.type === 'meta') store().setBuildTitle(event.title)
      else if (event.type === 'room') addRoom(event.room, event.edges)
      else if (event.type === 'done') {
        store().finishBuildingPalace(event.museum)
        finished = true
      } else throw new ApiError(event.message, event.status ?? 502)
      if (built() > 0) watch.arm(IDLE_TIMEOUT_MS)
    }
    if (!finished) throw new ApiError('Se cortó la conexión con Aris', 502)
  } catch (e) {
    if (signal.aborted) return
    const status = (e as { status?: number }).status
    // Sin ninguna sala todavía: se pide el museo entero por el camino de siempre y se levanta igual, sala a sala.
    if (built() === 0 && !(status !== undefined && NO_FALLBACK.has(status))) {
      await replayWhole(request, onStage, signal)
      return
    }
    store().failBuildingPalace(describeAiError(status))
  } finally {
    watch.close()
  }
}

async function replayWhole(request: LiveBuildRequest, onStage: ((stage: FilesStage) => void) | undefined, signal: AbortSignal) {
  const watch = watchRequest(signal)
  const stage = (s: FilesStage) => {
    watch.arm(WHOLE_REQUEST_TIMEOUT_MS)
    onStage?.(s)
  }
  try {
    watch.arm(WHOLE_REQUEST_TIMEOUT_MS)
    const museum: Museum = await watch.race(
      request.kind === 'files'
        ? generateMuseumFromFiles({ prompt: request.prompt, sources: request.sources, images: request.images }, stage, watch.signal)
        : generateMuseum(request.text, watch.signal),
    )
    watch.close()
    if (signal.aborted) return
    const store = () => useStore.getState()
    store().setBuildTitle(museum.title)
    for (const [i, room] of museum.rooms.entries()) {
      if (i > 0) await sleep(REPLAY_GAP_MS, signal)
      if (signal.aborted) return
      addRoom(room, edgesAtArrival(museum, i))
    }
    store().finishBuildingPalace(museum)
  } catch (e) {
    if (signal.aborted) return
    useStore.getState().failBuildingPalace(describeAiError((e as { status?: number }).status))
  } finally {
    watch.close()
  }
}

/** Corta la generación en curso (al salir del palacio o al empezar otra). */
export { cancelBuildSession as cancelLiveBuild } from './session'
