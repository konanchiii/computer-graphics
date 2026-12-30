import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// Create the 3D scene
const scene = new THREE.Scene()
scene.background = new THREE.Color(0x101014)

// Configure the perspective camera to display both objects
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)
camera.position.set(0, 1, 6)

// Enable antialiasing to reduce jagged edges
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
document.body.appendChild(renderer.domElement)

// Ambient light provides uniform illumination across the scene
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
scene.add(ambientLight)

// Directional light creates shading and gives objects depth
const directionalLight = new THREE.DirectionalLight(0xffffff, 2.5)
directionalLight.position.set(5, 5, 5)
scene.add(directionalLight)

// Load the image textures for the sphere and cube
const loader = new THREE.TextureLoader()

const earthTexture = loader.load('earth.jpg')
const boxTexture = loader.load('boxTexture.jpg')

// Color textures use the sRGB color space
earthTexture.colorSpace = THREE.SRGBColorSpace
boxTexture.colorSpace = THREE.SRGBColorSpace

// Improve texture clarity when viewed from an angle
const maxAnisotropy = renderer.capabilities.getMaxAnisotropy()

earthTexture.anisotropy = maxAnisotropy
boxTexture.anisotropy = maxAnisotropy

// Apply the Earth texture to a sphere
const earthGeometry = new THREE.SphereGeometry(1.5, 64, 64)

const earthMaterial = new THREE.MeshStandardMaterial({
  map: earthTexture,
  roughness: 0.8,
  metalness: 0
})

const earth = new THREE.Mesh(earthGeometry, earthMaterial)

// Position the Earth on the left side
earth.position.x = -1.5
scene.add(earth)

// Apply the box texture to all six faces of a cube
const cubeGeometry = new THREE.BoxGeometry(1.7, 1.7, 1.7)

const cubeMaterial = new THREE.MeshStandardMaterial({
  map: boxTexture,
  roughness: 0.7,
  metalness: 0
})

const cube = new THREE.Mesh(cubeGeometry, cubeMaterial)

// Position and rotate the cube to make multiple faces visible
cube.position.x = 1.8
cube.rotation.set(0.2, -0.5, 0)
scene.add(cube)

// Allow the user to rotate, zoom and pan the camera
const controls = new OrbitControls(camera, renderer.domElement)

controls.enableDamping = true
controls.dampingFactor = 0.05
controls.minDistance = 2
controls.maxDistance = 15

// Adjust the initial camera distance for narrower screens
if (camera.aspect < 1.2) {
  camera.position.z = 7 / camera.aspect
  controls.maxDistance = Math.max(15, camera.position.z + 5)
}

// Update the camera and renderer when the window is resized
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()

  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

// Render the scene continuously and animate the Earth's rotation
function animate() {
  requestAnimationFrame(animate)

  earth.rotation.y += 0.005

  controls.update()
  renderer.render(scene, camera)
}

animate()