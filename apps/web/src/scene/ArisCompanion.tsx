import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useDioramaStore } from '../diorama/dioramaStore'
import { introState } from '../intro/store'
import { isListeningNow, isSpeakingNow } from '../lib/voice'
import type { PalaceLayout } from '../palace/layout'
import { useStore } from '../store'
import { ARIS_OFFSET, arisVisible } from './arisAnchor'
import { computeArisPosition } from './arisAvoidance'
import {
  PLAYER_VEL_RATE,
  arcIsClear,
  arcPosition,
  arisGesture,
  bankAngles,
  createShoulder,
  dampFactor,
  settleShoulder,
  shoulderParam,
  smootherstep,
  startShoulderArc,
  stepFollow,
  stepPresence,
  stepShoulder,
  stepWeights,
  postponeShoulder,
  turnSpeed,
} from './arisMotion'
import { arisActivity, isArisPending, profileFacing } from './arisPose'

const MODEL_PATH = '/models/aris-v2/model.glb'

// Objetos reutilizables en memoria para evitar allocations en el render loop (0 GC)
const _targetPos = new THREE.Vector3()
const _dir = new THREE.Vector3()
const _forward = new THREE.Vector3(0, 0, -1)
const _right = new THREE.Vector3(1, 0, 0)
const _camVel = new THREE.Vector3()
const _local = new THREE.Vector3()
const _quat = new THREE.Quaternion()
const _lookTarget = new THREE.Vector3()
const _dummy = new THREE.Object3D()
const _profile = { x: 0, z: 0 }
const _placement = { x: 0, y: 0, z: 0, sideSign: 1 }
const _bank = { pitch: 0, roll: 0 }
const _gesture = { pitch: 0, yaw: 0, roll: 0, lift: 0, pulse: 0 }
const _activityInput = { listening: false, pending: false, speaking: false }
const NO_COLLIDERS: PalaceLayout['colliders'] = []

const BASE_SCALE = 0.5
/** Más rápido que esto (m/s) la cámara no camina: es un teletransporte y no se anticipa. */
const CAMERA_JUMP_SPEED = 20
/** Demasiado lejos (m) o retenido tras un muro este tiempo (s): reaparece junto al jugador en vez de cruzar la sala. */
const LOST_DISTANCE = 6
const STUCK_DISTANCE = 1.5
const STUCK_SPEED = 1
const STUCK_S = 0.8

const DOT_COUNT = 3

