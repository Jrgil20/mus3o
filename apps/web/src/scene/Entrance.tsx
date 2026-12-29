import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import type { Group } from 'three'
import { currentReveal } from '../intro/Reveal'
import { introState } from '../intro/store'
import { entranceScale, prefersReducedMotion, ROOM_FADE, stepFade } from './fade'

const FLAT = 0.001 // escala inicial: 0 exacto daría matrices no invertibles

/**
 * Contenido de una sala que pasa a detalle completo: sube desde el suelo en 0,3 s en vez de aparecer de golpe.
 * Escala un solo grupo (nada de opacidad: obligaría a recompilar cada material y anularía StaticMerge) y al llegar
 * a 1 no hace nada más. Si la intro está levantando la sala (`revealId`) manda `Reveal`, y aquí se empieza ya en 1.
 */
export function Entrance({ revealId, children }: { revealId: string; children: ReactNode }) {
  const group = useRef<Group>(null)
  const progress = useRef(0)
  useLayoutEffect(() => {
    if (introState.active || currentReveal(revealId) < 1 || prefersReducedMotion()) progress.current = 1
    group.current?.scale.setY(entranceScale(FLAT, progress.current))
    // Solo al montar: la entrada no se repite.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useFrame((_, dt) => {
    if (progress.current >= 1) return
    progress.current = stepFade(progress.current, dt, ROOM_FADE)
    group.current?.scale.setY(entranceScale(FLAT, progress.current))
  })
  return <group ref={group}>{children}</group>
}
