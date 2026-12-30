import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// Create the 3D scene
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x101014)

// Position the camera so that three faces of the dice are visible
const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)
camera.position.set(3, 2.5, 4)

// Create the renderer with antialiasing
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

// Provide soft illumination to all faces of the dice
const ambientLight = new THREE.AmbientLight(0xffffff, 1.2)
scene.add(ambientLight)

// Create different brightness levels on each face
// to emphasize the three-dimensional shape of the dice
const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
directionalLight.position.set(4, 6, 3)
scene.add(directionalLight)

// Load the unwrapped dice texture
const loader = new THREE.TextureLoader()
const texture = loader.load('dice_unwrap.png')

texture.colorSpace = THREE.SRGBColorSpace
texture.anisotropy = renderer.capabilities.getMaxAnisotropy()

// Create the cube geometry
const geometry = new THREE.BoxGeometry(2, 2, 2)

// UV coordinates determine which part of the 2D texture
// is displayed on each face of the 3D cube.
//
// U represents the horizontal texture coordinate.
// V represents the vertical texture coordinate.
//
// The dice texture is divided into 4 columns and 3 rows.
// Each face requires 4 vertices with 2 coordinates per vertex.
//
// Small offsets prevent neighboring colors from appearing
// along the edges of the cube.

const uvs = [
  // Right face (+X) - Red, number 5
  0.255, 0.325,
  0.495, 0.325,
  0.255, 0.005,
  0.495, 0.005,

  // Left face (-X) - Pink, number 2
  0.505, 0.660,
  0.745, 0.660,
  0.505, 0.340,
  0.745, 0.340,

  // Top face (+Y) - Violet, number 3
  0.255, 0.660,
  0.495, 0.660,
  0.255, 0.340,
  0.495, 0.340,

  // Bottom face (-Y) - Green, number 4
  0.005, 0.660,
  0.245, 0.660,
  0.005, 0.340,
  0.245, 0.340,

  // Front face (+Z) - White, number 1
  0.755, 0.660,
  0.995, 0.660,
  0.755, 0.340,
  0.995, 0.340,

  // Back face (-Z) - Blue, number 6
  0.255, 0.995,
  0.495, 0.995,
  0.255, 0.675,
  0.495, 0.675
]

// Replace the default UV coordinates with the custom coordinates
// Each vertex receives a pair of values (U, V)
geometry.setAttribute(
  'uv',
  new THREE.Float32BufferAttribute(uvs, 2)
)

// Use a light-sensitive material to give the dice depth
const material = new THREE.MeshStandardMaterial({
  map: texture,
  roughness: 0.65,
  metalness: 0
})

// Combine the geometry and material into a dice mesh
const cube = new THREE.Mesh(geometry, material)
scene.add(cube)

// Allow the user to rotate the camera and inspect all six faces
const controls = new OrbitControls(camera, renderer.domElement)

controls.enableDamping = true
controls.dampingFactor = 0.05
controls.minDistance = 3
controls.maxDistance = 10
controls.enablePan = false

// Update the camera projection when the window is resized
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()

  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

// Continuously render the scene and update camera controls
function animate() {
  requestAnimationFrame(animate)

  controls.update()
  renderer.render(scene, camera)
}

animate()