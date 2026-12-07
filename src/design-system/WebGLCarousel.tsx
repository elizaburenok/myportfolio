import { coverFit } from './coverFit'
import { CarouselCover } from './CarouselCover'
import { Component, Suspense, useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useReducedMotion } from './useReducedMotion'
import type { Project } from '../content/showcase'
import { CARD_RING_RADIUS } from './carouselGeometry'

export type CardFinish = 'original' | 'matte' | 'paper' | 'panel' | 'cream'
export type EdgeGradient = 'current' | 'soft' | 'light' | 'deep'
const finishes = {
  original: { radius: 0, depth: .018, tilt: 5, outline: .55 },
  matte: { radius: .09, depth: .009, tilt: 2, outline: 0 },
  paper: { radius: .025, depth: .003, tilt: 0, outline: 0 },
  panel: { radius: .045, depth: .025, tilt: 0, outline: .12 },
  cream: { radius: 0, depth: .018, tilt: 5, outline: .55 },
} as const

interface Props { finish?: CardFinish; edgeGradient?: EdgeGradient; projects: Project[]; onOpen: (project: Project) => void; paused?: boolean; holdRotation?: boolean; onReady: () => void }
const WIDTH = 1.5
const HEIGHT = 2.4
const RADIUS = CARD_RING_RADIUS
const CARD_SCALE = 1.08
const HOVER_TURN = THREE.MathUtils.degToRad(18)
const TURN = Math.PI * 2
// Decorative lines must not intercept hits: Three's line tolerance is one world unit.
const ignoreOutlineRaycast: THREE.LineLoop['raycast'] = () => {}
const white = new THREE.Color('#ffffff')

function outlineColor(t: number, stops: [number, THREE.Color][]) {
  const next = stops.findIndex(([stop]) => stop >= t)
  if (next < 0) return stops[stops.length - 1][1]
  if (next === 0) return stops[0][1]
  const [start, startColor] = stops[next - 1]
  const [end, endColor] = stops[next]
  return startColor.clone().lerp(endColor, (t - start) / (end - start))
}

function edgeGrain(variant: EdgeGradient) {
  const width = 256, height = 64
  const pixels = new Uint8Array(width * height * 4)
  let seed = 73
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const grain = (seed / 4294967296 - .5) * 30
      const layers = Math.cos(y / height * Math.PI * 16) * 16
      const t = y / (height - 1)
      const shading = variant === 'soft' ? 25 - 47 * t
        : variant === 'light' ? 42 * Math.exp(-(((t - .3) / .3) ** 2)) - 24 * t
        : variant === 'deep' ? 30 - 75 * t : 0
      const value = Math.round(THREE.MathUtils.clamp(204 + grain + layers + shading, 0, 255))
      const index = (y * width + x) * 4
      pixels.set([value, value, value, 255], index)
    }
  }
  const texture = new THREE.DataTexture(pixels, width, height)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(4, 1)
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

