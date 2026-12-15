# React Three Fiber (R3F): 3D in React projects

[R3F](https://r3f.docs.pmnd.rs/getting-started/introduction) ([repo](https://github.com/pmndrs/react-three-fiber), MIT, Poimandres) is a React renderer for Three.js: you write the scene as JSX, and the components map to Three.js objects. Use it when a React project needs real 3D (a product model, an interactive object, a spatial hero). For flat shader backgrounds, `effects/shader-background.html` or a React Bits background is lighter. ShaderGradient (`shadergradient.md`) and React Bits `ModelViewer`, `Lanyard` and `FluidGlass` are built on R3F. No `.glb` to load? Model the object with Sculta (`sculta.md`). Its export is Y-up and in metres, so frame it with drei `<Center>` or `<Bounds>`.

Notes current to R3F 9.x (December 2026). They're our summary of the official docs; read the docs for anything not covered here.

## When it earns its weight
- **Yes:** the 3D object *is* the content: a product you can turn, a configurator, a data space, an interactive brand object.
- **No:** decoration a 2D gradient, an image or a CSS effect could do. Three.js plus R3F adds roughly 150 kB+ gzipped before any models, so lazy-load the whole canvas.

## Install

```bash
npm i three @react-three/fiber         # R3F 9 pairs with React 19; R3F 8 with React 18
npm i @react-three/drei                # helpers: OrbitControls, Environment, useGLTF, Html, Text, ContactShadows, Float...
npm i -D @types/three                  # TypeScript
```

Next.js App Router: render the canvas in a client component (`'use client'`) and load it with `dynamic(() => import('./Scene'), { ssr: false })`. Vite works out of the box.

## Minimal scene

```tsx
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, ContactShadows, OrbitControls, useGLTF } from '@react-three/drei'
import { Suspense, useRef } from 'react'

function Model() {
  const { scene } = useGLTF('/model.glb')   // cached; call useGLTF.preload('/model.glb') at module level
  const ref = useRef()
  useFrame((_, delta) => { ref.current.rotation.y += delta * 0.2 })  // mutate refs, scale by delta
  return <primitive ref={ref} object={scene} />
}

export default function Scene() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1, 4], fov: 40 }} frameloop="always">
      <Suspense fallback={null}>
        <Model />
        <Environment preset="studio" />
        <ContactShadows position={[0, -1, 0]} opacity={0.4} blur={2.5} />
      </Suspense>
      <OrbitControls enablePan={false} enableZoom={false} />
    </Canvas>
  )
}
```

The `<Canvas>` fills its parent, so give the parent a size. Inside the canvas, JSX tags are Three.js classes in camelCase (`<mesh>`, `<boxGeometry args={[1,1,1]} />`, `<meshStandardMaterial color="hotpink" />`). Constructor arguments go in `args`. Props set object properties, and dashed props reach nested ones (`position-x={1}`, `material-color="red"`).

## Hooks
- `useFrame((state, delta) => {})` runs every frame. Mutate refs here, never `setState`.
- `useThree()` gives `{ gl, scene, camera, size, viewport, invalidate }`. Select a slice: `useThree(s => s.viewport)`.
- `useLoader(GLTFLoader, url)` / drei `useGLTF`, `useTexture` load assets with caching and suspend while loading.
- Events: `onClick`, `onPointerOver`, `onPointerMove`… work on meshes with raycasting built in. Call `e.stopPropagation()` to stop hits passing through to objects behind.

## Performance rules (the ones that matter)
1. **No React state in the render loop or fast events.** Mutate `ref.current` in `useFrame` and use `delta` for frame-rate independence.
2. **Don't allocate in loops.** Create `Vector3`/`Color` once (`useMemo` or module scope) and reuse them.
3. **Use `frameloop="demand"`** for scenes that only change on interaction. Call `invalidate()` when something changes. Drei controls handle this.
4. **Cap DPR:** `dpr={[1, 1.75]}`. Drei `<PerformanceMonitor>` / `<AdaptiveDpr>` can lower it under load.
5. **Reuse geometry and materials.** Use `<instancedMesh>` (or drei `<Instances>`) for many copies of one object.
6. **Hide, don't unmount:** toggle `visible` rather than mounting and unmounting heavy objects. Use `startTransition` for expensive swaps.
7. **Compress models:** `npx gltfjsx model.glb --transform` makes a typed JSX component plus a Draco/meshopt-compressed, resized GLB. Ship that version.
8. **Pause off-screen:** wrap the canvas so `frameloop` switches to `"never"` when an IntersectionObserver reports it hidden.

## Accessibility and fallbacks
- A canvas is invisible to screen readers. Put the meaning in DOM text next to it, and give the wrapper `role="img"` and an `aria-label` describing the object.
- Respect `prefers-reduced-motion`: stop auto-rotation and idle animation, and keep user-driven orbit.
- Provide a static image (a render of the model) as the Suspense fallback and for no-WebGL cases. It's also your LCP image.
- On touch, either disable `OrbitControls` rotate or confine it, so the page can still scroll past the canvas.

## Slop check
- A floating glossy blob or a torus knot with an HDRI is the 3D equivalent of an aurora gradient. The model must be *your* object.
- Lighting sells it: an environment map plus contact shadows beats extra point lights. Keep the camera FOV narrow (30–45) for product shots.
