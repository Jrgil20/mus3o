import { useEffect } from 'react'
import { DEFAULT_THEME } from '../theme'
import { canCancelBuild, introKeyAction, skipIntro, useIntro } from './store'
import { useStore } from '../store'
import { KeyHint } from '../ui/KeyHint'

const FADE_MS = 450

/**
 * Botón "Saltar" (y Espacio / Enter / Esc) durante la intro. Con movimiento reducido no hay vuelo: un
 * fundido corto (y, si la IA aún escribe, uno por cada sala que llega). Mientras no haya ni una sala no hay a
 * dónde saltar: el botón (y Esc) cancela la generación y vuelve a la landing.
 */
export function IntroOverlay() {
  const phase = useIntro((s) => s.phase)
  const reduced = useIntro((s) => s.reduced)
  const building = useIntro((s) => s.building)
  const arrived = useIntro((s) => s.arrived)
  const playing = phase === 'playing'
  const canCancel = canCancelBuild({ building, arrived })
  const cancel = useStore((s) => s.exitToLanding)

  useEffect(() => {
    if (!playing) return
    if (reduced && !building) {
      // En construcción en vivo el fundido por sala sigue hasta que la IA termina.
      const timer = setTimeout(skipIntro, FADE_MS + 50)
      return () => clearTimeout(timer)
    }
    // Con movimiento reducido y salas ya en pie el HUD está activo: sus teclas no se tocan.
    if (reduced && !canCancel) return
    const onKey = (e: KeyboardEvent) => {
      const action = introKeyAction(e.code, { building, arrived })
      if (!action) return
      e.preventDefault()
      if (action === 'cancel') cancel()
      else skipIntro()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [playing, reduced, building, arrived, canCancel, cancel])

  if (!playing) return null
  const cancelButton = canCancel && (
    <button type="button" className="btn btn-ghost intro-skip" onClick={cancel} aria-label="Cancelar y volver al inicio">
      Cancelar <KeyHint k="Esc" />
    </button>
  )
  if (reduced) {
    return (
      <>
        <div
          // Una sala nueva remonta el velo: cada llegada se anuncia con su propio fundido.
          key={arrived}
          aria-hidden
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            background: DEFAULT_THEME.scene.background,
            pointerEvents: 'none',
            animation: `intro-fade ${FADE_MS}ms ease-out forwards`,
          }}
        />
        {cancelButton}
      </>
    )
  }
  if (cancelButton) return cancelButton
  return (
    <button type="button" className="btn btn-ghost intro-skip" onClick={skipIntro} aria-label="Saltar la introducción">
      Saltar <KeyHint k="Espacio" />
    </button>
  )
}
