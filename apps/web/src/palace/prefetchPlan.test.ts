import { describe, expect, it } from 'vitest'
import { isPreloadableModel, planPrefetch } from './prefetchPlan'
import { computeRoomAdjacency, getRoomDistances } from './roomStreaming'

const rooms = [
  { id: 'a', items: ['a1'] },
  { id: 'b', items: ['b1', 'b2', 'shared'] },
  { id: 'c', items: ['c1', 'shared'] },
  { id: 'd', items: ['d1'] },
]
const from = (id: string) => getRoomDistances(id, computeRoomAdjacency(rooms))
const plan = (at: string, distance: number, done: string[] = [], budget = 10) =>
  planPrefetch(rooms, from(at), distance, (r) => r.items, new Set(done), budget)

describe('planPrefetch', () => {
  it('takes only the rooms at that distance, never the current or the far ones', () => {
    expect(plan('a', 1)).toEqual(['b1', 'b2', 'shared'])
    expect(plan('a', 2)).toEqual(['c1', 'shared'])
  })

  it('does not repeat an item shared by two neighbours', () => {
    expect(planPrefetch(rooms, new Map([['b', 1], ['c', 1]]), 1, (r) => r.items, new Set(), 10)).toEqual(['b1', 'b2', 'shared', 'c1'])
  })

  it('respects the budget, and items already done do not use it up', () => {
    expect(plan('a', 1, [], 2)).toEqual(['b1', 'b2'])
    expect(plan('a', 1, ['b1', 'b2'], 2)).toEqual(['shared'])
    expect(plan('a', 1, [], 0)).toEqual([])
  })
})

describe('isPreloadableModel', () => {
  it('accepts only relative models from our server', () => {
    expect(isPreloadableModel('/api/assets/poly-123.glb')).toBe(true)
    for (const bad of [undefined, '', '//evil.example/a.glb', 'https://evil.example/a.glb', '/api/assets/../x.glb', '/api/assets/a.png'])
      expect(isPreloadableModel(bad)).toBe(false)
  })
})
