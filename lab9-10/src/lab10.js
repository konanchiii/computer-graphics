import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import GUI from 'three/examples/jsm/libs/lil-gui.module.min.js'

THREE.ColorManagement.enabled = true

document.body.style.margin = '0'
document.body.style.display = 'flex'
document.body.style.overflow = 'hidden'

const scene = new THREE.Scene()

const width = innerWidth / 2

const camera = new THREE.PerspectiveCamera(
    55,
    width / innerHeight,
    0.1,
    100
)
camera.position.set(7, 6, 10)

// Left view: sRGB
const SRGBrenderer = new THREE.WebGLRenderer({ antialias: true })
SRGBrenderer.setSize(width, innerHeight)
SRGBrenderer.outputColorSpace = THREE.SRGBColorSpace
document.body.appendChild(SRGBrenderer.domElement)

// Right view: linear sRGB
const LinearRenderer = new THREE.WebGLRenderer({ antialias: true })
LinearRenderer.setSize(width, innerHeight)
LinearRenderer.outputColorSpace = THREE.LinearSRGBColorSpace
document.body.appendChild(LinearRenderer.domElement)

const renderers = [SRGBrenderer, LinearRenderer]

const control = new OrbitControls(camera, SRGBrenderer.domElement)
control.target.set(0, 1, 0)

// Floor
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshStandardMaterial({
        color: 0x453e3e,
        side: THREE.DoubleSide
    })
)
ground.rotation.x = -Math.PI / 2
scene.add(ground)

// Objects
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
cube.position.set(0, 1, 1)

const torus = new THREE.Mesh(
    new THREE.TorusGeometry(0.8, 0.3, 16, 48),
    new THREE.MeshStandardMaterial({
        color: 0xdce067,
        roughness: 0.4
    })
)
torus.position.set(3, 1.1, 0)
scene.add(sphere, cube, torus)

// Identical lights with overlapping illumination
const point1 = new THREE.PointLight(0xffffff, 100)
point1.position.set(-2, 4, 2)

const point2 = new THREE.PointLight(0xffffff, 100)
point2.position.set(2, 4, 4)

scene.add(point1, point2)

const settings = {
    colorManagement: true,
    toneMapping: 'None',
    exposure: 1,
    h: 185,
    s: 0.6,
    v: 0.8
}

// Manual HSV to RGB conversion
function hsvToRGB(h, s, v) {
    h = ((h % 360) + 360) % 360

    const c = v * s
    const hp = h / 60
    const x = c * (1 - Math.abs((hp % 2) - 1))

    let r = 0
    let g = 0
    let b = 0

    if (hp < 1) {
        r = c
        g = x
    } else if (hp < 2) {
        r = x
        g = c
    } else if (hp < 3) {
        g = c
        b = x
    } else if (hp < 4) {
        g = x
        b = c
    } else if (hp < 5) {
        r = x
        b = c
    } else {
        r = c
        b = x
    }

    const m = v - c

    return {
        r: r + m,
        g: g + m,
        b: b + m
    }
}

// Apply HSV values to the sphere
function updateSphereColor() {
    const rgb = hsvToRGB(settings.h, settings.s, settings.v)

    sphere.material.color.setRGB(
        rgb.r,
        rgb.g,
        rgb.b,
        THREE.SRGBColorSpace
    )
}

// Reapply colors when color management changes
function updateColorManagement() {
    THREE.ColorManagement.enabled = settings.colorManagement

    ground.material.color.setHex(0x453e3e)
    cube.material.color.setHex(0xe067d4)
    torus.material.color.setHex(0xdce067)
    updateSphereColor()

    for (const object of [ground, sphere, cube, torus]) {
        object.material.needsUpdate = true
    }
}
updateColorManagement()

// Same tone mapping on both sides for a fair color-space comparison
const toneMappings = {
    None: THREE.NoToneMapping,
    Reinhard: THREE.ReinhardToneMapping,
    ACES: THREE.ACESFilmicToneMapping
}

function updateToneMapping() {
    for (const renderer of renderers) {
        renderer.toneMapping = toneMappings[settings.toneMapping]
        renderer.toneMappingExposure = settings.exposure
    }
}
updateToneMapping()

// GUI
const gui = new GUI()

const lightsFolder = gui.addFolder('Lights')

lightsFolder.add(point1, 'visible').name('Light 1 on')
lightsFolder.add(point2, 'visible').name('Light 2 on')

lightsFolder.add(point1, 'intensity', 0, 2000, 1)
    .name('Light 1 intensity')

lightsFolder.add(point2, 'intensity', 0, 2000, 1)
    .name('Light 2 intensity')

gui.add(settings, 'colorManagement')
    .name('Color management')
    .onChange(updateColorManagement)

gui.add(settings, 'toneMapping', ['None', 'Reinhard', 'ACES'])
    .name('Tone mapping')
    .onChange(updateToneMapping)

gui.add(settings, 'exposure', 0.1, 3, 0.1)
    .name('Exposure')
    .onChange(updateToneMapping)

const hsvFolder = gui.addFolder('Sphere HSV')

hsvFolder.add(settings, 'h', 0, 360, 1)
    .name('H')
    .onChange(updateSphereColor)

hsvFolder.add(settings, 's', 0, 1, 0.01)
    .name('S')
    .onChange(updateSphereColor)

hsvFolder.add(settings, 'v', 0, 1, 0.01)
    .name('V')
    .onChange(updateSphereColor)

function animate() {
    requestAnimationFrame(animate)
    control.update()

    SRGBrenderer.render(scene, camera)
    LinearRenderer.render(scene, camera)
}
animate()

window.addEventListener('resize', () => {
    const width = innerWidth / 2

    camera.aspect = width / innerHeight
    camera.updateProjectionMatrix()

    for (const renderer of renderers) {
        renderer.setSize(width, innerHeight)
    }
})