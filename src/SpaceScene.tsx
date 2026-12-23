import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function makeStarMaterial(size: number, opacity = 1) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    uniforms: { uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.8) }, uSize: { value: size }, uOpacity: { value: opacity } },
    vertexShader: `
      uniform float uPixelRatio;
      uniform float uSize;
      varying vec3 vColor;
      void main() {
        vColor = color;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = uSize * uPixelRatio * (180.0 / max(1.0, -mvPosition.z));
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying vec3 vColor;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        if (d > 0.5) discard;
        float glow = exp(-d * 10.0);
        float core = smoothstep(0.23, 0.02, d);
        gl_FragColor = vec4(vColor * (0.72 + glow * 0.65), uOpacity * (glow * 0.55 + core * 0.65));
      }
    `,
  })
}

function createPlanetTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createLinearGradient(0, 0, 1024, 512)
  gradient.addColorStop(0, '#14243b')
  gradient.addColorStop(0.35, '#536b78')
  gradient.addColorStop(0.62, '#a77a57')
  gradient.addColorStop(1, '#17283e')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 95; i++) {
    const y = Math.random() * 512
    const x = Math.random() * 1024
    ctx.beginPath()
    ctx.ellipse(x, y, 35 + Math.random() * 125, 3 + Math.random() * 17, Math.random() * 0.5, 0, Math.PI * 2)
    ctx.fillStyle = i % 3 === 0 ? 'rgba(207,174,132,.16)' : 'rgba(8,19,34,.19)'
    ctx.fill()
  }
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(230,220,196,.05)' : 'rgba(5,12,24,.07)'
    ctx.fillRect(Math.random() * 1024, Math.random() * 512, 1 + Math.random() * 5, 1 + Math.random() * 2)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export default function SpaceScene() {
  const host = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = host.current
    if (!root) return

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x03050b, 0.009)
    const camera = new THREE.PerspectiveCamera(48, root.clientWidth / root.clientHeight, 0.1, 220)
    camera.position.set(0, 0.2, 12)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8))
    renderer.setSize(root.clientWidth, root.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    root.appendChild(renderer.domElement)

    const universe = new THREE.Group()
    scene.add(universe)

    // Deep star field: circular shader points, never square sprites.
    const starCount = 5200
    const starPositions = new Float32Array(starCount * 3)
    const starColors = new Float32Array(starCount * 3)
    const palette = ['#d7e8ff', '#ffffff', '#f3c79c', '#9eb9ff'].map((c) => new THREE.Color(c))
    for (let i = 0; i < starCount; i++) {
      const radius = 16 + Math.random() * 105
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
    const stars = new THREE.Points(starGeometry, makeStarMaterial(3.2, 0.9))
    universe.add(stars)

    // A spiral galaxy made from luminous dust arms.
    const galaxy = new THREE.Group()
    galaxy.position.set(-5.4, 1.25, -10)
    galaxy.rotation.set(0.78, -0.28, -0.22)
    universe.add(galaxy)
    const galaxyCount = 14500
    const galaxyPositions = new Float32Array(galaxyCount * 3)
    const galaxyColors = new Float32Array(galaxyCount * 3)
    const galaxyPalette = ['#d9e7ff', '#9eb9ff', '#d2a3ff', '#f3b77f', '#fff1d7'].map((c) => new THREE.Color(c))
    for (let i = 0; i < galaxyCount; i++) {
      const arm = i % 4
      const radius = Math.pow(Math.random(), 0.58) * 7.2
      const spin = radius * 1.08
      const angle = arm * Math.PI / 2 + spin + (Math.random() - 0.5) * 0.62
      const spread = 0.12 + radius * 0.055
      galaxyPositions[i * 3] = Math.cos(angle) * radius + (Math.random() - 0.5) * spread
      galaxyPositions[i * 3 + 1] = (Math.random() - 0.5) * (0.22 + radius * 0.045)
      galaxyPositions[i * 3 + 2] = Math.sin(angle) * radius + (Math.random() - 0.5) * spread
      const color = galaxyPalette[Math.min(galaxyPalette.length - 1, Math.floor(Math.random() * galaxyPalette.length))]
      const tint = 0.7 + (1 - radius / 8) * 0.5
      galaxyColors[i * 3] = color.r * tint
      galaxyColors[i * 3 + 1] = color.g * tint
      galaxyColors[i * 3 + 2] = color.b * tint
    }
    const galaxyGeometry = new THREE.BufferGeometry()
    galaxyGeometry.setAttribute('position', new THREE.BufferAttribute(galaxyPositions, 3))
    galaxyGeometry.setAttribute('color', new THREE.BufferAttribute(galaxyColors, 3))
    galaxy.add(new THREE.Points(galaxyGeometry, makeStarMaterial(5.2, 0.8)))
    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0xffd5a1 })
    )
    galaxy.add(nucleus)
    const nucleusGlow = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 32, 32),
      new THREE.MeshBasicMaterial({ color: 0x9a8bff, transparent: true, opacity: 0.1, side: THREE.BackSide })
    )
    galaxy.add(nucleusGlow)

    // Nearby detailed exoplanet with procedural surface, clouds and atmosphere.
    const planet = new THREE.Group()
    planet.position.set(5.1, -2.0, -7.5)
    universe.add(planet)
    const planetTexture = createPlanetTexture()
    const planetMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.72, 96, 96),
      new THREE.MeshStandardMaterial({ map: planetTexture, roughness: 0.88, metalness: 0.04 })
    )
    planet.add(planetMesh)
    const cloudCanvas = document.createElement('canvas')
    cloudCanvas.width = 1024
    cloudCanvas.height = 512
    const cloudCtx = cloudCanvas.getContext('2d')!
    for (let i = 0; i < 220; i++) {
      cloudCtx.fillStyle = `rgba(225,237,255,${0.025 + Math.random() * 0.075})`
      cloudCtx.beginPath()
      cloudCtx.ellipse(Math.random() * 1024, Math.random() * 512, 18 + Math.random() * 90, 3 + Math.random() * 13, 0, 0, Math.PI * 2)
      cloudCtx.fill()
    }
    const cloudTexture = new THREE.CanvasTexture(cloudCanvas)
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(1.755, 64, 64),
      new THREE.MeshStandardMaterial({ map: cloudTexture, transparent: true, opacity: 0.6, depthWrite: false })
    )
    planet.add(clouds)
    const atmosphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.86, 64, 64),
      new THREE.MeshBasicMaterial({ color: 0x79baff, transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending })
    )
    planet.add(atmosphere)
    const planetLight = new THREE.DirectionalLight(0xffd4ae, 3.2)
    planetLight.position.set(-4, 3, 5)
    scene.add(planetLight)
    const ambientLight = new THREE.AmbientLight(0x8197c0, 0.38)
    scene.add(ambientLight)
    const dreadLight = new THREE.PointLight(0x8d1428, 0, 32, 1.8)
    dreadLight.position.set(0, 1, -16)
    scene.add(dreadLight)
    const sickLight = new THREE.PointLight(0x2d665d, 0, 24, 2)
    sickLight.position.set(-5, -2, -27)
    scene.add(sickLight)

    // Gargantua: dark core, layered glowing accretion disk and orbiting dust.
    const blackHole = new THREE.Group()
    blackHole.position.set(2.4, -0.3, -19)
    universe.add(blackHole)
    const core = new THREE.Mesh(new THREE.SphereGeometry(1.2, 96, 96), new THREE.MeshBasicMaterial({ color: 0x010104 }))
    blackHole.add(core)
    const disk = new THREE.Mesh(
      new THREE.RingGeometry(1.35, 3.45, 192),
      new THREE.MeshBasicMaterial({ color: 0xd88a50, side: THREE.DoubleSide, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending })
    )
    disk.rotation.x = Math.PI * 0.34
    blackHole.add(disk)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.12, 16, 220), new THREE.MeshBasicMaterial({ color: 0xffc58a, side: THREE.DoubleSide, transparent: true, opacity: 0.86, blending: THREE.AdditiveBlending }))
    ring.rotation.x = Math.PI * 0.34
    blackHole.add(ring)
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.035, 10, 220), new THREE.MeshBasicMaterial({ color: 0x7eaaff, transparent: true, opacity: 0.62 }))
    ring2.rotation.x = Math.PI * 0.34
    blackHole.add(ring2)

    const dustCount = 4600
    const dustPositions = new Float32Array(dustCount * 3)
    const dustColors = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i++) {
      const angle = Math.random() * Math.PI * 2
      const radius = 1.55 + Math.random() * 2.3
      dustPositions[i * 3] = Math.cos(angle) * radius
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 0.22
      dustPositions[i * 3 + 2] = Math.sin(angle) * radius
      const c = new THREE.Color(i % 4 === 0 ? '#a7c7ff' : i % 3 === 0 ? '#ffe0b2' : '#dc8d58')
      dustColors[i * 3] = c.r
      dustColors[i * 3 + 1] = c.g
      dustColors[i * 3 + 2] = c.b
    }
    const dustGeometry = new THREE.BufferGeometry()
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3))
    dustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColors, 3))
    const dust = new THREE.Points(dustGeometry, makeStarMaterial(3.5, 0.8))
    blackHole.add(dust)

    // Jagged monoliths emerge as the visitor descends.
    const ruins = new THREE.Group()
    ruins.position.set(0, -1.5, -26)
    universe.add(ruins)
    const stoneMaterial = new THREE.MeshStandardMaterial({ color: 0x08090d, roughness: 1, metalness: 0.05 })
    for (let i = 0; i < 19; i++) {
      const height = 1.5 + Math.random() * 6
      const stone = new THREE.Mesh(new THREE.ConeGeometry(0.35 + Math.random() * 0.8, height, 5), stoneMaterial)
      const angle = Math.random() * Math.PI * 2
      const radius = 4 + Math.random() * 13
      stone.position.set(Math.cos(angle) * radius, (Math.random() - 0.5) * 5, Math.sin(angle) * radius)
      stone.rotation.set(Math.random() * 0.25, Math.random() * Math.PI, (Math.random() - 0.5) * 0.28)
      ruins.add(stone)
    }

    const moteCount = 1300
    const motePositions = new Float32Array(moteCount * 3)
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 34
      motePositions[i * 3 + 1] = (Math.random() - 0.5) * 22
      motePositions[i * 3 + 2] = -12 - Math.random() * 38
    }
    const moteGeometry = new THREE.BufferGeometry()
    moteGeometry.setAttribute('position', new THREE.BufferAttribute(motePositions, 3))
    const moteMaterial = new THREE.PointsMaterial({ color: 0x9a8b8b, size: 0.045, transparent: true, opacity: 0, depthWrite: false })
    const motes = new THREE.Points(moteGeometry, moteMaterial)
    universe.add(motes)

    const pointer = { x: 0, y: 0 }
    const onPointer = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth - 0.5) * 2
      pointer.y = (event.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointer)

    const cameraPath = [
      { z: 12, x: 0, y: 0.2, rx: 0, ry: 0 },
      { z: 3, x: -0.5, y: 0.1, rx: -0.035, ry: 0.12 },
      { z: -7, x: 0.4, y: 0.45, rx: 0.08, ry: -0.16 },
      { z: -18, x: 1.1, y: -0.1, rx: 0.02, ry: 0.3 },
      { z: -31, x: 0, y: 0.2, rx: -0.08, ry: 0.55 },
    ]
    const descent = { value: 0 }
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1.4,
        onUpdate: (self) => { descent.value = self.progress },
      },
    })
    cameraPath.forEach((point, index) => {
      timeline.to(camera.position, { x: point.x, y: point.y, z: point.z, duration: 1, ease: 'none' }, index)
      timeline.to(camera.rotation, { x: point.rx, y: point.ry, duration: 1, ease: 'none' }, index)
    })

    let frame = 0
    let raf = 0
    const animate = () => {
      frame += 0.004
      stars.rotation.y = frame * 0.025
      galaxy.rotation.z = frame * 0.035
      galaxy.rotation.y = Math.sin(frame * 0.2) * 0.04
      planet.rotation.y = frame * 0.09
      clouds.rotation.y = frame * 0.13
      blackHole.rotation.z = frame * 0.075
      ring.rotation.z = Math.sin(frame * 0.4) * 0.08
      dust.rotation.y = -frame * 0.18
      ruins.rotation.y = Math.sin(frame * 0.13) * 0.025
      motes.rotation.y = frame * 0.012
      const fear = THREE.MathUtils.smoothstep(descent.value, 0.12, 1)
      const fog = scene.fog as THREE.FogExp2
      fog.color.set(0x03050b).lerp(new THREE.Color(0x100408), fear)
      fog.density = 0.009 + fear * 0.024
      ambientLight.intensity = 0.38 - fear * 0.22
      dreadLight.intensity = fear * (1.1 + Math.sin(frame * 2.4) * 0.22)
      sickLight.intensity = Math.max(0, fear - 0.35) * (0.8 + Math.sin(frame * 1.3) * 0.18)
      moteMaterial.opacity = fear * 0.55
      ;(stars.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.9 - fear * 0.62
      camera.position.x += pointer.x * 0.0007
      camera.position.y += -pointer.y * 0.00045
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
      stoneMaterial.dispose()
      moteMaterial.dispose()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach((item) => item.dispose())
          else material.dispose()
        }
      })
      planetTexture.dispose()
      cloudTexture.dispose()
      renderer.dispose()
      root.removeChild(renderer.domElement)
    }
  }, [])

  return <div className="space-canvas" ref={host} aria-hidden="true" />
}
