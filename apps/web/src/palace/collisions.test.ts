import { describe, expect, it } from 'vitest'
import type { Camera, Vector3 } from 'three'
import { lobbyColliders, RUN, stepWalk } from '../scene/walk'
import { activeColliders, validateTeleport } from '../vr/teleport'
import { EXAMPLE_TEXT } from './example'
import { buildLayout, DOOR_W, isBlocked, moveWithCollisions, PLAYER_R, roomAt, type Box } from './layout'
import { parsePalace } from './parse'
import { decorBox } from './roomIdentity'

const parsed = parsePalace(EXAMPLE_TEXT)
if (!parsed.ok) throw new Error('example palace must parse')
const layout = buildLayout(parsed.palace)

const wall: Box = { x: 0, z: 0, w: 20, d: 0.4, h: 3 } // cara sur en z = 0.2
const FACE = 0.2 + PLAYER_R
const RUN_STEP = RUN * 0.05

const walk = (colliders: readonly Box[], x: number, z: number, dx: number, dz: number, n: number) => {
  for (let i = 0; i < n; i++) {
    ;({ x, z } = moveWithCollisions(colliders, x, z, dx, dz))
    expect(isBlocked(colliders, x, z)).toBe(false)
  }
  return { x, z }
}

describe('deslizamiento', () => {
  it.each([30, 45, 60])('a %i° contra un muro conserva todo el avance tangente', (deg) => {
    const a = (deg * Math.PI) / 180
    const end = walk([wall], -5, FACE, Math.cos(a) * 0.1, -Math.sin(a) * 0.1, 50)
    expect(end.x).toBeCloseTo(-5 + Math.cos(a) * 5, 5)
    expect(end.z).toBeCloseTo(FACE, 5)
  })

  it('no se engancha en la junta de dos muros seguidos', () => {
    const walls = [{ ...wall, x: -5, w: 10 }, { ...wall, x: 5, w: 10 }]
    expect(walk(walls, -3, FACE, 0.1, -0.1, 60).x).toBeCloseTo(3, 5)
  })

  it('en un rincón se queda quieto, sin temblar', () => {
    const corner = [wall, { x: 5, z: 0, w: 0.4, d: 20, h: 3 }]
    const end = walk(corner, 3, 2, 0.1, -0.1, 60)
    expect(end.x).toBeCloseTo(4.8 - PLAYER_R, 5)
    expect(end.z).toBeCloseTo(FACE, 5)
    const next = moveWithCollisions(corner, end.x, end.z, 0.1, -0.1)
    expect(Math.hypot(next.x - end.x, next.z - end.z)).toBeLessThan(1e-5)
  })
})

describe('esquinas redondeadas', () => {
  const box: Box = { x: 0, z: 0, w: 1, d: 1, h: 1 }

  it('la diagonal de la caja no tiene esquina invisible', () => {
    // Dentro del cuadrado expandido de antes, pero a más de un radio de la esquina real.
    const p = 0.5 + PLAYER_R * 0.8
    expect(isBlocked([box], p, p)).toBe(false)
    expect(isBlocked([box], 0.5 + PLAYER_R * 0.6, 0.5 + PLAYER_R * 0.6)).toBe(true)
  })

  it('al rozar una esquina la rodea en vez de frenarse', () => {
    const end = walk([box], 0.6, 3, 0, -0.1, 70)
    expect(end.z).toBeLessThan(-2)
    expect(end.x).toBeCloseTo(0.5 + PLAYER_R, 3)
  })
})

describe('velocidad', () => {
  it('no atraviesa un muro de 0,4 m ni con un frame de 2 s', () => {
    for (const step of [RUN_STEP, 1, 5, RUN * 2]) expect(walk([wall], 0, 3, 0, -step, 10).z).toBeCloseTo(FACE, 5)
  })

  it('la diagonal no es más rápida que un eje, ni libre ni contra un muro', () => {
    const step = (keys: Record<string, boolean>, colliders: Box[]) => {
      const cam = { position: { x: 0, z: FACE } }
      stepWalk(cam as unknown as Camera, { x: 0, y: 0, z: -1 } as unknown as Vector3, { ...keys, ShiftLeft: true }, 0.05, colliders)
      return Math.hypot(cam.position.x, cam.position.z - FACE)
    }
    const axial = step({ KeyD: true }, [])
    expect(axial).toBeCloseTo(RUN_STEP, 6)
    expect(step({ KeyW: true, KeyD: true }, [])).toBeCloseTo(axial, 6)
    expect(step({ KeyW: true, KeyD: true }, [wall])).toBeCloseTo(axial * Math.SQRT1_2, 5)
  })
})

