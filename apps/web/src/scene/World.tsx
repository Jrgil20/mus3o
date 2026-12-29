import { PerformanceMonitor, useGLTF } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { DirectionalLight } from 'three'
import type { PalaceLayout } from '../palace/layout'
import { useStore } from '../store'
import { DEFAULT_THEME, roomPalettes, type Theme } from '../theme'
import { palaceKey } from '../memory/model'
import { IntroCamera } from '../intro/IntroCamera'
import { HideDuringIntro, Reveal } from '../intro/Reveal'
import { beginIntro, introState, useIntro } from '../intro/store'
import { BuildSite } from '../intro/BuildSite'
import { corridorKey } from '../intro/timeline'
import { AssetDoorway, AssetFloor, AssetWall } from './DungeonAssets'
import { ArisCompanion } from './ArisCompanion'
import { AtmosphereController } from './AtmosphereController'
import { DecayField } from './Decay'
import { usePhotoDioramaStore } from '../diorama/photoDiorama'
import { PerfOverlay, perfEnabled } from './PerfOverlay'
import { Player } from './Player'
import { Room } from './Room'
import { StaticMerge } from './StaticMerge'
import { useVr } from '../vr/runtime'
import { computeRoomAdjacency, getRoomDistances, getRoomLOD } from '../palace/roomStreaming'
import { IMAGE_BUDGET, isPreloadableModel, MODEL_BUDGET, planPrefetch } from '../palace/prefetchPlan'
import { prefetchMainImage } from '../lib/images'
import { applyFrameloop, frameloopFor } from './visibilityPause'

// El mundo de los dioramas (entrar al cuadro) se descarga aparte y solo si alguna sala tiene uno.
const DioramaRuntime = lazy(() => import('../diorama/DioramaRuntime').then((m) => ({ default: m.DioramaRuntime })))
// Modo VR (WebXR / cardboard): solo se descarga y monta si el dispositivo lo ofrece (móvil o WebXR). En escritorio no existe.
const VrScene = lazy(() => import('../vr/VrScene'))

// El palacio es casi estático (solo giran los objetos de los pedestales y caen esquirlas): la sombra se
// recalcula cada SHADOW_EVERY frames en vez de en todos, y en todos mientras dura la intro.
const SHADOW_EVERY = 3

// Si los frames se alargan de forma sostenida baja la resolución a 1x; si se recupera, vuelve a 1,5x.
function AdaptiveQuality() {
  const setDpr = useThree((s) => s.setDpr)
  return (
    <PerformanceMonitor
      flipflops={3}
      onDecline={() => setDpr(1)}
      onIncline={() => setDpr(Math.min(1.5, window.devicePixelRatio || 1))}
      onFallback={() => setDpr(1)}
    />
  )
}

