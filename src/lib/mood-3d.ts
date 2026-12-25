import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { getMood } from '@/lib/hooks/useMood'

// Loaded on demand by the 3D components so three.js stays out of the first load.

type Shape = {
  lobe5: number // five wide arms
  lobe8: number // eight soft petals
  noise: number // organic swelling
  noiseFreq: number
  spike: number
  cube: number
  drop: number // pulls the top into a point
  squash: number
  speed: number
  roughness: number
}

const BASE: Shape = {
  lobe5: 0, lobe8: 0, noise: 0, noiseFreq: 1, spike: 0, cube: 0, drop: 0, squash: 0, speed: 0.4, roughness: 0.16,
}

const SHAPES: Record<string, Shape> = {
  happy: { ...BASE, lobe8: 0.11, noise: 0.02, speed: 0.5 },
  excited: { ...BASE, lobe5: 0.26, noise: 0.05, noiseFreq: 1.4, speed: 1.3, roughness: 0.12 },
  calm: { ...BASE, noise: 0.07, noiseFreq: 0.8, squash: 0.26, speed: 0.3, roughness: 0.08 },
  sad: { ...BASE, drop: 1, noise: 0.03, speed: 0.5, roughness: 0.05 },
  angry: { ...BASE, spike: 0.62, noise: 0.02, noiseFreq: 2, speed: 1.2, roughness: 0.24 },
  stressed: { ...BASE, noise: 0.17, noiseFreq: 1.55, speed: 1.3, roughness: 0.2 },
  tired: { ...BASE, noise: 0.13, noiseFreq: 1.1, squash: 0.38, speed: 0.2, roughness: 0.38 },
  neutral: { ...BASE, cube: 1, speed: 0.2, roughness: 0.3 },
}
const SHAPE_KEYS = Object.keys(BASE) as (keyof Shape)[]

const shapeOf = (type: string) => SHAPES[type] ?? SHAPES.neutral

const NOISE = /* glsl */ `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+2.0*C.xxx;
  vec3 x3=x0-1.0+3.0*C.xxx;
  i=mod(i,289.0);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  vec3 ns=(1.0/7.0)*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=1.79284291400159-0.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`

const FORM = /* glsl */ `
uniform float uTime, uEnergy, uPulse;
uniform float uLobe5, uLobe8, uNoise, uNoiseFreq, uSpike, uCube, uDrop, uSquash;
varying vec3 vDir;
${NOISE}
// Spikes sit on an even spiral over the sphere.
float spikes(vec3 n){
  float sum=0.0;
  for(int i=0;i<34;i++){
    float y=1.0-(float(i)+0.5)/17.0;
    float a=2.39996323*float(i);
    float r=sqrt(1.0-y*y);
    sum+=exp(-acos(clamp(dot(n,vec3(cos(a)*r,y,sin(a)*r)),-1.0,1.0))*9.0);
  }
  return sum; // summing keeps the valleys between spikes smooth
}
vec3 form(vec3 n){
  float ring=1.0-n.z*n.z;
  float angle=atan(n.x,n.y);
  float r=1.0;
  r+=uLobe5*cos(5.0*angle)*ring;
  r+=uLobe8*cos(8.0*angle)*ring;
  r+=uNoise*uEnergy*snoise(n*uNoiseFreq+vec3(0.0,uTime*0.6,uTime*0.35));
  if(uSpike>0.001) r+=uSpike*uEnergy*spikes(n)-uSpike*0.25;
  r+=uPulse*0.16*sin(n.y*7.0-uPulse*12.0);
  vec3 q=n*n*n*n;
  r*=mix(1.0,0.84/pow(q.x+q.y+q.z,0.25),uCube);
  vec3 p=n*r;
  float up=smoothstep(-0.35,1.0,n.y);
  p.xz*=1.0-uDrop*0.78*up*up;
  p.y+=uDrop*(0.42*up*up-0.17);
  p.xz*=1.0+uSquash*0.35;
  p.y*=1.0-uSquash;
  p.z*=1.0-clamp(uLobe5*1.3+uLobe8*1.8,0.0,0.45);
  return p;
}`

