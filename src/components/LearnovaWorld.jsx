import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Box, Brain, Sparkles } from 'lucide-react'
import './LearnovaWorld.css'

const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js'

export default function LearnovaWorld() {
  const hostRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    let cleanup = () => {}

    async function mountWorld() {
      try {
        const THREE = await import(/* @vite-ignore */ THREE_URL)
        if (cancelled || !hostRef.current) return

        const host = hostRef.current
        const scene = new THREE.Scene()
        scene.background = new THREE.Color('#07101f')
        scene.fog = new THREE.FogExp2('#07101f', 0.035)

        const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
        camera.position.set(8.8, 7.1, 10.5)
        camera.lookAt(0, 0.3, 0)

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7))
        renderer.shadowMap.enabled = true
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.toneMapping = THREE.ACESFilmicToneMapping
        renderer.toneMappingExposure = 1.25
        renderer.domElement.className = 'learnova-world-canvas'
        renderer.domElement.setAttribute('aria-label', 'Interactive 3D Learnova island. Move your pointer to explore, use WASD or arrow keys to drive.')
        host.prepend(renderer.domElement)

        scene.add(new THREE.HemisphereLight('#b9dcff', '#15233c', 2.1))
        const keyLight = new THREE.DirectionalLight('#fff2d4', 3.3)
        keyLight.position.set(5, 10, 6)
        keyLight.castShadow = true
        keyLight.shadow.mapSize.set(1024, 1024)
        scene.add(keyLight)
        const blueLight = new THREE.PointLight('#3f91ff', 32, 18)
        blueLight.position.set(-4, 3, -2)
        scene.add(blueLight)
        const cyanLight = new THREE.PointLight('#62e7f2', 18, 14)
        cyanLight.position.set(4, 2, 4)
        scene.add(cyanLight)

        const world = new THREE.Group()
        scene.add(world)
        const mat = (color, roughness = 0.72, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness })
        const navy = mat('#172943')
        const deep = mat('#0e1b30')
        const grass = mat('#4a806f')
        const grassLight = mat('#75a991')
        const ice = new THREE.MeshStandardMaterial({ color: '#8beaff', roughness: 0.22, metalness: 0.35, emissive: '#167eaa', emissiveIntensity: 0.65 })
        const gold = new THREE.MeshStandardMaterial({ color: '#ffc978', roughness: 0.3, metalness: 0.5, emissive: '#b46a23', emissiveIntensity: 0.22 })
        const white = mat('#e7f2ff', 0.34, 0.1)

        const base = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 3.55, 0.95, 9, 1), navy)
        base.position.y = -0.48
        base.rotation.y = Math.PI / 8
        base.castShadow = true
        base.receiveShadow = true
        world.add(base)
        const rim = new THREE.Mesh(new THREE.TorusGeometry(4.12, 0.075, 10, 72), ice)
        rim.rotation.x = Math.PI / 2
        rim.position.y = -0.03
        world.add(rim)
        const top = new THREE.Mesh(new THREE.CylinderGeometry(4.18, 4.18, 0.28, 9), grass)
        top.position.y = 0.02
        top.rotation.y = Math.PI / 8
        top.receiveShadow = true
        world.add(top)

        const addHill = (x, y, z, sx, sy, sz, material) => {
          const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), material)
          mesh.position.set(x, y, z)
          mesh.scale.set(sx, sy, sz)
          mesh.castShadow = true
          mesh.receiveShadow = true
          world.add(mesh)
          return mesh
        }
        addHill(-2.75, 0.3, -1.85, 1.3, 0.68, 1.05, grassLight)
        addHill(2.6, 0.24, -2.05, 1.05, 0.56, 0.88, grassLight)
        addHill(2.7, 0.22, 2.1, 1.0, 0.5, 0.78, grassLight)
        addHill(-2.7, 0.22, 2.15, 0.9, 0.48, 0.8, grassLight)

        const makeTree = (x, z, scale = 1) => {
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.55 * scale, 7), mat('#9a765a'))
          trunk.position.set(x, 0.38 * scale, z)
          trunk.castShadow = true
          world.add(trunk)
          const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38 * scale, 1), mat('#a8d4bb'))
          crown.position.set(x, 0.78 * scale, z)
          crown.castShadow = true
          world.add(crown)
          const crown2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26 * scale, 1), grassLight)
          crown2.position.set(x + 0.17 * scale, 0.98 * scale, z - 0.04)
          world.add(crown2)
        }
        ;[[-3.2,-2.3],[-3.4,1.45],[3.2,-2.5],[3.35,2.45],[-1.6,3.25]].forEach(([x,z],i) => makeTree(x,z,0.75 + (i%2)*0.2))

        // A winding, luminous learning path links the study stations.
        const pathPoints = [
          new THREE.Vector3(-3.1, 0.2, 0.2),
          new THREE.Vector3(-2.0, 0.2, 0.8),
          new THREE.Vector3(-0.6, 0.2, 0.25),
          new THREE.Vector3(0.8, 0.2, -0.5),
          new THREE.Vector3(2.7, 0.2, -0.1),
        ]
        const path = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pathPoints), 48, 0.055, 8, false), gold)
        world.add(path)

        const addStation = (x, z, labelColor, height = 1.15) => {
          const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 0.18, 8), deep)
          pedestal.position.set(x, 0.27, z)
          pedestal.castShadow = true
          world.add(pedestal)
          const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), labelColor)
          crystal.position.set(x, height, z)
          crystal.rotation.y = Math.PI / 4
          crystal.castShadow = true
          world.add(crystal)
          const halo = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.018, 8, 48), ice)
          halo.position.set(x, 0.75, z)
          halo.rotation.x = Math.PI / 2
          world.add(halo)
          return crystal
        }
        const stations = [
          addStation(-2.1, 0.75, gold, 1.05),
          addStation(0.25, -1.55, ice, 1.35),
          addStation(2.45, 0.5, white, 1.12),
        ]

        // Tiny floating knowledge cards orbit the island like a parcel route.
        const cardGroup = new THREE.Group()
        world.add(cardGroup)
        const makeCard = (x, y, z, color, tilt) => {
          const group = new THREE.Group()
          const panel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.62, 0.07), mat('#132742', 0.3, 0.3))
          panel.castShadow = true
          group.add(panel)
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.045, 0.015), color)
          stripe.position.set(-0.12, 0.13, 0.05)
          group.add(stripe)
          const dot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), gold)
          dot.position.set(0.28, -0.15, 0.05)
          group.add(dot)
          group.position.set(x,y,z)
          group.rotation.set(tilt, -0.35, -tilt * 0.5)
          cardGroup.add(group)
          return group
        }
        const cards = [
          makeCard(-3.1, 2.25, -1.2, ice, 0.12),
          makeCard(0.2, 2.85, -2.4, gold, -0.16),
          makeCard(3.25, 2.1, 0.15, white, 0.1),
        ]

        // A small drivable rover: WASD / arrow keys move it around the learning path.
        const rover = new THREE.Group()
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.25, 0.48), gold)
        body.position.y = 0.3
        body.castShadow = true
        rover.add(body)
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.2, 0.38), white)
        cabin.position.set(-0.06, 0.51, 0)
        rover.add(cabin)
        for (const x of [-0.23, 0.23]) for (const z of [-0.27, 0.27]) {
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.105,0.08,12), deep)
          wheel.rotation.x = Math.PI/2
          wheel.position.set(x,0.19,z)
          rover.add(wheel)
        }
        rover.position.set(-2.8,0.16,0.15)
        world.add(rover)

        // Ice-like particles drift through the scene, inspired by the glacial references.
        const particleCount = 280
        const particlePositions = new Float32Array(particleCount * 3)
        for (let i=0;i<particleCount;i++) {
          particlePositions[i*3] = (Math.random()-0.5)*13
          particlePositions[i*3+1] = Math.random()*6.5
          particlePositions[i*3+2] = (Math.random()-0.5)*13
        }
        const particleGeometry = new THREE.BufferGeometry()
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions,3))
        const particleMaterial = new THREE.PointsMaterial({ color:'#9eeaff', size:0.035, transparent:true, opacity:0.72, sizeAttenuation:true })
        const particles = new THREE.Points(particleGeometry,particleMaterial)
        scene.add(particles)

        const keys = new Set()
        let pointerInside = false
        let pointerX = 0
        let pointerY = 0
        let targetX = 0
        let targetY = 0
        let scrollProgress = 0
        let lastTime = 0
        let frame = 0
        const onKeyDown = (event) => {
          if (!pointerInside) return
          const key = event.key.toLowerCase()
          if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
            keys.add(key)
            event.preventDefault()
          }
        }
        const onKeyUp = (event) => keys.delete(event.key.toLowerCase())
        const onPointerMove = (event) => {
          const rect = host.getBoundingClientRect()
          pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2
          pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2
        }
        const onEnter = () => { pointerInside = true }
        const onLeave = () => { pointerInside = false; keys.clear() }
        const onScroll = () => {
          const rect = host.getBoundingClientRect()
          scrollProgress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)))
        }
        host.addEventListener('pointermove',onPointerMove)
        host.addEventListener('pointerenter',onEnter)
        host.addEventListener('pointerleave',onLeave)
        window.addEventListener('keydown',onKeyDown)
        window.addEventListener('keyup',onKeyUp)
        window.addEventListener('scroll',onScroll,{passive:true})
        onScroll()

        const resize = () => {
          const width = Math.max(1, host.clientWidth)
          const height = Math.max(1, host.clientHeight)
          camera.aspect = width / height
          camera.updateProjectionMatrix()
          renderer.setSize(width,height,false)
        }
        const observer = new ResizeObserver(resize)
        observer.observe(host)
        resize()
        setReady(true)

        const animate = (time) => {
          frame = requestAnimationFrame(animate)
          const delta = Math.min(0.04,(time-lastTime)/1000 || 0.016)
          lastTime = time
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          targetX = reduced ? 0 : pointerY * 0.11
          targetY = reduced ? 0 : pointerX * 0.2
          world.rotation.x += (targetX - world.rotation.x) * 0.035
          world.rotation.y += (targetY + scrollProgress * 0.28 - world.rotation.y) * 0.025
          world.position.y = Math.sin(time*0.00055)*0.08
          stations.forEach((station,i) => {
            station.rotation.y += delta * (0.42 + i*0.12)
            station.position.y = [1.05,1.35,1.12][i] + Math.sin(time*0.0014+i*1.8)*0.09
          })
          cards.forEach((card,i) => {
            card.position.y = [2.25,2.85,2.1][i] + Math.sin(time*0.0009+i*2)*0.13
            card.rotation.y += delta*0.13
          })
          cardGroup.rotation.y = Math.sin(time*0.00022)*0.12
          particles.rotation.y += delta*0.012
          const forward = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0)
          const turn = (keys.has('a') || keys.has('arrowleft') ? 1 : 0) - (keys.has('d') || keys.has('arrowright') ? 1 : 0)
          if (forward || turn) {
            rover.rotation.y += turn * delta * 2.2
            rover.position.x += Math.sin(rover.rotation.y) * forward * delta * 1.8
            rover.position.z += Math.cos(rover.rotation.y) * forward * delta * 1.8
            rover.position.x = THREE.MathUtils.clamp(rover.position.x,-3.35,3.35)
            rover.position.z = THREE.MathUtils.clamp(rover.position.z,-3.1,3.1)
          }
          renderer.render(scene,camera)
        }
        animate(0)

        cleanup = () => {
          cancelAnimationFrame(frame)
          observer.disconnect()
          host.removeEventListener('pointermove',onPointerMove)
          host.removeEventListener('pointerenter',onEnter)
          host.removeEventListener('pointerleave',onLeave)
          window.removeEventListener('keydown',onKeyDown)
          window.removeEventListener('keyup',onKeyUp)
          window.removeEventListener('scroll',onScroll)
          renderer.dispose()
          particleGeometry.dispose()
          particleMaterial.dispose()
          host.querySelector('canvas')?.remove()
        }
      } catch (error) {
        console.error('Learnova 3D scene could not load:',error)
        if (!cancelled) setFailed(true)
      }
    }
    mountWorld()
    return () => { cancelled = true; cleanup() }
  }, [])

  return (
    <div className="learnova-world-shell">
      <div className="learnova-world" ref={hostRef}>
        <div className="learnova-world-fallback" aria-hidden="true">
          <div className="fallback-orbit orbit-one" /><div className="fallback-orbit orbit-two" />
          <div className="fallback-island"><span /><i /><b /></div>
        </div>
        <div className="learnova-world-vignette" />
        <div className="world-label world-label-top"><span className="world-live-dot" /> LEARNOVA / KNOWLEDGE ISLAND</div>
        <div className="world-label world-label-bottom">01 — EXPLORE · 02 — UNDERSTAND · 03 — MASTER</div>
        <div className="world-hud world-hud-left"><span className="world-hud-icon"><Brain size={15} /></span><span><b>Build understanding</b><small>One concept at a time</small></span></div>
        <div className="world-hud world-hud-right"><span className="world-hud-icon"><Sparkles size={15} /></span><span><b>Follow the path</b><small>Discover your next step</small></span></div>
        <div className="world-control"><span className="world-control-key">W A S D</span><span>Drive to explore</span><ArrowRight size={13} /></div>
        {failed && <div className="world-error"><Box size={16} /> 3D preview unavailable in this browser</div>}
        {!ready && !failed && <div className="world-loading">Preparing your learning world…</div>}
      </div>
      <div className="world-caption"><span>AN INTERACTIVE STUDY WORLD</span><span>POWERED BY THREE.JS</span></div>
    </div>
  )
}
