import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'

// Scene
const scene = new THREE.Scene()
scene.background = new THREE.Color('#bcb3a3')

const camera = new THREE.PerspectiveCamera(
  52, innerWidth / innerHeight, 0.1, 60
)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.95
document.querySelector('#app').appendChild(renderer.domElement)

const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.minDistance = 0.5
controls.maxDistance = 16
controls.maxPolarAngle = Math.PI / 2 - 0.02

function resetCamera() {
  camera.position.set(7, 5.5, 8)
  controls.target.set(0, 0.8, 0)
  controls.update()
}


resetCamera()

// Softer lighting

const hemisphere = new THREE.HemisphereLight(
  '#f4e5ce', '#77674f', 1.05
)
scene.add(hemisphere)

function directional(color, intensity, position, shadows = false) {
  const light = new THREE.DirectionalLight(color, intensity)
  light.position.set(...position)
  light.castShadow = shadows

  if (shadows) {
    light.shadow.mapSize.set(2048, 2048)
    Object.assign(light.shadow.camera, {
      left: -5, right: 5, top: 5, bottom: -5,
      near: 0.5, far: 20
    })
    light.shadow.normalBias = 0.035
  }

  scene.add(light)
  return light
}

directional('#ffe0b1', 1.35, [-3, 6, -4], true)
directional('#eee5d7', 0.65, [4, 4, 5])
directional('#ffe6c6', 0.4, [-4, 3, 3])

const ceilingLights = new THREE.Group()
scene.add(ceilingLights)

for (const x of [-1.8, 1.8]) {
  for (const z of [-1.5, 1.5]) {
    const light = new THREE.PointLight('#ffd8ac', 5, 9, 2)
    light.position.set(x, 2.65, z)
    ceilingLights.add(light)
  }
}

// Room
const room = new THREE.Group()
scene.add(room)

const wallMaterial = new THREE.MeshStandardMaterial({
  color: '#85836b',
  roughness: 0.98
})

const trimMaterial = new THREE.MeshStandardMaterial({
  color: '#c7bba3',
  roughness: 0.8
})

function box(w, h, d, material, x, y, z, parent = room) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  )
  mesh.position.set(x, y, z)
  mesh.receiveShadow = true
  mesh.castShadow = true
  parent.add(mesh)
  return mesh
}

