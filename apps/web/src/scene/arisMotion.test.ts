import { describe, expect, it } from 'vitest'
import type { Box } from '../palace/layout'
import { ARIS_OFFSET } from './arisAnchor'
import { arisCollides, computeArisPosition } from './arisAvoidance'
import {
  APPEAR_S,
  ARIS_MAX_ACCEL,
  ARIS_MAX_SPEED,
  PLAYER_VEL_RATE,
  SHOULDER_ARC_S,
  SHOULDER_BLOCKED_S,
  SHOULDER_PERIOD,
  VANISH_S,
  arcIsClear,
  arcPosition,
  arisGesture,
  bankAngles,
  createShoulder,
  dampFactor,
  glance,
  postponeShoulder,
  shoulderParam,
  smootherstep,
  startShoulderArc,
  stepFollow,
  stepPresence,
  stepShoulder,
  stepWeights,
  turnSpeed,
} from './arisMotion'

const v = (x = 0, y = 0, z = 0) => ({ x, y, z })
const still = v()
const cam = v(0, 1.7, 0)
const forward = { x: 0, z: -1 }
const right = { x: 1, z: 0 }

describe('stepFollow', () => {
  it('converge sin pasarse ni oscilar, también con límites activos', () => {
    for (const dist of [0.5, 2, 10]) {
      const pos = v()
      const vel = v()
      let previous = 0
      for (let i = 0; i < 240; i++) {
        stepFollow(pos, vel, v(dist), still, 1 / 60)
        expect(pos.x).toBeGreaterThanOrEqual(previous - 1e-9)
        expect(pos.x).toBeLessThanOrEqual(dist + 1e-6)
        previous = pos.x
      }
      expect(pos.x).toBeCloseTo(dist, 3)
      expect(Math.abs(vel.x)).toBeLessThan(0.01)
    }
  })

  it('da casi el mismo recorrido a 30, 60 y 144 fps', () => {
    const run = (fps: number) => {
      const pos = v()
      const vel = v()
      for (let i = 0; i < fps / 2; i++) stepFollow(pos, vel, v(3, 1, -2), still, 1 / fps)
      return pos
    }
    const ref = run(60)
    for (const fps of [30, 144]) {
      const p = run(fps)
      expect(Math.hypot(p.x - ref.x, p.y - ref.y, p.z - ref.z)).toBeLessThan(0.03)
    }
    expect(run(60)).toEqual(ref)
  })

  it('respeta los límites de velocidad y aceleración', () => {
    const pos = v()
    const vel = v()
    let previous = v()
    for (let i = 0; i < 120; i++) {
      stepFollow(pos, vel, v(50, 0, 50), still, 1 / 60)
      expect(Math.hypot(vel.x, vel.y, vel.z)).toBeLessThanOrEqual(ARIS_MAX_SPEED + 1e-6)
      const dv = Math.hypot(vel.x - previous.x, vel.y - previous.y, vel.z - previous.z)
      expect(dv).toBeLessThanOrEqual(ARIS_MAX_ACCEL / 60 + 1e-6)
      previous = { ...vel }
    }
  })

  it('sigue a quien camina con poco retraso y se asienta al parar', () => {
    const pos = v()
    const vel = v()
    const target = v()
    const player = v() // filtrada igual que en ArisCompanion
    const step = (speed: number) => {
      target.x += speed / 60
      player.x += (speed - player.x) * dampFactor(PLAYER_VEL_RATE, 1 / 60)
      stepFollow(pos, vel, target, player, 1 / 60)
    }
    for (let i = 0; i < 180; i++) step(6)
    expect(target.x - pos.x).toBeGreaterThan(0)
    expect(target.x - pos.x).toBeLessThan(0.8)
    let overshoot = 0
    for (let i = 0; i < 120; i++) {
      step(0)
      overshoot = Math.max(overshoot, pos.x - target.x)
    }
    expect(overshoot).toBeLessThan(0.02)
    expect(pos.x).toBeCloseTo(target.x, 3)
  })

  it('no atraviesa un muro y se desliza junto a él', () => {
    const wall: Box = { x: 2, z: 0, w: 0.3, d: 10, h: 3 }
    const pos = v()
    const vel = v()
    for (let i = 0; i < 120; i++) {
      stepFollow(pos, vel, v(4, 0, 2), still, 0.1, [wall])
      expect(arisCollides(pos.x, pos.z, [wall])).toBe(false)
      expect(pos.x).toBeLessThan(2)
    }
    expect(pos.z).toBeCloseTo(2, 2)
  })

  it('no produce NaN con dt nulo, enorme o inválido', () => {
    for (const dt of [0, -1, 1000, Number.NaN]) {
      const pos = v(1, 1, 1)
      const vel = v()
      stepFollow(pos, vel, v(), still, dt)
      expect(Object.values(pos).concat(Object.values(vel)).every(Number.isFinite)).toBe(true)
    }
  })
})

