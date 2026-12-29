import { describe, expect, it } from 'vitest'
import { aspectOf, DEFAULT_ASPECT, fitContain } from './paintingFit'

describe('painting fit', () => {
  it('rejects sizes that would break the frame', () => {
    expect(aspectOf({ width: 800, height: 400 })).toBe(2)
    for (const bad of [null, undefined, { width: 0, height: 10 }, { width: 10, height: 0 }, { width: 0, height: 0 }]) expect(aspectOf(bad)).toBeNull()
  })

  it('an image of any shape fits inside the frame hung for the placeholder', () => {
    const frame = fitContain(2, 1.6, DEFAULT_ASPECT)
    for (const aspect of [0.4, 0.75, 4 / 3, 2, 3.5]) {
      const { w, h } = fitContain(frame.w, frame.h, aspect)
      expect(w).toBeLessThanOrEqual(frame.w + 1e-9)
      expect(h).toBeLessThanOrEqual(frame.h + 1e-9)
      expect(w / h).toBeCloseTo(aspect)
      expect(Math.min(frame.w - w, frame.h - h)).toBeCloseTo(0) // toca al menos un par de bordes
    }
  })
})