// Con la pestaña oculta el bucle se detiene del todo; al volver, el reloj arranca limpio y nada da un salto.
function PauseWhenHidden() {
  const get = useThree((s) => s.get)
  useEffect(() => {
    const sync = () => {
      const state = get()
      applyFrameloop(state, frameloopFor(document.visibilityState, state.gl.xr.isPresenting))
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [get])
  return null
}

// Avisa una vez de que ya hay escena que enseñar (App retira entonces el velo de carga).
function FirstFrame({ onReady }: { onReady: () => void }) {
  const frames = useRef(0)
  useFrame(() => {
    if (frames.current < 2 && ++frames.current === 2) onReady() // en el segundo, el primero ya está dibujado
  })
  return null
}

const PREFETCH_DELAY_MS = 600 // primero carga la sala a la que se acaba de entrar
const prefetched = new Set<string>() // una vez por sesión

/**
 * Adelanta lo que el jugador verá en los próximos pasos: modelos de las salas a 1 y 2 saltos y el cuadro principal de
 * las que están a 2. Las imágenes a 1 salto ya las trae `prefetchNearbyPalaceImages` (Hud).
 */
function useNeighbourPrefetch(layout: PalaceLayout, currentRoomId: string | null, adj: Map<string, Set<string>>) {
  useEffect(() => {
    const current = currentRoomId ?? layout.rooms[0]?.id
    if (!current) return
    const timer = setTimeout(() => {
      const distances = getRoomDistances(current, adj)
      const modelsOf = (r: PalaceLayout['rooms'][number]) => r.pedestals.map((p) => p.concept.dynamicAsset?.url).filter(isPreloadableModel)
      for (const distance of [1, 2]) {
        for (const url of planPrefetch(layout.rooms, distances, distance, modelsOf, prefetched, MODEL_BUDGET)) {
          prefetched.add(url)
          useGLTF.preload(url)
        }
      }
      const palace = useStore.getState().palace
      if (!palace) return
      const key = palaceKey(palace)
      const imageOf = (r: { id: string }) => [`${key}|${r.id}`]
      const plan = new Set(planPrefetch(palace.rooms, distances, 2, imageOf, prefetched, IMAGE_BUDGET))
      for (const room of palace.rooms) {
        const id = imageOf(room)[0]
        if (!plan.has(id)) continue
        prefetched.add(id)
        prefetchMainImage(room)
      }
    }, PREFETCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [layout, currentRoomId, adj])
}

// Un sol de mediodía cuya cámara de sombra cubre todo el palacio.
function Sun({ bounds, theme }: { bounds: PalaceLayout['bounds']; theme: Theme }) {
  const { sun, shadows } = theme.scene
  const { minX, maxX, minZ, maxZ } = bounds
  const cx = (minX + maxX) / 2
  const cz = (minZ + maxZ) / 2
  const half = Math.hypot(maxX - minX, maxZ - minZ) / 2 + 4
  const [sx, sy, sz] = sun.position
  const len = Math.hypot(sx, sy, sz)
  const dist = half * 2 + 20
  const light = useRef<DirectionalLight>(null)
  const frame = useRef(0)
  useLayoutEffect(() => {
    const l = light.current
    if (!l) return
    l.shadow.autoUpdate = false
    l.shadow.needsUpdate = true
  }, [shadows])
  useFrame(() => {
    const l = light.current
    if (!l) return
    if (introState.active || frame.current++ % SHADOW_EVERY === 0) l.shadow.needsUpdate = true
  })
  return (
    <>
      <directionalLight
        ref={light}
        color={sun.color}
        intensity={sun.intensity}
        position={[cx + (sx / len) * dist, (sy / len) * dist, cz + (sz / len) * dist]}
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-half}
        shadow-camera-right={half}
        shadow-camera-top={half}
        shadow-camera-bottom={-half}
        shadow-camera-near={1}
        shadow-camera-far={dist * 2 + 20}
      >
        <object3D attach="target" position={[cx, 0, cz]} />
      </directionalLight>
    </>
  )
}

// ?intro=0 la desactiva, ?intro=1 la fuerza; ?introAt=<s> congela el reloj (capturas).
function startIntro(layout: PalaceLayout) {
  // Un palacio que se levanta en vivo ya arrancó su propia intro (beginBuildingPalace); cada sala nueva cambia el layout.
  if (introState.mode === 'build' && useStore.getState().build.status !== 'idle') return
  const q = new URLSearchParams(window.location.search)
  const flag = q.get('intro')
  const at = Number(q.get('introAt'))
  const palace = useStore.getState().palace
  beginIntro(layout, {
    key: palace ? palaceKey(palace) : layout.rooms.map((r) => r.id).join('|'),
    force: flag === '1' ? 'on' : flag === '0' ? 'off' : null,
    reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    frozenAt: q.get('introAt') !== null && Number.isFinite(at) ? at : null,
  })
}

export function World({ layout, theme = DEFAULT_THEME, onReady }: { layout: PalaceLayout; theme?: Theme; onReady?: () => void }) {
  const { scene } = theme
  useMemo(() => startIntro(layout), [layout]) // INTRO: debe decidirse antes del primer frame
  const isIntroPlaying = useIntro((s) => s.phase === 'playing')
  const currentRoomId = useStore((s) => s.currentRoomId)
  const roomAdj = useMemo(
    () => computeRoomAdjacency(layout.rooms, layout.corridors, layout.stream?.edges),
    [layout.rooms, layout.corridors, layout.stream?.edges],
  )
  useNeighbourPrefetch(layout, currentRoomId, roomAdj)
  const building = useStore((s) => s.build.status !== 'idle') // palacio levantado en vivo (también una vez terminado)
  const unlockedDoors = useStore((s) => s.unlockedDoors)
  const freeExplore = useStore((s) => s.freeExplore)
  const palettes = useMemo(
    () => roomPalettes(theme, layout.rooms.map((r) => r.title)),
    [theme, layout],
  )
  // Los dioramas hechos desde la foto llegan después de armar el palacio: en cuanto hay uno, se carga el runtime.
  const photoReady = usePhotoDioramaStore((s) => s.ready > 0)
  const hasDiorama = useMemo(() => photoReady || layout.rooms.some((r) => r.diorama), [layout, photoReady])
  const vrOn = useVr((s) => s.kind !== null) // en VR la resolución la fija el modo VR, no AdaptiveQuality
  const vrAvailable = useVr((s) => s.available === 'xr' || s.available === 'cardboard')
  return (
    <Canvas
      camera={{ fov: 70, near: 0.1, far: 300 }}
      dpr={[1, 1.5]}
      gl={{ powerPreference: 'high-performance', antialias: true }}
      shadows={scene.shadows}
      flat
    >
      {!vrOn && <AdaptiveQuality />}
      <PauseWhenHidden />
      {onReady && <FirstFrame onReady={onReady} />}
      <color attach="background" args={[scene.background]} />
      <fog attach="fog" args={[scene.fog.color, scene.fog.near, scene.fog.far]} />
      <hemisphereLight args={[scene.ambient.sky, scene.ambient.ground, scene.ambient.intensity]} />
      <Sun bounds={layout.bounds} theme={theme} />
      {building && <BuildSite />}
      <AtmosphereController layout={layout} theme={theme} />
      <DecayField layout={layout} theme={theme} />
      {layout.rooms.map((r, i) => {
        const lod = isIntroPlaying
          ? (layout.rooms.length > 8 ? (r.id === layout.rooms[0]?.id ? 'full' : 'shell') : 'full')
          : getRoomLOD(r.id, currentRoomId, roomAdj, layout.rooms)
        if (lod === 'hidden') return null
        return <Room key={r.id} room={r} palette={palettes[i]} theme={theme} shellOnly={lod === 'shell'} />
      })}
      {layout.corridors.map((c, i) => {
        const isHorizontal = c.floor.w > c.floor.d
        const rotY = isHorizontal ? Math.PI / 2 : 0
        const endA: [number, number, number] = isHorizontal
          ? [c.floor.x - c.floor.w / 2, 0, c.floor.z]
          : [c.floor.x, 0, c.floor.z - c.floor.d / 2]
        const endB: [number, number, number] = isHorizontal
          ? [c.floor.x + c.floor.w / 2, 0, c.floor.z]
          : [c.floor.x, 0, c.floor.z + c.floor.d / 2]
        // La compuerta va en el extremo del pasillo que da a la sala de salida (donde está su collider).
        const door = layout.doors.find((d) => d.corridorIndex === i)
        const nearA = !door || Math.hypot(door.x - endA[0], door.z - endA[2]) <= Math.hypot(door.x - endB[0], door.z - endB[2])
        const doorPosA = nearA ? endA : endB
        const doorPosB = nearA ? endB : endA
        const isOpen = freeExplore || (door ? !!unlockedDoors[door.id] : true)

        return (
          <Reveal key={i} id={corridorKey(i)} mode="rise" /* INTRO */>
          <group>
            <StaticMerge>
              <AssetFloor box={c.floor} color={scene.corridor.floor} />
              {c.walls.map((w, j) => (
                <AssetWall key={j} box={w} color={scene.corridor.wall} />
              ))}
            </StaticMerge>
            {/* Puerta interactiva con físicas y animación al inicio del pasillo */}
            {/* Una sola luz por pasillo (en la compuerta) para no multiplicar el costo de iluminación */}
            <AssetDoorway position={doorPosA} rotation={[0, rotY, 0]} isOpen={isOpen} light />
            {/* Arco abierto al final del pasillo que conecta con la siguiente cámara */}
            <AssetDoorway position={doorPosB} rotation={[0, rotY, 0]} isOpen={true} />
          </group>
          </Reveal>
        )
      })}
      {perfEnabled() && <PerfOverlay />}
      <IntroCamera layout={layout} />
      <Player layout={layout} />
      {hasDiorama && (
        <Suspense fallback={null}>
          <DioramaRuntime layout={layout} theme={theme} />
        </Suspense>
      )}
      <HideDuringIntro>
        <ArisCompanion layout={layout} />
      </HideDuringIntro>
      {vrAvailable && (
        <Suspense fallback={null}>
          <VrScene layout={layout} />
        </Suspense>
      )}
    </Canvas>
  )
}