// A radial card occupies [RADIUS - WIDTH/2, RADIUS + WIDTH/2].
// Neighbouring spokes remain separate even at their inner ends.
function cardShape(radius: number) {
  const shape = new THREE.Shape()
  if (radius) {
    const x = WIDTH / 2, y = HEIGHT / 2, r = radius
    shape.moveTo(-x + r, -y)
    shape.lineTo(x - r, -y)
    shape.quadraticCurveTo(x, -y, x, -y + r)
    shape.lineTo(x, y - r)
    shape.quadraticCurveTo(x, y, x - r, y)
    shape.lineTo(-x + r, y)
    shape.quadraticCurveTo(-x, y, -x, y - r)
    shape.lineTo(-x, -y + r)
    shape.quadraticCurveTo(-x, -y, -x + r, -y)
    shape.closePath()
    return shape
  }
  for (let i = 0; i <= 96; i++) {
    const a = i / 96 * TURN
    const c = Math.cos(a), s = Math.sin(a)
    const x = Math.sign(c) * Math.abs(c) ** .34 * WIDTH / 2
    const y = Math.sign(s) * Math.abs(s) ** .34 * HEIGHT / 2
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  return shape
}

function Card({ project, angle, ring, onOpen, onLabel, grain, active, reduced, finish }: {
  finish: CardFinish;
  project: Project; angle: number; onOpen: Props['onOpen']; onLabel: Dispatch<SetStateAction<string>>
  grain: THREE.Texture; active: boolean; reduced: boolean; ring: React.RefObject<THREE.Group | null>
}) {
  const style = finishes[finish]
  const DEPTH = style.depth
  const OUTWARD_TILT = THREE.MathUtils.degToRad(style.tilt)
  const lift = useRef<THREE.Group>(null)
  const { camera, invalidate } = useThree()
  const turnTowardCamera = () => {
    const worldAngle = angle + (ring.current?.rotation.y ?? 0)
    const cardYaw = worldAngle + Math.PI / 2 + OUTWARD_TILT
    const cameraYaw = Math.atan2(
      -Math.sin(worldAngle) * RADIUS,
      camera.position.z - Math.cos(worldAngle) * RADIUS,
    )
    // Both sides have a cover, so turn the nearer face toward the camera.
    const shortestTurn = THREE.MathUtils.euclideanModulo(cameraYaw - cardYaw + Math.PI / 2, Math.PI) - Math.PI / 2
    return THREE.MathUtils.clamp(shortestTurn, -HOVER_TURN, HOVER_TURN)
  }
  useFrame((_, delta) => {
    if (!lift.current || reduced) return
    lift.current.position.y = THREE.MathUtils.damp(lift.current.position.y, active ? .22 : 0, 10, delta)
    lift.current.rotation.y = THREE.MathUtils.damp(lift.current.rotation.y, active ? turnTowardCamera() : 0, 10, delta)
  })
  useEffect(() => {
    if (!reduced || !lift.current) return
    lift.current.position.y = active ? .22 : 0
    lift.current.rotation.y = active ? turnTowardCamera() : 0
    invalidate()
  }, [active, reduced, invalidate])
  const source = useLoader(THREE.TextureLoader, project.texture ?? project.image)
  const { gl } = useThree()
  const texture = useMemo(() => {
    const image = source.image as HTMLImageElement
    const aspect = WIDTH / HEIGHT
    const crop = coverFit(image.width / image.height, aspect, project.coverRegion)
    const map = source.clone()
    map.repeat.set(crop.width, crop.height)
    map.offset.set(crop.left, 1 - crop.height - crop.top)
    map.colorSpace = THREE.SRGBColorSpace
    // Keep fine UI details legible as the card turns away from the camera.
    map.anisotropy = gl.capabilities.getMaxAnisotropy()
    map.magFilter = THREE.LinearFilter
    map.minFilter = THREE.LinearMipmapLinearFilter
    map.generateMipmaps = true
    map.needsUpdate = true
    return map
  }, [source, gl, project.coverRegion])
  const shape = useMemo(() => cardShape(style.radius), [style.radius])
  const outlines = useMemo(() => {
    const points = shape.getPoints().slice(0, -1)
    const base = new THREE.Color(project.edge)
    const stops: [number, THREE.Color][] = [
      [0, base.clone().lerp(white, .08)],
      [.28, base.clone()],
      [.65, base.clone().multiplyScalar(.78)],
      [1, base.clone().multiplyScalar(.58)],
    ]
    return [-1, 1].map(side => {
      const geometry = new THREE.BufferGeometry().setFromPoints(
        points.map(point => new THREE.Vector3(point.x, point.y, 0)),
      )
      const colors = points.flatMap(point => {
        // The back face is mirrored when viewed from behind.
        const t = ((side * point.x / WIDTH + .5) + (.5 - point.y / HEIGHT)) / 2
        return outlineColor(t, stops).toArray()
      })
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
      return geometry
    })
  }, [shape, project.edge])
  const body = useMemo(() => {
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, steps: 1 })
    const positions = geometry.getAttribute('position')
    const uv = geometry.getAttribute('uv')
    // Run the fine layers across the full thickness, along every outer edge.
    for (const group of geometry.groups) {
      if (group.materialIndex !== 1) continue
      for (let i = group.start; i < group.start + group.count; i++) {
        uv.setY(i, positions.getZ(i) / DEPTH)
      }
    }
    return geometry
  }, [shape, DEPTH])
  const face = useMemo(() => {
    const geometry = new THREE.ShapeGeometry(shape)
    const positions = geometry.getAttribute('position')
    const uv = geometry.getAttribute('uv')
    for (let i = 0; i < positions.count; i++) {
      uv.setXY(i, positions.getX(i) / WIDTH + .5, positions.getY(i) / HEIGHT + .5)
    }
    return geometry
  }, [shape])
  useEffect(() => () => texture.dispose(), [texture])
  useEffect(() => () => face.dispose(), [face])
  useEffect(() => () => body.dispose(), [body])
  useEffect(() => () => outlines.forEach(outline => outline.dispose()), [outlines])
  return <group position={[Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS]}
    scale={CARD_SCALE}
    rotation={[0, angle + Math.PI / 2 + OUTWARD_TILT, 0]}
    onClick={event => { event.stopPropagation(); onOpen(project) }}
    onPointerOver={event => { event.stopPropagation(); onLabel(project.title) }}
    onPointerMove={event => { event.stopPropagation(); onLabel(project.title) }}
    onPointerOut={() => onLabel(current => current === project.title ? '' : current)}>
    <group ref={lift}>
      <mesh geometry={body} position={[0, 0, -DEPTH / 2]}>
        <meshStandardMaterial color={finish === 'cream' ? '#d8cbb5' : finish === 'original' ? project.edge : '#55565b'} map={finish === 'original' ? grain : null} bumpMap={finish === 'original' ? grain : null} bumpScale={.0015} roughness={.82} metalness={.03} />
      </mesh>
      <mesh geometry={face} position={[0, 0, DEPTH / 2 + .002]}>
        {finish === 'paper' ? <meshBasicMaterial map={texture} toneMapped={false} /> : <meshPhysicalMaterial map={texture} emissive={finish === 'cream' ? '#fff5e5' : '#e4ebff'} emissiveMap={texture} emissiveIntensity={finish === 'original' ? .12 : finish === 'cream' ? .1 : .04}
          roughness={finish === 'original' || finish === 'cream' ? .58 : .95} metalness={0} clearcoat={finish === 'original' || finish === 'cream' ? .18 : 0} clearcoatRoughness={.45} />}
      </mesh>
      <mesh geometry={face} position={[0, 0, -DEPTH / 2 - .002]} rotation={[0, Math.PI, 0]}>
        {finish === 'paper' ? <meshBasicMaterial map={texture} toneMapped={false} /> : <meshPhysicalMaterial map={texture} emissive={finish === 'cream' ? '#fff5e5' : '#e4ebff'} emissiveMap={texture} emissiveIntensity={finish === 'original' ? .12 : finish === 'cream' ? .1 : .04}
          roughness={finish === 'original' || finish === 'cream' ? .58 : .95} metalness={0} clearcoat={finish === 'original' || finish === 'cream' ? .18 : 0} clearcoatRoughness={.45} />}
      </mesh>
      {style.outline > 0 && [-1, 1].map((side, index) => <lineLoop key={side} geometry={outlines[index]} raycast={ignoreOutlineRaycast} position={[0, 0, side * (DEPTH / 2 + .003)]}>
        <lineBasicMaterial color={finish === 'cream' ? '#fff8e8' : '#ffffff'} vertexColors={finish === 'original'} transparent opacity={finish === 'original' ? 1 : style.outline} depthWrite={false} toneMapped={false} />
      </lineLoop>)}
    </group>
  </group>
}