describe('despenetración', () => {
  it('sale por el lado más corto y no cruza las demás cajas', () => {
    const box: Box = { x: 0, z: 1.4, w: 2, d: 1.6, h: 1 } // pegada al muro: deja un hueco menor que el jugador
    const out = moveWithCollisions([wall, box], 0.8, 1.2, 0, 0)
    expect(isBlocked([wall, box], out.x, out.z)).toBe(false)
    expect(out.x).toBeCloseTo(1 + PLAYER_R, 5)
    expect(out.z).toBeCloseTo(1.2, 5)
  })

  it('con dos cajas pegadas que se empujan entre sí encuentra el hueco libre más cercano', () => {
    const pair = [{ x: -1, z: 0, w: 2, d: 4, h: 1 }, { x: 1, z: 0, w: 2, d: 4, h: 1 }]
    const out = moveWithCollisions(pair, 0, 0, 0, 0)
    expect(isBlocked(pair, out.x, out.z)).toBe(false)
    expect(Math.hypot(out.x, out.z)).toBeLessThan(2.8)
  })

  it('es determinista y estable: una vez fuera no se mueve', () => {
    const p = layout.rooms[0].pedestals[0]
    const a = moveWithCollisions(layout.colliders, p.x, p.z, 0, 0)
    expect(moveWithCollisions(layout.colliders, p.x, p.z, 0, 0)).toEqual(a)
    expect(moveWithCollisions(layout.colliders, a.x, a.z, 0, 0)).toEqual(a)
  })
})

describe('colliders del palacio', () => {
  it('cada pedestal es un círculo del radio visible, impenetrable desde cualquier lado', () => {
    for (const p of layout.rooms.flatMap((r) => r.pedestals)) {
      const own = layout.colliders.filter((c) => c.x === p.x && c.z === p.z)
      expect(own).toHaveLength(1)
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8
        const end = walk(own, p.x + Math.cos(a) * 2, p.z + Math.sin(a) * 2, -Math.cos(a) * RUN_STEP, -Math.sin(a) * RUN_STEP, 8)
        expect(Math.hypot(end.x - p.x, end.z - p.z)).toBeCloseTo(0.5 + PLAYER_R, 4)
      }
    }
  })

  it('una columna no se penetra y un nicho en diagonal choca con su frente, no con una caja', () => {
    const column = [decorBox('columns', { x: 0, z: 0, rot: 0 }, 5)]
    expect(walk(column, 0, 3, 0, -RUN_STEP, 10).z).toBeCloseTo(0.45 + PLAYER_R, 5)
    for (const kind of ['arches', 'niches'] as const) {
      const it = { x: 0, z: 0, rot: Math.PI / 4 } // +Z local hacia (+x, +z)
      const slab = decorBox(kind, it, 5)
      const front = walk([slab], 3, 3, -0.3, -0.3, 12)
      expect(Math.hypot(front.x, front.z)).toBeCloseTo(slab.slab!.d / 2 + PLAYER_R, 4)
      // El costado largo va por la otra diagonal.
      const side = slab.slab!.w / 2 - 0.05
      expect(isBlocked([slab], side * Math.SQRT1_2, -side * Math.SQRT1_2)).toBe(true)
    }
  })

  it('una puerta abierta se cruza corriendo aunque se entre descentrado; cerrada, bloquea', () => {
    const open = activeColliders(layout, () => true)
    const closed = activeColliders(layout, () => false)
    expect(layout.doors.length).toBeGreaterThan(0)
    for (const d of layout.doors) {
      const alongX = d.w < d.d // el paso va por X
      for (const dir of [1, -1])
        for (const off of [0, 0.9, -0.9, DOOR_W / 2, -DOOR_W / 2]) {
          const run = (colliders: Box[]) => {
            const x = d.x - (alongX ? dir * 1.2 : -off)
            const z = d.z - (alongX ? -off : dir * 1.2)
            const end = walk(colliders, x, z, alongX ? dir * RUN_STEP : 0, alongX ? 0 : dir * RUN_STEP, 6)
            return dir * (alongX ? end.x - d.x : end.z - d.z)
          }
          // Rozar la jamba (off = medio hueco) solo se exige cuando el punto de partida está libre.
          if (Math.abs(off) < DOOR_W / 2) {
            expect(run(open)).toBeGreaterThan(1)
            expect(run(closed)).toBeCloseTo(-0.3 - PLAYER_R, 4)
          } else expect(run(closed)).toBeLessThan(0)
        }
    }
  })

  it('corriendo en cualquier dirección nadie sale del lobby ni de una sala cerrada', () => {
    const room = layout.rooms[0]
    for (const colliders of [lobbyColliders(layout, room), activeColliders(layout, () => false)])
      for (let k = 0; k < 24; k++) {
        const a = (k * Math.PI) / 12 + 0.05
        const end = walk(colliders, layout.spawn.x, layout.spawn.z, Math.cos(a) * RUN_STEP, Math.sin(a) * RUN_STEP, 80)
        expect(roomAt(layout, end.x, end.z)?.id).toBe(room.id)
      }
  })

  it('en VR se puede saltar aunque la cabeza asome sobre un pedestal', () => {
    const room = layout.rooms[0]
    const p = room.pedestals[0]
    const l = Math.hypot(room.x - p.x, room.z - p.z)
    const u = { x: (room.x - p.x) / l, z: (room.z - p.z) / l }
    const to = { x: p.x + u.x * 1.5, z: p.z + u.z * 1.5 }
    expect(validateTeleport(layout, layout.colliders, { x: p.x + u.x * 0.4, z: p.z + u.z * 0.4 }, to)).toMatchObject({ ok: true })
  })
})