describe('bankAngles y turnSpeed', () => {
  it('se inclina hacia donde avanza, con tope', () => {
    const out = { pitch: 0, roll: 0 }
    expect(bankAngles(2, 0, out).roll).toBeLessThan(0) // roll negativo = cabeza hacia +X
    expect(bankAngles(-2, 0, out).roll).toBeGreaterThan(0)
    expect(bankAngles(0, 2, out).pitch).toBeGreaterThan(0)
    expect(bankAngles(0, -2, out).pitch).toBeLessThan(0)
    bankAngles(1000, 1000, out)
    expect(Math.abs(out.roll)).toBeLessThan(0.4)
    expect(Math.abs(out.pitch)).toBeLessThan(0.3)
  })

  it('gira media vuelta sin arrancar de golpe ni pasarse', () => {
    let angle = Math.PI
    let speed = 0
    for (let i = 0; i < 180; i++) {
      const next = turnSpeed(angle, speed, 6, 1 / 60)
      expect(next).toBeLessThanOrEqual(5)
      expect(next - speed).toBeLessThanOrEqual(22 / 60 + 1e-9)
      speed = next
      angle -= speed / 60
      expect(angle).toBeGreaterThanOrEqual(0)
    }
    expect(angle).toBeLessThan(0.01)
  })
})

describe('arco de hombro', () => {
  it('empieza y termina en los anclajes de computeArisPosition', () => {
    for (const side of [1, -1]) {
      const out = v()
      const anchor = computeArisPosition(cam, forward, right, side)
      expect(arcPosition(cam, forward, right, side, [], out)).toBe(true)
      expect(out.x).toBeCloseTo(anchor.x)
      expect(out.y).toBeCloseTo(anchor.y)
      expect(out.z).toBeCloseTo(anchor.z)
    }
  })

  it('recorre el arco de un lado al otro sin saltos y a distancia constante', () => {
    const s = createShoulder()
    startShoulderArc(s)
    expect(shoulderParam(s)).toBe(1)
    let previous = 1
    const out = v()
    for (let i = 0; i < Math.ceil(SHOULDER_ARC_S * 60) + 1; i++) {
      stepShoulder(s, 1 / 60, false, true)
      const p = shoulderParam(s)
      expect(p).toBeLessThanOrEqual(previous + 1e-9)
      expect(previous - p).toBeLessThan(0.05)
      arcPosition(cam, forward, right, p, [], out)
      expect(Math.hypot(out.x, out.z)).toBeCloseTo(Math.hypot(ARIS_OFFSET.side, ARIS_OFFSET.forward))
      previous = p
    }
    expect(shoulderParam(s)).toBe(-1)
  })

  it('se repliega ante un obstáculo y no pasa si no cabe', () => {
    const pillar: Box = { x: 0, z: -1.9, w: 0.5, d: 0.5, h: 3 }
    const out = v()
    expect(arcPosition(cam, forward, right, 0, [pillar], out)).toBe(true)
    expect(arisCollides(out.x, out.z, [pillar])).toBe(false)
    expect(Math.abs(out.z)).toBeLessThan(1.4)
    expect(arcIsClear(cam, forward, right, [pillar])).toBe(true)
    expect(arcIsClear(cam, forward, right, [pillar], 1)).toBe(false)
    expect(arcIsClear(cam, forward, right, [{ x: 0, z: -1, w: 0.4, d: 2, h: 3 }])).toBe(false)
  })

  /** Simula el bucle del componente y cuenta los cambios de hombro. */
  const countSwitches = (seconds: number, colliders: Box[], alternate: boolean) => {
    const s = createShoulder()
    let switches = 0
    for (let i = 0; i < seconds * 60; i++) {
      const blocked = computeArisPosition(cam, forward, right, s.side, colliders).sideSign !== s.side
      if (!stepShoulder(s, 1 / 60, blocked, alternate)) continue
      if (arcIsClear(cam, forward, right, colliders)) {
        startShoulderArc(s)
        switches++
      } else postponeShoulder(s)
    }
    return { switches, side: s.side }
  }

  it('no oscila: un cambio si su lado está bloqueado, ninguno si ambos están libres o bloqueados', () => {
    const wallRight: Box = { x: 1.2, z: -1.6, w: 0.6, d: 0.6, h: 3 }
    const wallLeft: Box = { ...wallRight, x: -1.2 }
    expect(countSwitches(30, [wallRight], false)).toEqual({ switches: 1, side: -1 })
    expect(countSwitches(30, [], false).switches).toBe(0)
    expect(countSwitches(30, [wallRight, wallLeft], false).switches).toBe(0)
  })

  it('alterna cada periodo si se permite e ignora bloqueos breves', () => {
    expect(countSwitches(SHOULDER_PERIOD * 2.5, [], true).switches).toBe(2)
    const s = createShoulder()
    for (let i = 0; i < 100; i++) {
      expect(stepShoulder(s, SHOULDER_BLOCKED_S * 0.6, i % 2 === 0, false)).toBe(false)
    }
  })
})