function Ring({ projects, onOpen, paused, onLabel, onReady, activeTitle, reduced, finish = 'original', edgeGradient = 'light' }: Props & {
  onLabel: Dispatch<SetStateAction<string>>; onReady: () => void; activeTitle: string; reduced: boolean
}) {
  const ring = useRef<THREE.Group>(null)
  const drag = useRef<{ pointerId: number; startX: number; lastX: number; moved: boolean } | null>(null)
  const grain = useMemo(() => edgeGrain(edgeGradient), [edgeGradient])
  const readyFrame = useRef<number | null>(null)
  useEffect(() => () => {
    grain.dispose()
    if (readyFrame.current !== null) cancelAnimationFrame(readyFrame.current)
    readyFrame.current = null
  }, [grain])
  const { size, camera, gl, invalidate } = useThree()
  useEffect(() => {
    const canvas = gl.domElement
    let suppressClick = false
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0 || drag.current) return
      suppressClick = false
      drag.current = { pointerId: event.pointerId, startX: event.clientX, lastX: event.clientX, moved: false }
      canvas.setPointerCapture(event.pointerId)
      canvas.style.cursor = 'grabbing'
    }
    const move = (event: PointerEvent) => {
      const current = drag.current
      if (!current || current.pointerId !== event.pointerId) return
      if (!current.moved && Math.abs(event.clientX - current.startX) < 5) return
      current.moved = true
      suppressClick = true
      if (ring.current) {
        ring.current.rotation.y += (event.clientX - current.lastX) / Math.max(1, canvas.clientWidth - 160) * TURN
      }
      current.lastX = event.clientX
      onLabel('')
      invalidate()
    }
    const end = (event: PointerEvent) => {
      if (drag.current?.pointerId !== event.pointerId) return
      drag.current = null
      canvas.style.cursor = ''
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId)
      invalidate()
    }
    const click = (event: MouseEvent) => {
      if (!suppressClick) return
      event.preventDefault()
      event.stopImmediatePropagation()
      suppressClick = false
    }
    canvas.addEventListener('pointerdown', down, true)
    canvas.addEventListener('pointermove', move, true)
    canvas.addEventListener('pointerup', end, true)
    canvas.addEventListener('pointercancel', end, true)
    canvas.addEventListener('lostpointercapture', end, true)
    canvas.addEventListener('click', click, true)
    return () => {
      canvas.removeEventListener('pointerdown', down, true)
      canvas.removeEventListener('pointermove', move, true)
      canvas.removeEventListener('pointerup', end, true)
      canvas.removeEventListener('pointercancel', end, true)
      canvas.removeEventListener('lostpointercapture', end, true)
      canvas.removeEventListener('click', click, true)
      const current = drag.current
      drag.current = null
      if (current && canvas.hasPointerCapture(current.pointerId)) canvas.releasePointerCapture(current.pointerId)
      canvas.style.cursor = ''
    }
  }, [gl, invalidate, onLabel])
  useEffect(() => {
    // Fit the same world-space ring on both narrow and wide canvases.
    // The canvas extends beyond the layout box on every side. Preserve the
    // original framing while giving lifted cards room above the visible area.
    const layoutHeight = size.height - 160
    const aspect = (size.width - 160) / layoutHeight
    const perspective = camera as THREE.PerspectiveCamera
    const halfHeight = Math.max(1.85, 3.6 / aspect)
    perspective.fov = THREE.MathUtils.radToDeg(2 * Math.atan(size.height / layoutHeight * Math.tan(THREE.MathUtils.degToRad(13))))
    perspective.position.set(0, .15, halfHeight / Math.tan(THREE.MathUtils.degToRad(13)) + 1.2)
    perspective.lookAt(0, 0, 0)
    perspective.updateProjectionMatrix()
  }, [size, camera])
  useFrame((_, delta) => {
    // Notify the placeholder only after this frame has uploaded and drawn textures.
    if (readyFrame.current === null) readyFrame.current = requestAnimationFrame(() => { readyFrame.current = requestAnimationFrame(onReady) })
    // Discard the first long frame after a background-tab suspension.
    if (ring.current && !drag.current && !paused && !document.hidden && delta < .25) {
      ring.current.rotation.y = (ring.current.rotation.y + delta * TURN / 40) % TURN
    }
  })
  return <group ref={ring} position={[0, 0, 0]}>
    {projects.map((project, index) => <Card key={project.id} project={project}
      angle={index * TURN / projects.length} ring={ring} onOpen={onOpen}
      onLabel={value => { if (!drag.current?.moved) onLabel(value) }} grain={grain}
      active={activeTitle === project.title} reduced={reduced} finish={finish} />)}
  </group>
}

