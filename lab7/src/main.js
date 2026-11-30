import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc)

const camera = new THREE.PerspectiveCamera(
    60,
    innerWidth / innerHeight,
    0.1,
    100
)
camera.position.set(0, 5, 9)
camera.lookAt(0, 0, 0)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)

// Floor and lights
scene.add(new THREE.GridHelper(20, 20))
scene.add(new THREE.AmbientLight(0xffffff, 0.5))

const sun = new THREE.DirectionalLight(0xffffff, 2.5)
sun.position.set(4, 6, 5)
scene.add(sun)

// Different object shapes
const pickables = []

const colors = [0xff5733, 0x33ff57, 0x3357ff, 0xf333ff]

const geometries = [
    new THREE.ConeGeometry(0.5, 1, 32),
    new THREE.CylinderGeometry(0.5, 0.5, 1, 32),
    new THREE.TorusGeometry(0.35, 0.15, 16, 32),
    new THREE.SphereGeometry(0.5, 32, 16)
]

for (let i = 0; i < geometries.length; i++) {
    const material = new THREE.MeshStandardMaterial({
        color: colors[i]
    })
    const mesh = new THREE.Mesh(geometries[i], material)

    mesh.position.set(-4 + i * 3, 0.5, 0)
    scene.add(mesh)
    pickables.push(mesh)
}

// Convert pointer coordinates to NDC
const pointer = new THREE.Vector2()

function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect()
    const px = event.clientX - rect.left
    const py = event.clientY - rect.top

    pointer.x = (2 * px) / rect.width - 1
    pointer.y = 1 - (2 * py) / rect.height

    return pointer
}

let selected = null
let dragging = false

const rayCaster = new THREE.Raycaster()
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const intersection = new THREE.Vector3()

// Select and highlight an object
renderer.domElement.addEventListener('pointerdown', (event) => {
    updatePointer(event)
    rayCaster.setFromCamera(pointer, camera)

    const hits = rayCaster.intersectObjects(pickables)

    if (selected) {
        selected.material.emissive.setHex(0x000000)
    }

    selected = hits.length > 0 ? hits[0].object : null

    if (selected) {
        selected.material.emissive.setHex(0x882200)
        dragging = true
        control.enabled = false
        renderer.domElement.setPointerCapture(event.pointerId)
    }
}, true)

// Drag across the floor
renderer.domElement.addEventListener('pointermove', (event) => {
    if (!dragging || !selected) {
        return
    }

    updatePointer(event)
    rayCaster.setFromCamera(pointer, camera)

    if (rayCaster.ray.intersectPlane(plane, intersection)) {
        selected.position.x = intersection.x
        selected.position.z = intersection.z
    }
})

// Restore camera controls after dragging
function stopDragging() {
    dragging = false
    control.enabled = true
}

renderer.domElement.addEventListener('pointerup', stopDragging)
renderer.domElement.addEventListener('pointercancel', stopDragging)

// Save original positions and scales
const positions = pickables.map((obj) => obj.position.clone())
const scales = pickables.map((obj) => obj.scale.clone())

const settings = {
    background: '#cccccc',
    reset() {
        for (let i = 0; i < pickables.length; i++) {
            pickables[i].position.copy(positions[i])
            pickables[i].scale.copy(scales[i])
        }
    }
}

// Reset objects and change the background
const gui = new GUI()
gui.add(settings, 'reset').name('Reset Positions and Scales')

gui.addColor(settings, 'background')
    .name('Background Color')
    .onChange((color) => {
        scene.background.set(color)
    })

function animate() {
    requestAnimationFrame(animate)
    control.update()
    renderer.render(scene, camera)
}
animate()