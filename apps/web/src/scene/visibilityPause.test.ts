import { describe, expect, it } from 'vitest'
import { applyFrameloop, frameloopFor } from './visibilityPause'

describe('frameloopFor', () => {
  it('pauses only a hidden tab without an XR session', () => {
    expect(frameloopFor('hidden', false)).toBe('never')
    expect(frameloopFor('visible', false)).toBe('always')
    expect(frameloopFor('hidden', true)).toBe('always')
  })
})

describe('applyFrameloop', () => {
  // Igual que R3F: cambiar el bucle reinicia el reloj.
  const fake = () => {
    const calls: string[] = []
    const state = {
      frameloop: 'always',
      clock: { elapsedTime: 42 },
      setFrameloop(mode: 'always' | 'never') {
        calls.push(mode)
        state.frameloop = mode
        state.clock.elapsedTime = 0
      },
    }
    return { state, calls }
  }

  it('keeps the elapsed time across hide and show', () => {
    const { state, calls } = fake()
    expect(applyFrameloop(state, 'never')).toBe(true)
    expect(applyFrameloop(state, 'always')).toBe(true)
    expect(calls).toEqual(['never', 'always'])
    expect(state.clock.elapsedTime).toBe(42)
  })

  it('does nothing when the mode is already right', () => {
    const { state, calls } = fake()
    expect(applyFrameloop(state, 'always')).toBe(false)
    expect(calls).toEqual([])
  })
})
