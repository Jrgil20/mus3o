import { describe, expect, it } from 'vitest'
import { easeEntrance, entranceScale, IMAGE_FADE, stepFade } from './fade'

describe('stepFade', () => {
  it('reaches exactly 1 in the given duration at 60 fps, and stays there', () => {
    let p = 0
    let frames = 0
    while (p < 1 && frames < 1000) {
      p = stepFade(p, 1 / 60, IMAGE_FADE)
      frames++
    }
    expect(p).toBe(1)
    expect(frames).toBeGreaterThanOrEqual(21)
    expect(frames).toBeLessThanOrEqual(22)
    expect(stepFade(1, 1 / 60, IMAGE_FADE)).toBe(1)
  })

  it('does not skip the transition after a long frame', () => {
    expect(stepFade(0, 2, 0.3)).toBeLessThan(0.2)
  })

  it('never goes backwards, and a zero duration completes at once', () => {
    expect(stepFade(0.4, -1, 0.3)).toBe(0.4)
    expect(stepFade(0, 0, 0)).toBe(1)
  })
})

describe('entrance curve', () => {
  it('is monotonic, clamped and decelerates', () => {
    const v = Array.from({ length: 21 }, (_, i) => easeEntrance(i / 20))
    for (let i = 1; i < v.length; i++) expect(v[i]).toBeGreaterThan(v[i - 1])
    expect(easeEntrance(-1)).toBe(0)
    expect(easeEntrance(2)).toBe(1)
    expect(easeEntrance(0.5)).toBeGreaterThan(0.5)
  })

  it('scales from the start value to 1', () => {
    expect(entranceScale(0.3, 0)).toBeCloseTo(0.3)
    expect(entranceScale(0.3, 1)).toBe(1)
  })
})