describe('gestos y presencia', () => {
  const gestureOf = (activity: 'idle' | 'listening' | 'thinking' | 'speaking', t: number) => {
    const w = { idle: 0, listening: 0, thinking: 0, speaking: 0, [activity]: 1 }
    return arisGesture(w, t, { pitch: 0, yaw: 0, roll: 0, lift: 0, pulse: 0 })
  }

  it('cada actividad se mueve distinto y dentro de límites', () => {
    for (let t = 0; t < 60; t += 0.05) {
      expect(gestureOf('listening', t).pitch).toBeGreaterThan(0) // siempre inclinado hacia ti
      expect(gestureOf('idle', t).pulse).toBeCloseTo(0)
      for (const a of ['idle', 'listening', 'thinking', 'speaking'] as const) {
        for (const n of Object.values(gestureOf(a, t))) expect(Math.abs(n)).toBeLessThanOrEqual(0.25)
      }
    }
    expect(gestureOf('thinking', 0.7).pulse).toBeGreaterThan(0)
    expect(gestureOf('speaking', 0.1).lift).toBeGreaterThan(0)
  })

  it('la mirada curiosa es continua', () => {
    for (let t = 0; t < 20; t += 0.001) expect(Math.abs(glance(t + 0.001, 1) - glance(t, 1))).toBeLessThan(0.03)
  })

  it('los pesos pasan de una actividad a otra y siguen sumando 1', () => {
    const w = { idle: 1, listening: 0, thinking: 0, speaking: 0 }
    for (let i = 0; i < 120; i++) {
      stepWeights(w, 'speaking', 1 / 60)
      expect(w.idle + w.listening + w.thinking + w.speaking).toBeCloseTo(1)
    }
    expect(w.speaking).toBeGreaterThan(0.99)
  })

  it('aparece y se desvanece en su tiempo, sin salirse de 0..1', () => {
    let p = 0
    for (let i = 0; i < 10; i++) p = stepPresence(p, false, APPEAR_S / 20)
    expect(p).toBeCloseTo(0.5)
    expect(stepPresence(p, false, 10)).toBe(1)
    expect(stepPresence(1, true, VANISH_S)).toBe(0)
    expect(smootherstep(0)).toBe(0)
    expect(smootherstep(1)).toBe(1)
    expect(smootherstep(0.01)).toBeLessThan(0.001)
  })
})
