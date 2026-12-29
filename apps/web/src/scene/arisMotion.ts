import type { Box } from '../palace/layout'
import type { ArisActivity } from './arisPose'
import { ARIS_OFFSET } from './arisAnchor'
import { ARIS_SCALES, arisCollides } from './arisAvoidance'

// Dinámica de Aris: funciones puras y deterministas. Escriben en el estado que reciben para no crear objetos por frame.

type Vec3 = { x: number; y: number; z: number }
type Dir = { x: number; z: number }

export const ARIS_MAX_SPEED = 12 // m/s; por encima de RUN (10) para poder alcanzar al jugador
export const ARIS_MAX_ACCEL = 45 // m/s²
/** Frecuencia natural del muelle crítico (rad/s). */
const OMEGA = 8
/** Parte de la velocidad del jugador que se anticipa: acorta el retraso al caminar sin pasarse al frenar. */
const FEED_FORWARD = 0.5
/** Ritmo del filtro de la velocidad del jugador (1/s): quita ruido sin seguir empujando a Aris cuando el jugador ya paró. */
export const PLAYER_VEL_RATE = 40
const SUBSTEP = 1 / 120
const MAX_DT = 0.1

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)

/** Fracción a recorrer en `dt` para un acercamiento exponencial de ritmo `rate`. */
export const dampFactor = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)

/** Easing 0..1 con velocidad y aceleración nulas en los extremos. */
export function smootherstep(p: number): number {
  const t = clamp(p, 0, 1)
  return t * t * t * (t * (t * 6 - 15) + 10)
}

/**
 * Avanza `pos`/`vel` hacia `target` con un muelle de amortiguación crítica, límites de velocidad y aceleración y
 * subpasos cortos (mismo resultado a 30 o 120 fps). Si un paso entra en un collider, se desliza por el eje libre.
 */
export function stepFollow(pos: Vec3, vel: Vec3, target: Vec3, playerVel: Vec3, dt: number, colliders: readonly Box[] = []): void {
  const time = clamp(dt, 0, MAX_DT)
  if (!(time > 0)) return
  const steps = Math.ceil(time / SUBSTEP - 1e-6)
  const h = time / steps
  for (let i = 0; i < steps; i++) {
    let ax = OMEGA * OMEGA * (target.x - pos.x) + 2 * OMEGA * (playerVel.x * FEED_FORWARD - vel.x)
    let ay = OMEGA * OMEGA * (target.y - pos.y) + 2 * OMEGA * (playerVel.y * FEED_FORWARD - vel.y)
    let az = OMEGA * OMEGA * (target.z - pos.z) + 2 * OMEGA * (playerVel.z * FEED_FORWARD - vel.z)
    const a = Math.hypot(ax, ay, az)
    if (a > ARIS_MAX_ACCEL) {
      const k = ARIS_MAX_ACCEL / a
      ax *= k
      ay *= k
      az *= k
    }
    vel.x += ax * h
    vel.y += ay * h
    vel.z += az * h
    const v = Math.hypot(vel.x, vel.y, vel.z)
    if (v > ARIS_MAX_SPEED) {
      const k = ARIS_MAX_SPEED / v
      vel.x *= k
      vel.y *= k
      vel.z *= k
    }

    const nx = pos.x + vel.x * h
    const nz = pos.z + vel.z * h
    pos.y += vel.y * h
    // Si ya estaba dentro de un collider (p. ej. pegado al jugador en un sitio estrecho) se le deja salir.
    if (!arisCollides(nx, nz, colliders) || arisCollides(pos.x, pos.z, colliders)) {
      pos.x = nx
      pos.z = nz
    } else if (!arisCollides(nx, pos.z, colliders)) {
      pos.x = nx
      vel.z = 0
    } else if (!arisCollides(pos.x, nz, colliders)) {
      pos.z = nz
      vel.x = 0
    } else {
      vel.x = 0
      vel.z = 0
    }
  }
}

const MAX_ROLL = 0.32
const MAX_PITCH = 0.24

/**
 * Ladeo según la velocidad en el espacio local de Aris (+Z = hacia donde mira): se inclina hacia donde avanza.
 * Roll positivo inclina la cabeza hacia -X; pitch positivo, hacia +Z.
 */
