import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Component, type ReactNode, type RefObject, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Group } from 'three'
import { entranceScale, MODEL_FADE, prefersReducedMotion, stepFade } from './fade'
import { computeModelFit } from './modelBounds'

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

type TotemProps = {
  url: string
  /** Glifo o modelo procedural, ya colocado a la altura `elevation`. */
  fallback: ReactNode
  elevation: number
  scale: number
}

const MODEL_FROM = 0.3 // escala inicial del modelo: nace dentro del respaldo, que a la vez se encoge
const GONE = 0.001

/** Respaldo durante la carga. Anota que se vio, para saber si hace falta el relevo. */
function Waiting({ seen, children }: { seen: RefObject<boolean>; children: ReactNode }) {
  useLayoutEffect(() => {
    seen.current = true
  }, [seen])
  return children
}

function Model({ url, fallback, elevation, scale, seen }: TotemProps & { seen: RefObject<boolean> }) {
  const { scene } = useGLTF(url)
  // Clon propio normalizado: centra en X/Z y apoya la base en y = 0
  const { clone, fit } = useMemo(() => {
    const c = scene.clone(true)
    const f = computeModelFit(c, 0.7)
    return { clone: c, fit: f }
  }, [scene])

  // Relevo: el respaldo se encoge mientras el modelo crece. Si el modelo ya estaba en caché, no hay nada que relevar.
  const [handoff, setHandoff] = useState(() => seen.current && !prefersReducedMotion())
  const incoming = useRef<Group>(null)
  const outgoing = useRef<Group>(null)
  const progress = useRef(0)
  const paint = () => {
    incoming.current?.scale.setScalar(entranceScale(MODEL_FROM, progress.current))
    outgoing.current?.scale.setScalar(Math.max(GONE, 1 - entranceScale(0, progress.current)))
  }
  useLayoutEffect(() => {
    if (handoff) paint()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useFrame((_, dt) => {
    if (!handoff) return
    progress.current = stepFade(progress.current, dt, MODEL_FADE)
    paint()
    if (progress.current >= 1) setHandoff(false)
  })

  return (
    <>
      <group position={[0, elevation, 0]} scale={scale}>
        <group ref={incoming}>
          <group position={fit.offset} scale={fit.scale}>
            <primitive object={clone} />
          </group>
        </group>
      </group>
      {handoff && (
        <group ref={outgoing} position={[0, elevation, 0]}>
          <group position={[0, -elevation, 0]}>{fallback}</group>
        </group>
      )}
    </>
  )
}

/**
 * Modelo 3D externo normalizado (~0,7 m, base en y = `elevation`, centrado en X/Z). Mientras carga o si falla (red,
 * .glb roto) se dibuja `fallback`: el glifo o modelo procedural de siempre. Al llegar, uno releva al otro en 0,3 s.
 */
export function DynamicTotem(props: TotemProps) {
  const seen = useRef(false)
  return (
    <ModelBoundary fallback={props.fallback}>
      <Suspense fallback={<Waiting seen={seen}>{props.fallback}</Waiting>}>
        <Model {...props} seen={seen} />
      </Suspense>
    </ModelBoundary>
  )
}
