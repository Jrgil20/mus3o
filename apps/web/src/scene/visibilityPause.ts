/** En un visor la página puede figurar oculta aunque la sesión XR se esté viendo: ahí nunca se pausa. */
export const frameloopFor = (visibility: DocumentVisibilityState, xrPresenting: boolean): 'always' | 'never' =>
  visibility === 'hidden' && !xrPresenting ? 'never' : 'always'

type LoopState = {
  frameloop: string
  clock: { elapsedTime: number }
  setFrameloop: (mode: 'always' | 'never') => void
}

/**
 * Cambia el bucle solo si hace falta. `setFrameloop` de R3F pone el reloj a 0: se conserva el tiempo
 * transcurrido para que las animaciones que dependen de él sigan donde estaban.
 */
export function applyFrameloop(state: LoopState, next: 'always' | 'never'): boolean {
  if (state.frameloop === next) return false
  const elapsed = state.clock.elapsedTime
  state.setFrameloop(next)
  state.clock.elapsedTime = elapsed
  return true
}