function ReadyFallback({ onReady, children }: { onReady: () => void; children: ReactNode }) {
  useEffect(onReady, [onReady])
  return <>{children}</>
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export default function WebGLCarousel({ projects, onOpen, paused = false, holdRotation = false, onReady, finish = 'original', edgeGradient = 'light' }: Props) {
  const reduced = useReducedMotion()
  const [label, setLabel] = useState('')
  const fallback = <ReadyFallback onReady={onReady}><div className="webgl-fallback">{projects.map(project =>
    <button key={project.id} onClick={() => onOpen(project)}><CarouselCover project={project} />{project.title}</button>
  )}</div></ReadyFallback>
  return <>
    <SceneBoundary fallback={fallback}>
      <div className="webgl-stage" style={{ cursor: 'grab', touchAction: 'pan-y', userSelect: 'none' }} aria-hidden="true">
        <Canvas camera={{ position: [0, .15, 18], fov: 26, near: .1, far: 100 }}
          dpr={[1, 2]} gl={{ antialias: true, alpha: true }} fallback={fallback}
          frameloop={paused || reduced ? 'demand' : 'always'}>
          <ambientLight intensity={.65} />
          <hemisphereLight args={['#e4edff', '#292331', .65]} />
          <directionalLight position={[-3, 6, 7]} intensity={2.6} color="#fff4e7" />
          <directionalLight position={[5, 2, 4]} intensity={.65} color="#d7e5ff" />
          <directionalLight position={[2, 3, -5]} intensity={1.1} color="#e5eaff" />
          <Suspense fallback={null}>
            <Ring finish={finish} edgeGradient={edgeGradient} projects={projects} onOpen={onOpen} paused={paused || reduced || holdRotation}
              onLabel={setLabel} onReady={onReady} activeTitle={paused ? '' : label} reduced={reduced} />
          </Suspense>
        </Canvas>
      </div>
    </SceneBoundary>
    <div className="webgl-project-links" aria-label="Open a project">
      {projects.map(project => <button key={project.id} aria-haspopup="dialog"
        onFocus={() => setLabel(project.title)} onBlur={() => setLabel('')}
        onClick={() => onOpen(project)}>{project.title}</button>)}
    </div>
  </>
}