export function bankAngles(localVx: number, localVz: number, out: { pitch: number; roll: number }): { pitch: number; roll: number } {
  out.roll = clamp(-localVx * 0.06, -MAX_ROLL, MAX_ROLL)
  out.pitch = clamp(localVz * 0.045, -MAX_PITCH, MAX_PITCH)
  return out
}

const MAX_TURN_SPEED = 5 // rad/s
const TURN_ACCEL = 22 // rad/s²

/** Velocidad de giro (rad/s) para cerrar `angle`: arranca con aceleración limitada, frena sola y no se pasa. */
export function turnSpeed(angle: number, previous: number, rate: number, dt: number): number {
  if (!(dt > 0)) return previous
  const wanted = Math.min((angle * dampFactor(rate, dt)) / dt, MAX_TURN_SPEED)
  return Math.min(wanted, previous + TURN_ACCEL * dt)
}

// --- Cambio de hombro -------------------------------------------------------------------------------------------

export const SHOULDER_PERIOD = 14
export const SHOULDER_ARC_S = 1.5
/** Tiempo que el hombro debe seguir bloqueado antes de cambiar: evita ir y venir al rozar un obstáculo. */
export const SHOULDER_BLOCKED_S = 0.35
const SHOULDER_REST_S = 1.2
const ARC_DIP = 0.3
const ARC_ANGLE = Math.atan2(ARIS_OFFSET.side, ARIS_OFFSET.forward)
const ARC_RADIUS = Math.hypot(ARIS_OFFSET.side, ARIS_OFFSET.forward)
const ARC_SAMPLES = 12

export type ShoulderState = { side: number; progress: number; timer: number; blockedFor: number; cooldown: number }

export const createShoulder = (): ShoulderState => ({ side: 1, progress: 1, timer: 0, blockedFor: 0, cooldown: 0 })

/** Avanza el arco en curso y los relojes. Devuelve true si toca intentar un cambio de hombro. */
export function stepShoulder(s: ShoulderState, dt: number, blocked: boolean, canAlternate: boolean): boolean {
  s.timer += dt
  s.cooldown = Math.max(0, s.cooldown - dt)
  if (s.progress < 1) {
    s.progress = Math.min(1, s.progress + dt / SHOULDER_ARC_S)
    return false
  }
  s.blockedFor = blocked ? s.blockedFor + dt : 0
  return s.cooldown === 0 && (s.blockedFor >= SHOULDER_BLOCKED_S || (canAlternate && s.timer >= SHOULDER_PERIOD))
}

export function startShoulderArc(s: ShoulderState): void {
  s.side = -s.side
  s.progress = 0
  s.timer = 0
  s.blockedFor = 0
  s.cooldown = SHOULDER_ARC_S + SHOULDER_REST_S
}

/** El arco no cabe ahora: se reintenta más tarde. */
export function postponeShoulder(s: ShoulderState): void {
  s.cooldown = SHOULDER_REST_S
}

/** Se coloca directamente en un hombro (al aparecer), sin arco. */
export function settleShoulder(s: ShoulderState, side: number): void {
  s.side = side
  s.progress = 1
  s.blockedFor = 0
  s.cooldown = SHOULDER_REST_S
}

/** Posición en el arco: -1 = hombro izquierdo, 0 = al frente, 1 = hombro derecho. */
export function shoulderParam(s: ShoulderState): number {
  return s.side * (2 * smootherstep(s.progress) - 1)
}

/**
 * Punto del arco alrededor del jugador, replegado hacia él si choca. En los extremos coincide con los anclajes de
 * `computeArisPosition`; a mitad de camino baja un poco para no tapar la mira. False si no cabe en ninguna escala.
 */
