import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// Create the 3D scene
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x101014)

// Configure the perspective camera
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)
camera.position.set(0, 0, 4.5)

// Create the renderer with smooth object edges
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

// Provide soft illumination to the entire Earth
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
scene.add(ambientLight)

// Simulate sunlight coming from one direction
const directionalLight = new THREE.DirectionalLight(0xffffff, 3)
directionalLight.position.set(5, 0, 5)
scene.add(directionalLight)

// Load the Earth's color texture and normal map
const loader = new THREE.TextureLoader()

const earthTexture = loader.load('earth.jpg')
const earthNormalTexture = loader.load('EarthNormal.png')

// Only the color texture requires sRGB color space
// The normal map stores directional data instead of visible colors
earthTexture.colorSpace = THREE.SRGBColorSpace

// Improve texture quality at different viewing angles
const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()

earthTexture.anisotropy = maxAnisotropy
earthNormalTexture.anisotropy = maxAnisotropy

// Create a sphere with enough segments for a smooth surface
const earthGeometry = new THREE.SphereGeometry(1.5, 64, 64)

// Use normal mapping to simulate surface details
// without increasing the number of geometry vertices
const earthMaterial = new THREE.MeshStandardMaterial({
  map: earthTexture,
  normalMap: earthNormalTexture,

  // Control the intensity of the surface relief
  normalScale: new THREE.Vector2(10, 10),

  // Keep the surface rough and non-metallic
  roughness: 1,
  metalness: 0.5
})

// Combine the sphere geometry with the textured material
const earth = new THREE.Mesh(earthGeometry, earthMaterial)
scene.add(earth)

// Enable interactive camera movement
const controls = new OrbitControls(camera, renderer.domElement)

controls.enableDamping = true
controls.dampingFactor = 0.05
controls.minDistance = 2
controls.maxDistance = 10
controls.enablePan = false

// Maintain the correct proportions when resizing the window
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()

  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

// Rotate the Earth to demonstrate how light interacts
// with the surface details created by the normal map
function animate() {
  requestAnimationFrame(animate)

  earth.rotation.y += 0.005

  controls.update()
  renderer.render(scene, camera)
}

animate()