// Single textured floor: no overlapping floorboards
function woodTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const ctx = canvas.getContext('2d')
  let seed = 12

  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let row = 0; row < 20; row++) {
    const height = 1024 / 20
    const offset = row % 2 ? 128 : 0

    for (let column = -1; column < 5; column++) {
      const x = column * 256 + offset
      const y = row * height

      ctx.fillStyle = `hsl(25, 29%, ${24 + random() * 7}%)`
      ctx.fillRect(x, y, 256, height)

      for (let line = 0; line < 18; line++) {
        ctx.fillStyle = `rgba(20,10,4,${random() * 0.14})`
        ctx.fillRect(x, y + random() * height, 256, 0.5)
      }

      ctx.strokeStyle = 'rgba(15,8,3,0.4)'
      ctx.lineWidth = 1
      ctx.strokeRect(x, y, 256, height)
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = Math.min(
    8, renderer.capabilities.getMaxAnisotropy()
  )
  return texture
}

const floorMaterial = new THREE.MeshStandardMaterial({
  map: woodTexture(),
  roughness: 0.85
})

const floor = box(7, 0.14, 6, floorMaterial, 0, -0.07, 0)
floor.castShadow = false

// Walls and large window
box(0.12, 2.9, 6, wallMaterial, -3.56, 1.45, 0)
// Centred window with a brown frame.
const windowFrame = new THREE.MeshStandardMaterial({
  color: '#62412c', roughness: 0.85
})
for (const x of [-2.875, 2.875]) {
  box(1.25, 2.9, 0.12, wallMaterial, x, 1.45, -3.06)
}
for (const y of [0.15, 2.75]) {
  box(4.5, 0.3, 0.12, wallMaterial, 0, y, -3.06)
}
for (const y of [0.3, 2.6]) {
  box(4.58, 0.08, 0.18, windowFrame, 0, y, -3)
}
for (const x of [-2.25, 2.25]) {
  box(0.08, 2.22, 0.18, windowFrame, x, 1.45, -3)
}
for (const x of [-0.75, 0.75]) {
  box(0.05, 2.22, 0.16, windowFrame, x, 1.45, -3)
}
box(4.42, 0.05, 0.16, windowFrame, 0, 1.45, -2.995)

const outside = new THREE.Mesh(
  new THREE.PlaneGeometry(4.5, 2.3),
  new THREE.MeshBasicMaterial({ color: '#becbca' })
)
outside.position.set(0, 1.45, -3.15)
room.add(outside)

box(0.035, 0.1, 6, trimMaterial, -3.48, 0.05, 0)
box(7, 0.1, 0.035, trimMaterial, 0, 0.05, -2.98)

// Arched ceiling
// A shallow circular barrel vault spans the room width.
// Surface normals face inward/downward, so it is visible
// from inside while the overhead view remains unobstructed.
const ceiling = new THREE.Group()
room.add(ceiling)

const ceilingMaterial = new THREE.MeshStandardMaterial({
  color: '#b5a58a',
  roughness: 0.98,
  side: THREE.FrontSide
})

const halfWidth = 3.5
const rise = 1.05
const springHeight = 2.9
const radius = (halfWidth ** 2 + rise ** 2) / (2 * rise)
const circleCentre = springHeight + rise - radius
const maxAngle = Math.asin(halfWidth / radius)
const segments = 64

function archHeight(x) {
  return circleCentre + Math.sqrt(radius ** 2 - x ** 2)
}

const positions = []
const indices = []

for (let i = 0; i <= segments; i++) {
  const angle = -maxAngle + (i / segments) * maxAngle * 2
  const x = radius * Math.sin(angle)
  const y = circleCentre + radius * Math.cos(angle)
  positions.push(x, y, -3, x, y, 3)
}

for (let i = 0; i < segments; i++) {
  const a = i * 2
  indices.push(a, a + 2, a + 1)
  indices.push(a + 2, a + 3, a + 1)
}


const archGeometry = new THREE.BufferGeometry()
archGeometry.setAttribute(
  'position', new THREE.Float32BufferAttribute(positions, 3)
)
archGeometry.setIndex(indices)
archGeometry.computeVertexNormals()

const arch = new THREE.Mesh(archGeometry, ceilingMaterial)
// No ceiling shadow: maintains the intended cutaway lighting.
arch.castShadow = false
arch.receiveShadow = true
ceiling.add(arch)

// Back wall infill beneath the arch
const backShape = new THREE.Shape()
backShape.moveTo(-halfWidth, springHeight)

for (let i = 1; i <= segments; i++) {
  const x = -halfWidth + (i / segments) * halfWidth * 2
  backShape.lineTo(x, archHeight(x))
}

backShape.lineTo(halfWidth, springHeight)
backShape.closePath()

const infill = new THREE.Mesh(
  new THREE.ShapeGeometry(backShape),
  wallMaterial
)
infill.position.z = -3.055
room.add(infill)


// Load each model once and clone it for objects that share the same file.
const loader = new GLTFLoader()
const draco = new DRACOLoader()
draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/')
loader.setDRACOLoader(draco)
loader.setMeshoptDecoder(MeshoptDecoder)
const models = new Map()

async function addModel(name, file, position, size, scale, angles, axis = 'width', rug = false) {
  if (!models.has(file)) {
    models.set(file, loader.loadAsync(import.meta.env.BASE_URL + 'models/' + file))
  }

  const { scene: source } = await models.get(file)
  const model = clone(source)
  const orientation = new THREE.Group()
  orientation.add(model)

  model.traverse(child => {
    if (child.isLight) child.visible = false
    if (!child.isMesh) return
    child.castShadow = !rug
    child.receiveShadow = true
    if (rug) {
      const doubleSided = material => {
        const copy = material.clone()
        copy.side = THREE.DoubleSide
        return copy
      }
      child.material = Array.isArray(child.material)
        ? child.material.map(doubleSided)
        : doubleSided(child.material)
    }
  })

  if (rug) {
    const dimensions = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3())
    if (dimensions.z <= dimensions.x && dimensions.z < dimensions.y) {
      orientation.rotation.x = -Math.PI / 2
    } else if (dimensions.x < dimensions.y && dimensions.x < dimensions.z) {
      orientation.rotation.z = Math.PI / 2
    }
  }

  orientation.updateWorldMatrix(true, true)
  const dimensions = new THREE.Box3().setFromObject(orientation).getSize(new THREE.Vector3())
  const originalSize = axis === 'y' ? dimensions.y : Math.max(dimensions.x, dimensions.z)
  if (!(originalSize > 0)) throw new Error('Invalid dimensions for ' + file)

  const object = new THREE.Group()
  object.name = name
  object.add(orientation)
  object.scale.setScalar(size * scale / originalSize)
  object.rotation.set(...angles.map(angle => THREE.MathUtils.degToRad(angle)))
  object.updateWorldMatrix(true, true)

  const bounds = new THREE.Box3().setFromObject(object)
  const centre = bounds.getCenter(new THREE.Vector3())
  const [x, y, z] = position
  object.position.set(x - centre.x, y - bounds.min.y, z - centre.z)
  scene.add(object)
}