export function arcPosition(cam: Vec3, forward: Dir, right: Dir, param: number, colliders: readonly Box[], out: Vec3, folds: number = ARIS_SCALES.length): boolean {
  const cos = Math.cos(param * ARC_ANGLE) * ARC_RADIUS
  const sin = Math.sin(param * ARC_ANGLE) * ARC_RADIUS
  for (let i = 0; i < folds; i++) {
    const k = ARIS_SCALES[i]
    const x = cam.x + (forward.x * cos + right.x * sin) * k
    const z = cam.z + (forward.z * cos + right.z * sin) * k
    if (arisCollides(x, z, colliders)) continue
    out.x = x
    out.y = cam.y - (ARIS_OFFSET.down + ARC_DIP * (1 - param * param)) * k
    out.z = z
    return true
  }
  return false
}

const _probe = { x: 0, y: 0, z: 0 }

/** ¿Cabe el arco completo, replegándose como mucho `folds` escalas? */
export function arcIsClear(cam: Vec3, forward: Dir, right: Dir, colliders: readonly Box[], folds: number = ARIS_SCALES.length): boolean {
  for (let i = 0; i <= ARC_SAMPLES; i++) {
    if (!arcPosition(cam, forward, right, (i / ARC_SAMPLES) * 2 - 1, colliders, _probe, folds)) return false
  }
  return true
}

// --- Gestos por actividad ---------------------------------------------------------------------------------------

export type ActivityWeights = Record<ArisActivity, number>
export type ArisGesture = { pitch: number; yaw: number; roll: number; lift: number; pulse: number }

/** Mezcla gradual entre actividades: los gestos entran y salen sin saltos. */
export function stepWeights(w: ActivityWeights, activity: ArisActivity, dt: number): void {
  const k = dampFactor(5, dt)
  w.idle += ((activity === 'idle' ? 1 : 0) - w.idle) * k
  w.listening += ((activity === 'listening' ? 1 : 0) - w.listening) * k
  w.thinking += ((activity === 'thinking' ? 1 : 0) - w.thinking) * k
  w.speaking += ((activity === 'speaking' ? 1 : 0) - w.speaking) * k
}

const GLANCE_S = 1.4
const GLANCE_MOVE_S = 0.18

/** Valor pseudoaleatorio estable en -1..1 para cada mirada. */
function glanceAt(slot: number, seed: number): number {
  const v = Math.sin(slot * 127.1 + seed * 311.7) * 43758.5453
  return (v - Math.floor(v)) * 2 - 1
}

/** Mirada curiosa: se queda quieta y salta rápido (micro-sacudida) a otro punto. */
export function glance(t: number, seed: number): number {
  const slot = Math.floor(t / GLANCE_S)
  const from = glanceAt(slot - 1, seed)
  return from + (glanceAt(slot, seed) - from) * smootherstep((t - slot * GLANCE_S) / GLANCE_MOVE_S)
}

/** Gesto sobre la pose base (rad y m; `pulse` es fracción de escala), mezclado según los pesos de actividad. */
export function arisGesture(w: ActivityWeights, t: number, out: ArisGesture): ArisGesture {
  out.pitch =
    w.listening * (0.15 + 0.03 * Math.sin(t * 1.7)) + // se inclina hacia ti y asiente
    w.speaking * (0.07 * Math.sin(t * 5.2) + 0.03 * Math.sin(t * 8.3)) +
    w.thinking * -0.08 + // mira algo hacia arriba
    w.idle * 0.05 * glance(t, 2)
  out.yaw = w.speaking * 0.08 * Math.sin(t * 1.9) + w.thinking * 0.1 * Math.sin(t * 0.8) + w.idle * 0.2 * glance(t, 1)
  out.roll = w.listening * 0.1 * Math.sin(t * 0.9) + w.speaking * 0.05 * Math.sin(t * 2.6) + w.thinking * 0.06 * Math.sin(t * 1.1)
  out.lift = w.speaking * 0.035 * Math.sin(t * 9)
  out.pulse = w.thinking * 0.04 * Math.sin(t * 2)
  return out
}

// --- Aparición y desaparición -----------------------------------------------------------------------------------

export const APPEAR_S = 0.45
export const VANISH_S = 0.3

/** Avance lineal 0..1 de la presencia; la escala visible es `smootherstep` de este valor. */
export function stepPresence(presence: number, vanishing: boolean, dt: number): number {
  return clamp(presence + (vanishing ? -dt / VANISH_S : dt / APPEAR_S), 0, 1)
}
