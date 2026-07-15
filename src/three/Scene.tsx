import { Suspense, useEffect } from 'react'
import { Canvas, type RootState, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { useShallow } from 'zustand/react/shallow'
import { CameraRig } from './CameraRig'
import { Keyboard } from './Keyboard'
import { Loader } from './Loader'
import { useEasedKeyboardConfig } from './useEasedKeyboardConfig'
import { useRenderer } from './rendererStore'
import { selectKeyboardConfig, useConfigurator } from '../store/useConfigurator'
import { useReducedMotion } from '../hooks/useReducedMotion'

/**
 * Studio lighting environment built entirely from Lightformers (no runtime HDRI
 * fetch, so it is deterministic and works offline). The soft rectangular
 * softboxes are what produce the premium reflections on the case and keycaps.
 */
function StudioEnvironment() {
  return (
    <Environment resolution={256}>
      {/* Broad soft ceiling fill. */}
      <Lightformer
        intensity={1.1}
        rotation-x={Math.PI / 2}
        position={[0, 6, 0]}
        scale={[12, 12, 1]}
        color="#ffffff"
      />
      {/* Warm key softbox, front-left. */}
      <Lightformer
        form="rect"
        intensity={3.2}
        position={[-5, 3, 4]}
        scale={[4, 5, 1]}
        color="#fff2e6"
      />
      {/* Cool fill softbox, front-right. */}
      <Lightformer
        form="rect"
        intensity={2.2}
        position={[5, 2.5, 3]}
        scale={[4, 5, 1]}
        color="#e8f0ff"
      />
      {/* Bright rim strip behind, for edge highlights. */}
      <Lightformer
        form="rect"
        intensity={3}
        position={[0, 4, -6]}
        scale={[8, 2, 1]}
        color="#ffffff"
      />
      {/* Subtle accent glints. */}
      <Lightformer
        form="ring"
        intensity={1.4}
        position={[-3, 1, -4]}
        scale={[2, 2, 1]}
        color="#8ab4ff"
      />
      <Lightformer
        form="ring"
        intensity={1.2}
        position={[4, 1, -3]}
        scale={[2, 2, 1]}
        color="#ffb28a"
      />
    </Environment>
  )
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight
        position={[4, 7, 4]}
        intensity={1.7}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <directionalLight position={[-6, 3, 2]} intensity={0.45} color="#cfe0ff" />
      <directionalLight position={[0, 4, -6]} intensity={0.8} color="#ffffff" />
    </>
  )
}

/**
 * Bridges the configurator store to the 3D `<Keyboard>`. Subscribes only to the
 * primitive slices that affect geometry/materials (via `useShallow`) and memoises
 * the derived config, so a case-colour change re-renders just the keyboard.
 */
function ConfiguredKeyboard() {
  // `useShallow` shallow-compares the derived config, so only an actual
  // material/colour/switch/layout change updates the target.
  const target = useConfigurator(useShallow(selectKeyboardConfig))
  const reducedMotion = useReducedMotion()
  // Colours + material params ease toward the target so preset swaps melt into
  // place; layout (geometry) still swaps instantly.
  const config = useEasedKeyboardConfig(target, reducedMotion)
  return <Keyboard config={config} />
}

function onCreated(state: RootState) {
  state.gl.toneMappingExposure = 1.22
  if (import.meta.env.DEV) {
    ;(window as unknown as { __r3f?: RootState }).__r3f = state
  }
}

/**
 * Publishes a live `{ gl, scene, camera }` handle to the {@link useRenderer}
 * store so DOM UI outside the Canvas (the export button) can capture a
 * screenshot. Runs in both DEV and production (unlike `window.__r3f`).
 */
function RendererBridge() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const setHandle = useRenderer((s) => s.setHandle)

  useEffect(() => {
    setHandle({ gl, scene, camera })
    return () => setHandle(null)
  }, [gl, scene, camera, setHandle])

  return null
}

export function Scene() {
  return (
    <div className="relative h-full w-full touch-none">
      <Canvas
        className="h-full w-full touch-none"
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        camera={{ position: [3.1, 2.1, 3.7], fov: 42 }}
        onCreated={onCreated}
      >
        <Suspense fallback={null}>
          <StudioEnvironment />
          <Lights />
          <ConfiguredKeyboard />
          <ContactShadows
            position={[0, 0.001, 0]}
            scale={9}
            opacity={0.55}
            blur={2.6}
            far={4}
            resolution={1024}
            color="#000000"
          />
          {/* Glossy studio floor that catches the environment reflections. */}
          <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
            <planeGeometry args={[60, 60]} />
            <meshStandardMaterial
              color="#0c0c0e"
              roughness={0.55}
              metalness={0.35}
              envMapIntensity={0.4}
            />
          </mesh>
        </Suspense>
        <CameraRig />
        <RendererBridge />
      </Canvas>
      <Loader />
    </div>
  )
}