const failedModels = new Set()
function place(...args) {
  addModel(...args).catch(error => {
    failedModels.add(args[1])
    document.querySelector('#status').textContent =
      'Could not load: ' + [...failedModels].join(', ')
    console.error(error)
  })
}

// Dining table and four chairs. Positions are in metres and angles in degrees.
place("Dining table", "table1.glb", [1.6, 0, 1.15], 1.81, 1.02, [0, 0, 0])
place("Chair 1", "chair1.glb", [1.1, 0, 0.35], 0.85, 1, [0, 0, 0], "y")
place("Chair 2", "chair1.glb", [2.1, 0, 0.35], 0.85, 1, [0, 0, 0], "y")
place("Chair 3", "chair1.glb", [1.1, 0, 1.95], 0.85, 1, [0, 180, 0], "y")
place("Chair 4", "chair1.glb", [2.1, 0, 1.95], 0.85, 1, [0, 180, 0], "y")

// Living area and decorations
place("Sofa", "sofa2.glb", [-2.02, 0, -0.75], 2.3, 1.6, [0, 90, 0])
place("Coffee table", "coffeetable2.glb", [-1.42, 0, -0.75], 1.05, 1.05, [0, 0, 0])
place("Living rug", "rug4.glb", [-1.35, 0, -0.41], 3.24, 1.63, [0, 90, 0], "width", true)
place("Armchair", "armchair1.glb", [-2.29, 0, 2.31], 0.85, 1.3, [0, 118, 0])
place("Pendant", "light1.glb", [1.6, 2, 1.15], 0.55, 1, [0, 0, 0])
place("Plant", "plant4.glb", [1.61, 0.57, 1.15], 1.4, 0.29, [0, 0, 0], "y")
place("Second plant", "plant1.glb", [3.1, 0, -2.77], 0.6, 3, [0, 0, -2], "y")
place("Pillow 1", "pillow3.glb", [-2.7, 0.46, -1.2], 0.4, 1.74, [0, 90, 0])
place("Pillow 2", "pillow3.glb", [-2.56, 0.5, 0.17], 0.4, 1.69, [0, 104, 0])
place("Mirror", "mirror2.glb", [-3.45, 0.92, 2.19], 1, 1, [0, 90, 0], "y")
place("Shelf", "shelf2.glb", [-3.3, 0, -1.85], 1, 2.27, [0, 90, 0])
place("Decor copy", "tray.glb", [-3.24, 0.92, 2.65], 0.25, 2, [0, -4, 0])
place("Shelf copy", "shelf2.glb", [-3.3, 0, 0.29], 1, 2.27, [0, 90, 0])
place("Desk", "desk1.glb", [-3.1, 0, 2.19], 1.25, 1.27, [0, 90, 0])
place("Pillow 1 copy", "pillow3.glb", [-2.56, 0.46, -1], 0.4, 1.13, [0, 90, 0])

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(innerWidth, innerHeight)
})

renderer.setAnimationLoop(() => {
  controls.update()
  renderer.render(scene, camera)
})