type MoodUniforms = Record<string, THREE.IUniform>
const uniformName = (key: string) => `u${key[0].toUpperCase()}${key.slice(1)}`

function createMaterial(type: string) {
  const mood = getMood(type)
  const shape = shapeOf(type)
  const uniforms: MoodUniforms = {
    uTime: { value: 0 },
    uEnergy: { value: 1 },
    uPulse: { value: 0 },
    uColor: { value: new THREE.Color(mood.color) },
    uAccent: { value: new THREE.Color(mood.accent) },
  }
  for (const key of SHAPE_KEYS) {
    if (key !== 'speed' && key !== 'roughness') uniforms[uniformName(key)] = { value: shape[key] }
  }
  const material = new THREE.MeshPhysicalMaterial({
    roughness: shape.roughness,
    metalness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    iridescence: 0.55,
    iridescenceIOR: 1.35,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${FORM}`)
      .replace('#include <beginnormal_vertex>', /* glsl */ `
        vec3 dir=normalize(position);
        vec3 side=normalize(abs(dir.y)<0.99?cross(dir,vec3(0.0,1.0,0.0)):cross(dir,vec3(1.0,0.0,0.0)));
        vec3 over=cross(dir,side);
        vec3 formed=form(dir);
        vec3 fs=form(normalize(dir+side*0.012));
        vec3 fo=form(normalize(dir+over*0.012));
        vec3 objectNormal=normalize(cross(fs-formed,fo-formed));
        if(dot(objectNormal,dir)<0.0) objectNormal=-objectNormal;
        vDir=dir;`)
      .replace('#include <begin_vertex>', 'vec3 transformed=formed;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uColor, uAccent;\nvarying vec3 vDir;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb=mix(uColor,uAccent,smoothstep(-0.1,1.25,dot(vDir,normalize(vec3(-0.5,0.8,0.35)))));')
  }
  return { material, uniforms }
}

function createStage(canvas: HTMLCanvasElement, options: THREE.WebGLRendererParameters = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, ...options })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.toneMapping = THREE.NeutralToneMapping
  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, 0.03)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.75
  room.dispose()
  pmrem.dispose()
  const key = new THREE.DirectionalLight('#ffffff', 2.2)
  key.position.set(-3, 6, 5)
  scene.add(key)
  return {
    renderer,
    scene,
    key,
    dispose() {
      environment.dispose()
      renderer.dispose()
    },
  }
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// Runs draw() every frame while the canvas is on screen.
function runWhileVisible(canvas: HTMLCanvasElement, draw: (dt: number) => void) {
  let frame = 0
  let last = 0
  const tick = (now: number) => {
    draw(Math.min(0.05, (now - last) / 1000))
    last = now
    frame = requestAnimationFrame(tick)
  }
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  })
  observer.observe(canvas)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
  }
}

export type Orb = { setMood: (type: string) => void; setEnergy: (energy: number) => void; pulse: () => void; dispose: () => void }

// One large form that morphs between moods and leans toward the pointer.
export function createOrb(canvas: HTMLCanvasElement, initialType: string): Orb {
  const stage = createStage(canvas)
  const still = reducedMotion()
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30)
  camera.position.z = 6.6
  const { material, uniforms } = createMaterial(initialType)
  const geometry = new THREE.SphereGeometry(1, 192, 144)
  const mesh = new THREE.Mesh(geometry, material)
  stage.scene.add(mesh)
  const rim = new THREE.DirectionalLight(getMood(initialType).accent, 5)
  rim.position.set(4, -1.5, -3)
  stage.scene.add(rim)

  let shape = shapeOf(initialType)
  const color = new THREE.Color(getMood(initialType).color)
  const accent = new THREE.Color(getMood(initialType).accent)
  let speed = shape.speed
  let energy = 1
  let spin = 0
  const lean = { x: 0, y: 0 }

  const draw = (dt: number) => {
    const ease = still ? 1 : 1 - Math.exp(-dt * 5)
    for (const key of SHAPE_KEYS) {
      if (key === 'speed') speed += (shape.speed - speed) * ease
      else if (key === 'roughness') material.roughness += (shape.roughness - material.roughness) * ease
      else {
        const uniform = uniforms[uniformName(key)]
        uniform.value += (shape[key] - uniform.value) * ease
      }
    }
    uniforms.uColor.value.lerp(color, ease)
    uniforms.uAccent.value.lerp(accent, ease)
    rim.color.lerp(accent, ease)
    uniforms.uEnergy.value += (energy - uniforms.uEnergy.value) * ease
    uniforms.uPulse.value *= Math.exp(-dt * 2.6)
    if (!still) {
      uniforms.uTime.value += dt * speed * energy
      spin += dt * (0.35 + speed * 0.3)
    }
    mesh.rotation.y += (Math.sin(spin) * 0.45 + lean.x * 0.6 - mesh.rotation.y) * ease
    mesh.rotation.x += (Math.cos(spin * 0.8) * 0.12 + lean.y * 0.45 - mesh.rotation.x) * ease
    mesh.rotation.z = Math.sin(spin * 0.6) * 0.1
    mesh.position.y = Math.sin(spin * 1.3) * 0.05
    mesh.scale.setScalar(1 + uniforms.uPulse.value * 0.12)
    stage.renderer.render(stage.scene, camera)
  }
  const redraw = () => still && draw(0)

  const resize = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    stage.renderer.setSize(clientWidth, clientHeight, false)
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    draw(0)
  })
  resize.observe(canvas)

  const onMove = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    lean.x = THREE.MathUtils.clamp((e.clientX - box.left - box.width / 2) / (innerWidth / 2), -1, 1)
    lean.y = THREE.MathUtils.clamp((e.clientY - box.top - box.height / 2) / (innerHeight / 2), -1, 1)
  }
  if (!still) addEventListener('pointermove', onMove, { passive: true })
  const stop = still ? () => {} : runWhileVisible(canvas, draw)

  return {
    setMood(type) {
      shape = shapeOf(type)
      color.set(getMood(type).color)
      accent.set(getMood(type).accent)
      redraw()
    },
    setEnergy(value) {
      energy = value
      redraw()
    },
    pulse() {
      if (!still) uniforms.uPulse.value = 1
    },
    dispose() {
      stop()
      resize.disconnect()
      removeEventListener('pointermove', onMove)
      geometry.dispose()
      material.dispose()
      stage.dispose()
    },
  }
}

export type FieldItem = { id: string; type: string }
export type Field = { setItems: (items: FieldItem[]) => void; dispose: () => void }

type Body = { mesh: THREE.Mesh; type: string; p: THREE.Vector3; v: THREE.Vector3; held: boolean }

const UNIT = 50 // CSS pixels per world unit
const RADIUS = 0.84
const DEPTH = 1.1
const GRAVITY = 26
const BOUNCE = 0.35
const STEP = 1 / 120

// Forms that fall into the frame, pile up in depth and can be thrown.
export function createField(canvas: HTMLCanvasElement, onSelect?: (type: string) => void): Field {
  const stage = createStage(canvas)
  const still = reducedMotion()
  stage.renderer.shadowMap.enabled = true
  stage.renderer.shadowMap.type = THREE.PCFSoftShadowMap
  stage.key.castShadow = true
  stage.key.shadow.mapSize.set(2048, 1024)
  stage.key.shadow.radius = 6
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100)
  const geometry = new THREE.SphereGeometry(1, 72, 54)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 14), new THREE.ShadowMaterial({ opacity: 0.45 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  stage.scene.add(floor)

  const materials = new Map<string, ReturnType<typeof createMaterial>>()
  const bodies = new Map<string, Body>()
  let halfWidth = 5
  let ground = -3
  let ready = false
  let pending: FieldItem[] = []

  const materialFor = (type: string) => {
    let entry = materials.get(type)
    if (!entry) materials.set(type, (entry = createMaterial(type)))
    return entry.material
  }

  const delta = new THREE.Vector3()
  const simulate = () => {
    const list = [...bodies.values()]
    for (const b of list) {
      if (b.held) continue
      b.v.y -= GRAVITY * STEP
      b.p.addScaledVector(b.v, STEP)
    }
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i]
        const b = list[j]
        delta.subVectors(b.p, a.p)
        const distance = delta.length() || 0.001
        const overlap = RADIUS * 2 - distance
        if (overlap <= 0) continue
        delta.divideScalar(distance)
        const shareA = a.held ? 0 : b.held ? 1 : 0.5
        a.p.addScaledVector(delta, -overlap * shareA)
        b.p.addScaledVector(delta, overlap * (1 - shareA))
        const approach = b.v.dot(delta) - a.v.dot(delta)
        if (approach >= 0) continue
        const impulse = approach * (approach < -2 ? 1 + BOUNCE : 1)
        a.v.addScaledVector(delta, impulse * shareA)
        b.v.addScaledVector(delta, -impulse * (1 - shareA))
      }
    }
    const right = Math.max(0, halfWidth - RADIUS)
    for (const b of list) {
      if (Math.abs(b.p.x) > right) {
        b.p.x = Math.sign(b.p.x) * right
        b.v.x *= -BOUNCE
      }
      if (Math.abs(b.p.z) > DEPTH) {
        b.p.z = Math.sign(b.p.z) * DEPTH
        b.v.z *= -BOUNCE
      }
      if (b.p.y < ground + RADIUS) {
        b.p.y = ground + RADIUS
        b.v.y = b.v.y < -2 ? -b.v.y * BOUNCE : 0
        b.v.x *= 0.982
        b.v.z *= 0.982
      }
      b.v.multiplyScalar(0.999)
    }
  }

  const axis = new THREE.Vector3()
  const turn = new THREE.Quaternion()
  let carry = 0
  let quiet = 0
  const draw = (dt: number) => {
    carry += dt
    while (carry >= STEP) {
      simulate()
      carry -= STEP
    }
    let moving = false
    for (const b of bodies.values()) {
      const speed = Math.hypot(b.v.x, b.v.z)
      if (b.held || b.v.length() > 0.5) moving = true
      if (speed > 0.05) {
        axis.set(b.v.z, 0, -b.v.x).divideScalar(speed)
        b.mesh.quaternion.premultiply(turn.setFromAxisAngle(axis, (speed * dt) / RADIUS))
      }
      b.mesh.position.copy(b.p)
    }
    quiet = moving ? 0 : quiet + dt
    if (quiet > 1 && !still) return // settled, keep the last frame
    stage.renderer.render(stage.scene, camera)
  }

  const sync = () => {
    const ids = new Set(pending.map((item) => item.id))
    for (const [id, body] of bodies) {
      if (ids.has(id)) continue
      stage.scene.remove(body.mesh)
      bodies.delete(id)
    }
    let dropped = 0
    for (const { id, type } of pending) {
      if (bodies.has(id)) continue
      const mesh = new THREE.Mesh(geometry, materialFor(type))
      mesh.scale.setScalar(RADIUS * 0.96)
      mesh.castShadow = true
      mesh.rotation.set(Math.random() * 0.6 - 0.3, Math.random() * 0.8 - 0.4, Math.random() * 0.8 - 0.4)
      const body: Body = {
        mesh,
        type,
        held: false,
        p: new THREE.Vector3((Math.random() * 2 - 1) * Math.max(0, halfWidth - RADIUS), -ground + 1 + dropped * 1.1, Math.random() * DEPTH * 2 - DEPTH),
        v: new THREE.Vector3(Math.random() * 3 - 1.5, 0, 0),
      }
      mesh.position.copy(body.p)
      stage.scene.add(mesh)
      bodies.set(id, body)
      dropped += 1
    }
    quiet = 0
    if (still) {
      for (let i = 0; i < 900; i++) simulate()
      draw(0)
    }
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    stage.renderer.setSize(clientWidth, clientHeight, false)
    const viewHeight = clientHeight / UNIT
    halfWidth = clientWidth / UNIT / 2
    ground = -viewHeight / 2 + 0.35
    floor.position.y = ground
    camera.aspect = clientWidth / clientHeight
    camera.position.set(0, 1.6, viewHeight / 2 / Math.tan(THREE.MathUtils.degToRad(12)))
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    const shadow = stage.key.shadow.camera
    shadow.left = -halfWidth - 3
    shadow.right = halfWidth + 3
    shadow.top = viewHeight / 2 + 3
    shadow.bottom = -viewHeight / 2 - 3
    shadow.updateProjectionMatrix()
    if (!ready) {
      ready = true
      sync()
    }
    quiet = 0
    draw(0)
  })
  resize.observe(canvas)

  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const sphere = new THREE.Sphere(new THREE.Vector3(), RADIUS)
  const hit = new THREE.Vector3()
  const aim = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2)
    ray.setFromCamera(pointer, camera)
  }
  const pick = () => {
    let nearest: Body | null = null
    let distance = Infinity
    for (const b of bodies.values()) {
      sphere.center.copy(b.p)
      if (!ray.ray.intersectSphere(sphere, hit)) continue
      const d = hit.distanceTo(ray.ray.origin)
      if (d < distance) {
        distance = d
        nearest = b
      }
    }
    return nearest
  }

  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1))
  let drag: { body: Body; offset: THREE.Vector3; time: number; x: number; y: number; moved: boolean } | null = null
  const onDown = (e: PointerEvent) => {
    aim(e)
    const body = pick()
    if (!body) return
    plane.constant = -body.p.z
    if (!ray.ray.intersectPlane(plane, hit)) return
    body.held = !still
    body.v.set(0, 0, 0)
    drag = { body, offset: body.p.clone().sub(hit), time: e.timeStamp, x: e.clientX, y: e.clientY, moved: false }
    quiet = 0
  }
  const onMove = (e: PointerEvent) => {
    if (drag) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true
      if (still) return
      aim(e)
      if (!ray.ray.intersectPlane(plane, hit)) return
      hit.add(drag.offset)
      const dt = Math.max(0.008, (e.timeStamp - drag.time) / 1000)
      drag.body.v.lerp(delta.subVectors(hit, drag.body.p).divideScalar(dt), 0.5)
      drag.body.p.copy(hit)
      drag.time = e.timeStamp
    } else if (e.target === canvas && !still) {
      aim(e)
      const body = pick()
      canvas.style.cursor = body ? 'grab' : ''
    }
  }
  const onUp = (e: PointerEvent) => {
    if (!drag) return
    drag.body.held = false
    drag.body.v.clampLength(0, 30)
    if (!drag.moved && e.type === 'pointerup') {
      drag.body.v.y = 7
      onSelect?.(drag.body.type)
    }
    drag = null
  }
  canvas.addEventListener('pointerdown', onDown)
  addEventListener('pointermove', onMove, { passive: true })
  addEventListener('pointerup', onUp)
  addEventListener('pointercancel', onUp)
  const stop = still ? () => {} : runWhileVisible(canvas, draw)

  return {
    setItems(items) {
      pending = items
      if (ready) sync()
    },
    dispose() {
      stop()
      resize.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onUp)
      removeEventListener('pointercancel', onUp)
      geometry.dispose()
      floor.geometry.dispose()
      floor.material.dispose()
      for (const { material } of materials.values()) material.dispose()
      stage.dispose()
    },
  }
}

// Renders a mood form to a transparent image. Used to produce public/moods/*.webp.
export function renderMoodImage(type: string, size = 256): string {
  const canvas = document.createElement('canvas')
  const stage = createStage(canvas, { preserveDrawingBuffer: true })
  stage.renderer.setPixelRatio(1)
  stage.renderer.setSize(size, size, false)
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30)
  camera.position.z = 5.5
  const { material, uniforms } = createMaterial(type)
  uniforms.uTime.value = 2
  const geometry = new THREE.SphereGeometry(1, 192, 144)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.rotation.set(0.18, type === 'neutral' ? 0.55 : -0.3, 0.06)
  const rim = new THREE.DirectionalLight(getMood(type).accent, 5)
  rim.position.set(4, -1.5, -3)
  stage.scene.add(mesh, rim)
  stage.renderer.render(stage.scene, camera)
  const url = canvas.toDataURL('image/webp', 0.9)
  geometry.dispose()
  material.dispose()
  stage.dispose()
  return url
}
