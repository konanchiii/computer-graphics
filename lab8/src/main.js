import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc)

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.5,
    100
)
camera.position.set(0, 4, 10)

// Change false to true for the logarithmic depth test
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    logarithmicDepthBuffer: false
})
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)

// Lights and grid
scene.add(new THREE.AmbientLight(0xffffff, 0.5))

const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
directionalLight.position.set(5, 8, 4)
scene.add(directionalLight)

scene.add(new THREE.GridHelper(40, 40))

// Four objects at increasing depths
const colors = [0xe8431c, 0x1e40ff, 0xf5c518, 0x3ecf8e]

for (let i = 0; i < 4; i++) {
    const cube = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.5, 1.5),
        new THREE.MeshStandardMaterial({ color: colors[i] })
    )

    cube.position.set(-3 + i * 2, 0.75, -i * 3)
    scene.add(cube)
}

// Almost overlapping planes for testing z-fighting
const planeA = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshStandardMaterial({
        color: 0xff0000,
        side: THREE.DoubleSide
    })
)

const planeB = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshStandardMaterial({
        color: 0x0000ff,
        side: THREE.DoubleSide
    })
)

planeA.position.set(0, 3, -8)
planeB.position.set(0, 3, -8.001)
scene.add(planeA, planeB)

// Display depth as brightness
const depthMaterial = new THREE.MeshDepthMaterial({
    side: THREE.DoubleSide
})
scene.overrideMaterial = depthMaterial

const settings = {
    near: camera.near,
    far: camera.far,
    depth: true
}

// Update the camera clipping distances
function apply() {
    camera.near = settings.near
    camera.far = settings.far
    camera.updateProjectionMatrix()
}

// Live depth and clipping controls
const gui = new GUI()

gui.add(settings, 'depth')
    .name('Depth Mode')
    .onChange((value) => {
        scene.overrideMaterial = value ? depthMaterial : null
    })

gui.add(settings, 'near', 0.001, 5, 0.001)
    .onChange(apply)

gui.add(settings, 'far', 20, 10000, 10)
    .onChange(apply)

function animate() {
    requestAnimationFrame(animate)
    control.update()
    renderer.render(scene, camera)
}
animate()