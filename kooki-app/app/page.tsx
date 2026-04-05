'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import KookiNavbar from '@/components/ui/menu-hover-effects'
import { FlowButton } from '@/components/ui/flow-button'

const FRAME_COUNT = 241
const FRAME_SPEED = 1.0
const IMAGE_SCALE = 1.0

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const framesRef = useRef<HTMLImageElement[]>([])
  const currentFrameRef = useRef(0)
  const [loadProgress, setLoadProgress] = useState(0)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // HiDPI
    const dpr = window.devicePixelRatio || 1
    const setCanvasSize = () => {
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    setCanvasSize()
    window.addEventListener('resize', setCanvasSize)

    const drawFrame = (index: number) => {
      const img = framesRef.current[index]
      if (!img || !img.complete || !img.naturalWidth) return
      const cw = window.innerWidth
      const ch = window.innerHeight
      const iw = img.naturalWidth
      const ih = img.naturalHeight
      const scale = Math.max(cw / iw, ch / ih) * IMAGE_SCALE
      const dw = iw * scale
      const dh = ih * scale
      const dx = (cw - dw) / 2
      const dy = (ch - dh) / 2
      ctx.fillStyle = '#1a0800'
      ctx.fillRect(0, 0, cw, ch)
      ctx.drawImage(img, dx, dy, dw, dh)
    }

    // Préchargement des frames
    const frames: HTMLImageElement[] = new Array(FRAME_COUNT)
    framesRef.current = frames
    let loadedCount = 0
    const onFrameLoad = (i: number) => {
      loadedCount++
      setLoadProgress(Math.round((loadedCount / FRAME_COUNT) * 100))
      if (i === 0) drawFrame(0)
      if (loadedCount === FRAME_COUNT) {
        initAnimations()
      }
    }

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image()
      img.src = `/frames/frame_${String(i + 1).padStart(4, '0')}.webp`
      img.onload = () => onFrameLoad(i)
      frames[i] = img
    }

    // Init Lenis + GSAP ScrollTrigger après chargement
    const initAnimations = async () => {
      const gsapModule = await import('gsap')
      const gsap = gsapModule.default
      const { ScrollTrigger } = await import('gsap/ScrollTrigger')
      const { default: Lenis } = await import('lenis')

      gsap.registerPlugin(ScrollTrigger)

      const lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add((time: number) => lenis.raf(time * 1000))
      gsap.ticker.lagSmoothing(0)

      const scrollContainer = document.getElementById('scroll-container')
      if (!scrollContainer) return

      // Binding frames → scroll
      ScrollTrigger.create({
        trigger: scrollContainer,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const accelerated = Math.min(self.progress * FRAME_SPEED, 1)
          const index = Math.min(
            Math.floor(accelerated * FRAME_COUNT),
            FRAME_COUNT - 1
          )
          if (index !== currentFrameRef.current) {
            currentFrameRef.current = index
            requestAnimationFrame(() => drawFrame(index))
          }
        },
      })

      // Animations des sections
      const animMap: Record<string, gsap.TweenVars> = {
        'fade-up':    { y: 60, opacity: 0 },
        'slide-left': { x: -80, opacity: 0 },
        'slide-right':{ x: 80, opacity: 0 },
        'scale-up':   { scale: 0.85, opacity: 0 },
        'rotate-in':  { y: 40, rotation: 3, opacity: 0 },
      }

      // Préparer toutes les sections
      const sectionData: Array<{
        children: NodeListOf<HTMLElement>
        enter: number
        leave: number
        persist: boolean
        tl: gsap.core.Timeline
        played: boolean
      }> = []

      document.querySelectorAll<HTMLElement>('.scroll-section').forEach((section) => {
        const type = section.dataset.animation || 'fade-up'
        const persist = section.dataset.persist === 'true'
        const enter = parseFloat(section.dataset.enter || '0') / 100
        const leave = parseFloat(section.dataset.leave || '100') / 100
        const children = section.querySelectorAll<HTMLElement>('.anim-child')
        const fromVars = animMap[type] || animMap['fade-up']

        // Cacher immédiatement AVANT que le loader disparaisse
        gsap.set(children, fromVars)

        const tl = gsap.timeline({ paused: true })
        tl.to(children, {
          opacity: 1, y: 0, x: 0, scale: 1, rotation: 0,
          stagger: 0.13, duration: 0.9, ease: 'power3.out',
        })

        sectionData.push({ children, enter, leave, persist, tl, played: false })
      })

      // Un seul ScrollTrigger pour toutes les sections
      ScrollTrigger.create({
        trigger: scrollContainer,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const p = self.progress

          sectionData.forEach((s, idx) => {
            const inRange = p >= s.enter && (s.persist || p < s.leave)

            if (inRange) {
              if (!s.played) {
                // Cacher instantanément toutes les autres sections non-persist
                sectionData.forEach((other, j) => {
                  if (j !== idx && !other.persist && other.played) {
                    other.tl.pause(0)
                    other.played = false
                  }
                })
                s.tl.play()
                s.played = true
              }
            } else {
              if (s.played) {
                s.tl.reverse()
                s.played = false
              }
            }
          })
        },
      })

      // Jouer immédiatement les sections visibles dès le chargement (enter = 0)
      sectionData.forEach((s) => {
        if (s.enter === 0) {
          s.tl.play()
          s.played = true
        }
      })

      // Tout est prêt : on cache le loader
      setLoaded(true)
    }

    return () => {
      window.removeEventListener('resize', setCanvasSize)
    }
  }, [])

  return (
    <div style={{ position: 'relative' }}>

      {/* Loader */}
      {!loaded && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 200,
            background: '#1a0800',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: '1rem',
          }}
        >
          <img src="/logo.png" alt="Kooki" style={{ height: '64px', width: 'auto' }} />
          <div style={{ width: 220, height: 5, background: '#ffffff22', borderRadius: 4, overflow: 'hidden' }}>
            <div
              style={{
                width: `${loadProgress}%`, height: '100%',
                background: 'linear-gradient(90deg, #F07130, #4DB84A)',
                transition: 'width 0.15s ease',
              }}
            />
          </div>
          <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>
            Chargement {loadProgress}%
          </span>
        </div>
      )}

      {/* Canvas — fond vidéo */}
      <canvas
        ref={canvasRef}
        style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 0 }}
      />

      {/* Overlay chaud */}
      <div
        style={{
          position: 'fixed', inset: 0, zIndex: 10, pointerEvents: 'none',
          background: 'linear-gradient(to bottom, rgba(28,10,0,0.52) 0%, rgba(18,6,0,0.22) 45%, rgba(28,10,0,0.58) 100%)',
        }}
      />


      {/* Navbar */}
      <KookiNavbar />

      {/* Conteneur de scroll — pilote uniquement le progress (frames + GSAP) */}
      <div id="scroll-container" style={{ height: '800vh', position: 'relative' }}>
        {/* Ancre fonctionnalités — à ~15% du scroll (début section features) */}
        <div id="fonctionnalites" style={{ position: 'absolute', top: '15%' }} />
      </div>

      {/* ─── Sections FIXED — toujours dans le viewport, GSAP contrôle la visibilité ─── */}

      {/* Hero (0–14%) */}
      <section
        className="scroll-section"
        data-enter="0" data-leave="14" data-animation="fade-up"
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, height: '100vh',
          zIndex: 20, pointerEvents: 'none',
          display: 'flex', flexDirection: 'column',
          alignItems: 'flex-start', justifyContent: 'center',
          padding: '7rem 5vw 4rem',
        }}
      >
        <div className="anim-child" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,0.3)', color: '#fff', fontSize: '0.8rem', fontWeight: 600, padding: '0.45rem 1rem', borderRadius: '9999px', marginBottom: '2rem' }}>
          Bêta gratuite - sans carte bancaire
        </div>
        <h1 className="anim-child" style={{ fontSize: 'clamp(3.5rem, 9vw, 7.5rem)', fontFamily: 'var(--font-fredoka)', fontWeight: 900, color: '#fff', lineHeight: 1.05, marginBottom: '0.5rem', maxWidth: '14ch', textShadow: '0 2px 20px rgba(0,0,0,0.4)' }}>
          La cuisine,
        </h1>
        <h1 className="anim-child" style={{ fontSize: 'clamp(3.5rem, 9vw, 7.5rem)', fontFamily: 'var(--font-fredoka)', fontWeight: 300, fontStyle: 'italic', color: '#4DB84A', lineHeight: 1.05, marginBottom: '2rem', textShadow: '0 2px 20px rgba(0,0,0,0.4)' }}>
          en plus malin
        </h1>
        <p className="anim-child" style={{ fontSize: '1.1rem', color: '#fff', maxWidth: '42ch', lineHeight: 1.7, marginBottom: '2.5rem', textShadow: '0 1px 12px rgba(0,0,0,0.8)' }}>
          Des recettes personnalisées par l&rsquo;IA, un frigo virtuel anti-gaspi
          et des listes de courses pour toute la famille.
        </p>
        <FlowButton
          className="anim-child"
          href="/login"
          text="Voir la démonstration"
          variant="orange"
          style={{ pointerEvents: 'auto' }}
        />
      </section>

      {/* Section 1 : Recettes IA (15–38%) */}
      <section
        className="scroll-section"
        data-enter="22" data-leave="40" data-animation="slide-left"
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, height: '100vh',
          zIndex: 20, pointerEvents: 'none',
          display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'flex-start',
          padding: '2rem 55vw 2rem 5vw',
        }}
      >
        <span className="anim-child" style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#4DB84A', marginBottom: '0.75rem' }}>
          001 / Recettes
        </span>
        <h2 className="anim-child" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', fontFamily: 'var(--font-fredoka)', fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: '1rem', textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>
          Une recette en<br />quelques secondes.
        </h2>
        <p className="anim-child" style={{ fontSize: '1rem', color: '#fff', lineHeight: 1.7, textShadow: '0 1px 12px rgba(0,0,0,0.8)' }}>
          Choisissez votre cuisine, régime alimentaire, temps disponible
          — l&rsquo;IA génère une recette complète sur mesure.
        </p>
      </section>

      {/* Section 2 : Frigo (40–63%) */}
      <section
        className="scroll-section"
        data-enter="40" data-leave="63" data-animation="slide-right"
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, height: '100vh',
          zIndex: 20, pointerEvents: 'none',
          display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'flex-start',
          padding: '2rem 5vw 2rem 55vw',
        }}
      >
        <span className="anim-child" style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#4DB84A', marginBottom: '0.75rem' }}>
          002 / Frigo Virtuel
        </span>
        <h2 className="anim-child" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', fontFamily: 'var(--font-fredoka)', fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: '1rem', textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>
          Fini le gaspillage.
        </h2>
        <p className="anim-child" style={{ fontSize: '1rem', color: '#fff', lineHeight: 1.7, textShadow: '0 1px 12px rgba(0,0,0,0.8)' }}>
          Renseignez vos ingrédients, l&rsquo;IA suggère des recettes avec
          ce que vous avez déjà dans le frigo.
        </p>
      </section>

      {/* Section 3 : Courses (65–85%) */}
      <section
        className="scroll-section"
        data-enter="65" data-leave="85" data-animation="scale-up"
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, height: '100vh',
          zIndex: 20, pointerEvents: 'none',
          display: 'flex', flexDirection: 'column',
          justifyContent: 'center', alignItems: 'flex-start',
          padding: '2rem 55vw 2rem 5vw',
        }}
      >
        <span className="anim-child" style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#4DB84A', marginBottom: '0.75rem' }}>
          003 / Courses
        </span>
        <h2 className="anim-child" style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', fontFamily: 'var(--font-fredoka)', fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: '1rem', textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>
          La liste de courses,<br />organisée.
        </h2>
        <p className="anim-child" style={{ fontSize: '1rem', color: '#fff', lineHeight: 1.7, textShadow: '0 1px 12px rgba(0,0,0,0.8)' }}>
          Créez et gérez votre liste par catégorie, en to-do-list.
          Pour aller vite en magasin.
        </p>
      </section>

      {/* CTA final (87–100%, persist) */}
      <section
        className="scroll-section"
        data-enter="87" data-leave="100" data-animation="rotate-in" data-persist="true"
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, height: '100vh',
          zIndex: 20, pointerEvents: 'none',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', textAlign: 'center',
          padding: '2rem 5vw',
        }}
      >
        <h2 className="anim-child" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontFamily: 'var(--font-fredoka)', fontWeight: 900, color: '#fff', lineHeight: 1.1, marginBottom: '1.5rem', textShadow: '0 2px 16px rgba(0,0,0,0.5)' }}>
          Prêt à cuisiner malin ?
        </h2>
        <p className="anim-child" style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '2.5rem', maxWidth: '40ch', lineHeight: 1.6, textShadow: '0 1px 12px rgba(0,0,0,0.8)' }}>
          Rejoignez Kooki gratuitement et transformez votre façon de cuisiner.
        </p>
        <FlowButton
          className="anim-child"
          href="/login"
          text="Voir la démonstration"
          variant="orange"
          style={{ pointerEvents: 'auto' }}
        />
        <p className="anim-child" style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>
          Sans carte bancaire · Annulable à tout moment
        </p>
      </section>

    </div>
  )
}
