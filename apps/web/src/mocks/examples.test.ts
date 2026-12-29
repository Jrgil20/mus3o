import { describe, expect, it } from 'vitest'
import { MuseumSchema } from '@mus3o/shared'
import { fitParts } from '../scene/fitModel'
import { shoreZ } from '../diorama/terrain'
import { demoMuseum } from './index'
import { historiaMuseum } from './historia'
import { medicinaMuseum } from './medicina'
import { compuestoMuseum } from './compuesto'
import { CARABOBO, CARABOBO_PIECES } from './caraboboDiorama'

describe('Ejemplos estáticos', () => {
  it.each([
    [demoMuseum, 4, 16, 1],
    [historiaMuseum, 4, 12, 4],
    [medicinaMuseum, 3, 14, 3],
    [compuestoMuseum, 8, 38, 0],
  ] as const)('valida $0.title y sus enlaces locales', (museum, rooms, count, scenes) => {
    expect(MuseumSchema.parse(museum)).toEqual(museum)
    expect(museum.rooms).toHaveLength(rooms)
    expect(museum.rooms.filter(r => r.diorama)).toHaveLength(scenes)
    const pieces = museum.rooms.flatMap(r => r.pieces)
    expect(pieces).toHaveLength(count)
    expect(new Set(pieces.map(p => p.id)).size).toBe(count)
    for (const room of museum.rooms) {
      if (room.imageSearch) expect(room.diorama).toBeDefined()
      for (const prop of room.diorama?.props ?? []) {
        if (prop.pieceId) expect(room.pieces.some(p => p.id === prop.pieceId)).toBe(true)
        if (prop.kind === 'custom') expect(prop.parts?.length).toBeGreaterThanOrEqual(3)
      }
      for (const p of room.pieces) {
        expect(p.text.trim()).toBeTruthy()
        expect(p.fact.trim()).toBeTruthy()
        if (museum === compuestoMuseum) {
          expect(room.imageSearch ?? p.imageSearch ?? p.model).toBeUndefined()
          expect(p.text).not.toContain('Una idea clave de esta sala')
          continue
        }
        expect(p.mnemonicCue?.trim()).toBeTruthy()
        expect(p.imageSearch?.wikiTitle).toBeTruthy()
        expect(p.model?.type).toBe('procedural')
        if (p.model?.type === 'procedural') {
          expect(p.model.parts.length).toBeGreaterThanOrEqual(3)
          const fit = fitParts(p.model.parts)
          expect(fit.scale).toBeGreaterThan(0)
          expect([fit.scale, ...fit.offset].every(Number.isFinite)).toBe(true)
        }
      }
    }
  })

  it('conserva Carabobo y sitúa la escuadra de Maracaibo en el agua', () => {
    const room = historiaMuseum.rooms.find(r => r.id === 'carabobo')!
    expect(room.diorama).toEqual(CARABOBO)
    expect(room.pieces.map(p => p.id)).toEqual(expect.arrayContaining(Object.values(CARABOBO_PIECES)))
    const ships = historiaMuseum.rooms.find(r => r.id === 'maracaibo')!.diorama!.props.filter(p => p.kind === 'ship')
    expect(ships).toHaveLength(4)
    for (const { pos: [x, z] } of ships) expect(z).toBeLessThan(shoreZ(x) - 0.4)
  })

  it('sigue el clasificador desde los datos hasta la red neuronal', () => {
    expect(demoMuseum.rooms.map(r => r.id)).toEqual(['datos', 'ajuste', 'evaluacion', 'red'])
    expect(demoMuseum.rooms.flatMap(r => r.pieces.map(p => p.id))).toEqual(
      expect.arrayContaining(['particion', 'gradiente', 'matriz', 'retropropagacion']),
    )
  })
})
