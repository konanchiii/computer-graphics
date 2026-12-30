import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

document.body.style.margin = '0'
document.body.style.overflow = 'hidden'

const scene = new THREE.Scene()
scene.background = new THREE.Color(0xcccccc)

const camera = new THREE.PerspectiveCamera(
    55,
    innerWidth / innerHeight,
    0.1,
    100
)
camera.position.set(7, 6, 12)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(innerWidth, innerHeight)
renderer.shadowMap.enabled = true
document.body.appendChild(renderer.domElement)

const control = new OrbitControls(camera, renderer.domElement)
control.target.set(0, 1, 1)

// Floor receives shadows
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({
        color: 0x453e3e,
        side: THREE.DoubleSide
    })
)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

// Sphere, cube and torus
const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 48, 32),
    new THREE.MeshStandardMaterial({
        color: 0x4dbbc7,
        roughness: 0.35
    })
)
sphere.position.set(-3, 1.3, 0)

const cube = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2, 2),
    new THREE.MeshStandardMaterial({
        color: 0xe067d4,
        roughness: 0.5
    })
)
cube.position.set(0, 1, 0)

const torus = new THREE.Mesh(
    new THREE.TorusGeometry(0.8, 0.3, 16, 48),
    new THREE.MeshStandardMaterial({
        color: 0xdce067,
        roughness: 0.4
    })
)
torus.position.set(3, 1.1, 0)

// Same sphere geometry for comparing shading
const geo = new THREE.SphereGeometry(1, 24, 16)

const flatSphere = new THREE.Mesh(
    geo,
    new THREE.MeshPhongMaterial({
        color: 0x2f9644,
        specular: 0xffffff,
        shininess: 60,
        flatShading: true
    })
)
flatSphere.position.set(-3, 1, 4)

const lambertSphere = new THREE.Mesh(
    geo,
    new THREE.MeshLambertMaterial({
        color: 0x2f9644
    })
)
lambertSphere.position.set(0, 1, 4)

const phongSphere = new THREE.Mesh(
    geo,
    new THREE.MeshPhongMaterial({
        color: 0x2f9644,
        specular: 0xffffff,
        shininess: 60
    })
)
phongSphere.position.set(3, 1, 4)

// Objects cast and receive shadows
const objects = [
    sphere,
    cube,
    torus,
    flatSphere,
    lambertSphere,
    phongSphere
]

for (const object of objects) {
    object.castShadow = true
    object.receiveShadow = true
    scene.add(object)
}

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 2)
directionalLight.position.set(6, 9, 5)
directionalLight.castShadow = true

// Shadow coverage and bias
directionalLight.shadow.mapSize.set(1024, 1024)
directionalLight.shadow.camera.left = -10
directionalLight.shadow.camera.right = 10
directionalLight.shadow.camera.top = 10
directionalLight.shadow.camera.bottom = -10
directionalLight.shadow.camera.near = 0.5
directionalLight.shadow.camera.far = 50
directionalLight.shadow.bias = -0.0005
scene.add(directionalLight)

const pointLight = new THREE.PointLight(0xff0000, 50)
pointLight.position.set(-4, 4, 4)
scene.add(pointLight)

// Marker follows the point light
const pointHelper = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 16, 8),
    new THREE.MeshBasicMaterial({ color: 0xff0000 })
)
scene.add(pointHelper)

// Spotlight and shadow camera helper
const spot = new THREE.SpotLight(0x0000ff, 100)
spot.position.set(-6, 8, -4)
spot.angle = Math.PI / 6
spot.castShadow = true
spot.shadow.mapSize.set(1024, 1024)
spot.shadow.camera.near = 0.5
spot.shadow.camera.far = 50
spot.shadow.bias = -0.0005
scene.add(spot)
scene.add(spot.target)

const spotHelper = new THREE.CameraHelper(spot.shadow.camera)
scene.add(spotHelper)

// Light studio controls
const gui = new GUI()

gui.add(ambientLight, 'intensity', 0, 1, 0.01)
    .name('Ambient intensity')

function addLightControls(name, light, maxIntensity) {
    const folder = gui.addFolder(name)

    folder.add(light, 'intensity', 0, maxIntensity, 0.1)
    folder.add(light.position, 'x', -10, 10, 0.1)
    folder.add(light.position, 'y', 1, 15, 0.1)
    folder.add(light.position, 'z', -10, 10, 0.1)

    folder.close()
    return folder
}

const directionalFolder = addLightControls(
    'Directional light',
    directionalLight,
    5
)

directionalFolder.add(
    directionalLight.shadow,
    'bias',
    -0.005,
    0.005,
    0.0001
)

addLightControls('Point light', pointLight, 200)

const spotFolder = addLightControls('Spotlight', spot, 500)
spotFolder.add(spot, 'angle', 0.1, Math.PI / 2, 0.01)
    .name('Cone angle')
spotFolder.add(spot.shadow, 'bias', -0.005, 0.005, 0.0001)
spotFolder.add(spotHelper, 'visible').name('Camera helper')

function animate() {
    requestAnimationFrame(animate)
    control.update()

    pointHelper.position.copy(pointLight.position)

    // Update the spotlight camera helper
    scene.updateMatrixWorld(true)
    spot.shadow.updateMatrices(spot)
    spotHelper.update()

    renderer.render(scene, camera)
}
animate()

window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(innerWidth, innerHeight)
})