function ArisModelInner({ layout }: { layout?: PalaceLayout }) {
  const { scene } = useGLTF(MODEL_PATH)
  const clonedScene = useMemo(() => scene.clone(), [scene])
  // Altura del modelo (en sus unidades) para colocar el indicador de "pensando" sobre la cabeza
  const size = useMemo(() => {
    const box = new THREE.Box3().setFromObject(clonedScene)
    return { top: box.max.y, height: Math.max(0.1, box.max.y - box.min.y) }
  }, [clonedScene])
  const dotsRef = useRef<THREE.Group>(null)
  const dotRefs = useRef<(THREE.Mesh | null)[]>([])

  const groupRef = useRef<THREE.Group>(null) // posición, mirada y escala
  const bodyRef = useRef<THREE.Group>(null) // ladeo y gestos, sin mover el anclaje
  const currentPos = useRef(new THREE.Vector3())
  const velocity = useRef(new THREE.Vector3())
  const lastCamera = useRef(new THREE.Vector3())
  const playerVel = useRef(new THREE.Vector3())
  const initialized = useRef(false)
  const shoulder = useRef(createShoulder())
  const weights = useRef({ idle: 1, listening: 0, thinking: 0, speaking: 0 })

  const lastRoomId = useRef<string | null>(null)
  const presence = useRef(0) // 0 = invisible, 1 = presente
  const vanishing = useRef(false)
  const stuckFor = useRef(0)

  const turn = useRef(0) // velocidad de giro (rad/s)
  const travelling = useRef(false)
  const moveMix = useRef(0) // 0 = quieto, 1 = a velocidad de paseo
  const bobPhase = useRef(0)
  const tilt = useRef({ pitch: 0, roll: 0 })

  useFrame((state, delta) => {
    const group = groupRef.current
    const body = bodyRef.current
    if (!group || !body) return

    // Oculto durante la intro y dentro de un cuadro (y al entrar/salir); al volver aparece junto al jugador.
    if (introState.active || !arisVisible(useDioramaStore.getState().phase)) {
      group.visible = false
      initialized.current = false
      return
    }

    const dt = Math.min(delta, 0.1)
    const t = state.clock.elapsedTime
    const camera = state.camera
    const st = useStore.getState()
    const currentRoom = st.currentRoomId
    const colliders = layout?.colliders ?? st.layout?.colliders ?? NO_COLLIDERS
    const sh = shoulder.current
    const pos = currentPos.current
    const vel = velocity.current

    camera.getWorldDirection(_dir)
    _dir.y = 0
    if (_dir.lengthSq() > 1e-6) _forward.copy(_dir).normalize()
    _right.set(-_forward.z, 0, _forward.x)

    // 1. Presencia: aparece desde escala 0; al cambiar de sala (o si se pierde) se desvanece y reaparece a tu lado.
    if (!initialized.current) {
      lastRoomId.current = currentRoom
      lastCamera.current.copy(camera.position)
      presence.current = 0
      vanishing.current = false
    } else if (currentRoom && currentRoom !== lastRoomId.current) {
      vanishing.current = lastRoomId.current !== null
      lastRoomId.current = currentRoom
    }
    presence.current = stepPresence(presence.current, vanishing.current, dt)
    if (!initialized.current || (vanishing.current && presence.current === 0)) {
      computeArisPosition(camera.position, _forward, _right, sh.side, colliders, ARIS_OFFSET, _placement)
      settleShoulder(sh, _placement.sideSign)
      pos.set(_placement.x, _placement.y, _placement.z)
      vel.set(0, 0, 0)
      playerVel.current.set(0, 0, 0)
      group.position.copy(pos)
      group.lookAt(camera.position)
      turn.current = 0
      stuckFor.current = 0
      presence.current = 0
      vanishing.current = false
      initialized.current = true
    }

    // 2. Actividad: escucharte (micrófono abierto), pensar (pregunta enviada, aún sin voz) o hablar (suena la voz;
    // silenciada, mientras el globo está visible).
    _activityInput.listening = isListeningNow()
    _activityInput.pending = isArisPending(st.arisPendingSince, Date.now())
    _activityInput.speaking = isSpeakingNow() || (st.arisMuted && !!st.arisMessage && st.arisPendingSince === null)
    const activity = arisActivity(_activityInput)
    stepWeights(weights.current, activity, dt)

    // 3. Hombro: cambia en arco cada cierto tiempo (no mientras habla o piensa) o si el actual sigue bloqueado.
    computeArisPosition(camera.position, _forward, _right, sh.side, colliders, ARIS_OFFSET, _placement)
    const blocked = _placement.sideSign !== sh.side
    if (stepShoulder(sh, dt, blocked, activity === 'idle' || activity === 'listening')) {
      // El cambio periódico es opcional: solo si el arco cabe casi sin replegarse. El forzado admite más repliegue.
      const fits = arcIsClear(camera.position, _forward, _right, colliders, blocked ? undefined : 2)
      const staysThere =
        blocked || computeArisPosition(camera.position, _forward, _right, -sh.side, colliders, ARIS_OFFSET, _placement).sideSign === -sh.side
      if (fits && staysThere) startShoulderArc(sh)
      else postponeShoulder(sh)
    }
    if (!arcPosition(camera.position, _forward, _right, shoulderParam(sh), colliders, _targetPos)) {
      computeArisPosition(camera.position, _forward, _right, sh.side, colliders, ARIS_OFFSET, _placement)
      _targetPos.set(_placement.x, _placement.y, _placement.z)
    }

    // 4. Seguimiento: muelle amortiguado que anticipa parte de la velocidad del jugador
    if (delta > 0) {
      _camVel.copy(camera.position).sub(lastCamera.current).divideScalar(delta)
      if (_camVel.length() > CAMERA_JUMP_SPEED) _camVel.set(0, 0, 0)
      playerVel.current.lerp(_camVel, dampFactor(PLAYER_VEL_RATE, dt))
    }
    lastCamera.current.copy(camera.position)
    stepFollow(pos, vel, _targetPos, playerVel.current, dt, colliders)

    const gap = pos.distanceTo(_targetPos)
    // Lejos pero avanzando (p. ej. un giro rápido de cámara) no cuenta como retenido.
    stuckFor.current = gap > STUCK_DISTANCE && vel.length() < STUCK_SPEED ? stuckFor.current + dt : 0
    if (gap > LOST_DISTANCE || stuckFor.current > STUCK_S) vanishing.current = true

    // 5. Flotación: más rápida y corta al desplazarse; en reposo, deriva lenta
    const speed = vel.length()
    moveMix.current += (Math.min(1, speed / 6) - moveMix.current) * dampFactor(5, dt)
    const move = moveMix.current
    bobPhase.current = (bobPhase.current + (2.4 + 2.2 * move) * dt) % (Math.PI * 2)
    const drift = 0.035 * (1 - move)
    const gesture = arisGesture(weights.current, t, _gesture)
    group.position.set(
      pos.x + drift * (Math.sin(t * 0.53) + 0.5 * Math.sin(t * 1.27)),
      pos.y + Math.sin(bobPhase.current) * (0.07 - 0.03 * move) + gesture.lift,
      pos.z + drift * (Math.sin(t * 0.61 + 2) + 0.5 * Math.sin(t * 1.13 + 1)),
    )

    // 6. Mirada según la actividad:
    // - escuchándote o procesando tu pregunta: siempre de frente a ti
    // - hablando o explicando un concepto: de perfil (~90°), ni de frente ni de espaldas
    // - en reposo: hacia donde avanza si se desplaza; quieto, casi siempre mirándote, con curioseo ocasional
    travelling.current = speed > (travelling.current ? 0.8 : 1.6)
    let rate = 6
    if (activity === 'listening' || activity === 'thinking') {
      _lookTarget.copy(camera.position)
    } else if (activity === 'speaking') {
      profileFacing(
        camera.position.x - group.position.x,
        camera.position.z - group.position.z,
        _right.x,
        _right.z,
        sh.side,
        _profile,
      )
      _lookTarget.set(group.position.x + _profile.x, group.position.y, group.position.z + _profile.z)
      rate = 4.5
    } else if (travelling.current && Math.hypot(vel.x, vel.z) > 0.3) {
      _lookTarget.set(group.position.x + vel.x, group.position.y, group.position.z + vel.z)
    } else if (t % 8 < 6) {
      _lookTarget.copy(camera.position)
      rate = 4.5
    } else {
      _lookTarget.copy(camera.position).addScaledVector(_forward, 4)
      _lookTarget.y += Math.sin(t * 1.8) * 0.25
      rate = 2.5
    }
    _dummy.position.copy(group.position)
    _dummy.lookAt(_lookTarget)
    turn.current = turnSpeed(group.quaternion.angleTo(_dummy.quaternion), turn.current, rate, dt)
    group.quaternion.rotateTowards(_dummy.quaternion, turn.current * dt)

    // 7. Ladeo por velocidad (en el espacio local de Aris) más el gesto de la actividad
    _local.copy(vel).applyQuaternion(_quat.copy(group.quaternion).invert())
    bankAngles(_local.x, _local.z, _bank)
    const tiltFactor = dampFactor(7, dt)
    tilt.current.pitch += (_bank.pitch - tilt.current.pitch) * tiltFactor
    tilt.current.roll += (_bank.roll - tilt.current.roll) * tiltFactor
    body.rotation.set(tilt.current.pitch + gesture.pitch, gesture.yaw, tilt.current.roll + gesture.roll)

    // 8. Indicador de carga: tres puntos que saltan en onda sobre la cabeza mientras procesa
    const dots = dotsRef.current
    if (dots) {
      const thinking = activity === 'thinking'
      dots.visible = thinking
      if (thinking) {
        for (let i = 0; i < DOT_COUNT; i++) {
          const dot = dotRefs.current[i]
          if (!dot) continue
          const wave = 0.5 + 0.5 * Math.sin(t * 6 - i * 0.9)
          dot.position.y = wave * size.height * 0.07
          dot.scale.setScalar(0.65 + 0.55 * wave)
        }
      }
    }

    // 9. Escala: presencia, respiración y pulso al pensar
    const shown = smootherstep(presence.current)
    group.visible = shown > 0.001
    const breathing = Math.sin(t * 3.2) * 0.025
    const base = BASE_SCALE * shown * (1 + gesture.pulse)
    group.scale.set(base * (1 - breathing), base * (1 + breathing), base * (1 - breathing))
  })

  return (
    <group ref={groupRef} visible={false}>
      {/* Rotación 180° en Y para alinear los ojos (+Z en glTF) con el eje de visión (-Z en Three.js lookAt) */}
      <group ref={bodyRef}>
        <primitive object={clonedScene} rotation={[0, Math.PI, 0]} castShadow receiveShadow />
      </group>
      {/* Indicador de "pensando": tres puntos sobre la cabeza, solo visibles mientras procesa */}
      <group ref={dotsRef} position={[0, size.top + size.height * 0.22, 0]} visible={false}>
        {Array.from({ length: DOT_COUNT }, (_, i) => (
          <mesh
            key={i}
            ref={(m) => {
              dotRefs.current[i] = m
            }}
            position={[(i - 1) * size.height * 0.12, 0, 0]}
          >
            <sphereGeometry args={[size.height * 0.035, 12, 12]} />
            <meshBasicMaterial color="#9fe8ff" toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function ArisCompanion({ layout }: { layout?: PalaceLayout } = {}) {
  return (
    <Suspense fallback={null}>
      <ArisModelInner layout={layout} />
    </Suspense>
  )
}

useGLTF.preload(MODEL_PATH)
