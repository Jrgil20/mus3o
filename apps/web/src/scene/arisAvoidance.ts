import type { Box } from '../palace/layout'
import { ARIS_OFFSET } from './arisAnchor'

export const ARIS_RADIUS = 0.25

export type ArisPlacement = {
  x: number
  y: number
  z: number
  sideSign: number
}

/** Escalas con las que Aris se repliega hacia el jugador cuando no cabe. */
export const ARIS_SCALES = [1.0, 0.65, 0.35] as const

export function arisCollides(x: number, z: number, colliders: readonly Box[], radius = ARIS_RADIUS): boolean {
  for (let i = 0; i < colliders.length; i++) {
    const b = colliders[i]
    if (Math.abs(x - b.x) < b.w / 2 + radius && Math.abs(z - b.z) < b.d / 2 + radius) {
      return true
    }
  }
  return false
}

function place(out: ArisPlacement, x: number, y: number, z: number, sideSign: number): ArisPlacement {
  out.x = x
  out.y = y
  out.z = z
  out.sideSign = sideSign
  return out
}

/**
 * Calcula la posición meta de Aris evitando obstáculos (muros, pedestales, piezas):
 * 1. Prueba el hombro preferido a distancia completa.
 * 2. Si colisiona, prueba el hombro opuesto a distancia completa.
 * 3. Si ambos colisionan, repliega la distancia hacia el jugador progresivamente.
 * 4. Si el entorno es muy estrecho, se ubica cerca del jugador sin atravesar obstáculos.
 * Escribe en `out` para no crear objetos en cada fotograma.
 */
export function computeArisPosition(
  cameraPos: { x: number; y: number; z: number },
  forward: { x: number; z: number },
  right: { x: number; z: number },
  preferredSide: number,
  colliders: readonly Box[] = [],
  offset = ARIS_OFFSET,
  out: ArisPlacement = { x: 0, y: 0, z: 0, sideSign: 1 },
): ArisPlacement {
  if (colliders.length === 0) {
    const s = preferredSide >= 0 ? 1 : -1
    return place(
      out,
      cameraPos.x + forward.x * offset.forward + right.x * (s * offset.side),
      cameraPos.y - offset.down,
      cameraPos.z + forward.z * offset.forward + right.z * (s * offset.side),
      s,
    )
  }

  const pref = preferredSide >= 0 ? 1 : -1
  const opp = -pref

  for (let i = 0; i < ARIS_SCALES.length; i++) {
    const s = ARIS_SCALES[i]
    const fDist = offset.forward * s
    const sDist = offset.side * s

    // 1. Probar lado preferido
    const x1 = cameraPos.x + forward.x * fDist + right.x * (pref * sDist)
    const z1 = cameraPos.z + forward.z * fDist + right.z * (pref * sDist)
    if (!arisCollides(x1, z1, colliders)) {
      return place(out, x1, cameraPos.y - offset.down * s, z1, pref)
    }

    // 2. Probar lado alternativo
    const x2 = cameraPos.x + forward.x * fDist + right.x * (opp * sDist)
    const z2 = cameraPos.z + forward.z * fDist + right.z * (opp * sDist)
    if (!arisCollides(x2, z2, colliders)) {
      return place(out, x2, cameraPos.y - offset.down * s, z2, opp)
    }
  }

  // 3. Si ambos lados a corta distancia colisionan, probar justo al frente cerca
  const closeF = 0.3
  const xClose = cameraPos.x + forward.x * closeF
  const zClose = cameraPos.z + forward.z * closeF
  if (!arisCollides(xClose, zClose, colliders)) {
    return place(out, xClose, cameraPos.y - offset.down * 0.5, zClose, pref)
  }

  // Fallback seguro: pegado al jugador (que ya está en espacio seguro)
  return place(out, cameraPos.x, cameraPos.y - offset.down * 0.5, cameraPos.z, pref)
}
