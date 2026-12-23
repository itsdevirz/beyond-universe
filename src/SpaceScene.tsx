import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function SpaceScene() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = host.current
    if (!root) return

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x05070c, 0.018)
    const camera = new THREE.PerspectiveCamera(48, root.clientWidth / root.clientHeight, 0.1, 180)
    camera.position.set(0, 0.2, 12)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
    renderer.setSize(root.clientWidth, root.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.25
    root.appendChild(renderer.domElement)

    const universe = new THREE.Group()
    scene.add(universe)

    const starCount = 2600
    const starPositions = new Float32Array(starCount * 3)
    const starColors = new Float32Array(starCount * 3)
    const palette = [new THREE.Color('#b9d8ff'), new THREE.Color('#ffffff'), new THREE.Color('#e8b98a')]
    for (let i = 0; i < starCount; i++) {
      const radius = 18 + Math.random() * 75
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      starPositions[i * 3 + 1] = radius * Math.cos(phi)
      starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
      const c = palette[Math.floor(Math.random() * palette.length)]
      starColors[i * 3] = c.r
      starColors[i * 3 + 1] = c.g
      starColors[i * 3 + 2] = c.b
    }
    const starGeometry = new THREE.BufferGeometry()
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3))
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ size: 0.085, vertexColors: true, transparent: true, opacity: 0.9, sizeAttenuation: true }))
    universe.add(stars)

    const blackHole = new THREE.Group()
    blackHole.position.set(2.4, -0.3, -13)
    universe.add(blackHole)

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(1.18, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x020204 })
    )
    blackHole.add(core)

    const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xe9a66e, side: THREE.DoubleSide, transparent: true, opacity: 0.82 })
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.105, 12, 180), ringMaterial)
    ring.rotation.x = Math.PI * 0.34
    blackHole.add(ring)
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.025, 8, 180), new THREE.MeshBasicMaterial({ color: 0x8dbbff, transparent: true, opacity: 0.55 }))
    ring2.rotation.x = Math.PI * 0.34
    blackHole.add(ring2)

    const disk = new THREE.Mesh(
      new THREE.RingGeometry(1.35, 3.05, 128),
      new THREE.MeshBasicMaterial({ color: 0xc47a48, side: THREE.DoubleSide, transparent: true, opacity: 0.22 })
    )
    disk.rotation.x = Math.PI * 0.34
    blackHole.add(disk)

    const nebulaGeometry = new THREE.BufferGeometry()
    const nebulaCount = 1100
    const nebulaPositions = new Float32Array(nebulaCount * 3)
    for (let i = 0; i < nebulaCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 2.8 + Math.random() * 7
      nebulaPositions[i * 3] = Math.cos(angle) * radius
      nebulaPositions[i * 3 + 1] = (Math.random() - 0.5) * 3.4
      nebulaPositions[i * 3 + 2] = Math.sin(angle) * radius - 25
    }
    nebulaGeometry.setAttribute('position', new THREE.BufferAttribute(nebulaPositions, 3))
    const nebula = new THREE.Points(nebulaGeometry, new THREE.PointsMaterial({ color: 0x6384bd, size: 0.12, transparent: true, opacity: 0.45 }))
    universe.add(nebula)

    const pointer = { x: 0, y: 0 }
    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointer)

    const cameraPath = [
      { z: 12, x: 0, y: 0.2, rx: 0, ry: 0 },
      { z: 4, x: -0.5, y: 0.1, rx: -0.035, ry: 0.12 },
      { z: -7, x: 0.4, y: 0.45, rx: 0.08, ry: -0.16 },
      { z: -15, x: 1.1, y: -0.1, rx: 0.02, ry: 0.3 },
      { z: -27, x: 0, y: 0.2, rx: -0.08, ry: 0.55 },
    ]
    const progress = { value: 0 }
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1.4 },
    })
    cameraPath.forEach((point, index) => {
      timeline.to(progress, { value: index + 1, duration: 1, ease: 'none' }, index)
      timeline.to(camera.position, { x: point.x, y: point.y, z: point.z, duration: 1, ease: 'none' }, index)
      timeline.to(camera.rotation, { x: point.rx, y: point.ry, duration: 1, ease: 'none' }, index)
    })

    let frame = 0
    let raf = 0
    const animate = () => {
      frame += 0.004
      stars.rotation.y = frame * 0.055
      stars.rotation.x = Math.sin(frame * 0.3) * 0.025
      blackHole.rotation.z = frame * 0.11
      ring.rotation.z = Math.sin(frame * 0.4) * 0.08
      nebula.rotation.y = -frame * 0.025
      camera.position.x += (pointer.x * 0.12 - camera.position.x + (camera.position.x - pointer.x * 0.12)) * 0.0001
      camera.position.x += pointer.x * 0.0008
      camera.position.y += -pointer.y * 0.0005
      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    animate()

    const resize = () => {
      camera.aspect = root.clientWidth / root.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(root.clientWidth, root.clientHeight)
    }
    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      timeline.scrollTrigger?.kill()
      timeline.kill()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach((item) => item.dispose())
          else material.dispose()
        }
      })
      renderer.dispose()
      root.removeChild(renderer.domElement)
    }
  }, [])

  return <div className="space-canvas" ref={host} aria-hidden="true" />
}