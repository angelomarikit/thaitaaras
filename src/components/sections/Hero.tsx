import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Button } from '@/components/common/Button'
import { Container } from '@/components/common/Container'
import type { HeroContent } from '@/types'

interface HeroProps {
  content: HeroContent
}

export function Hero({ content }: HeroProps) {
  const reduce = useReducedMotion()
  const layerRef = useRef<HTMLDivElement>(null)
  const heroImage = content.imageUrl || '/hero.jpg'

  useEffect(() => {
    if (reduce) return
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    if (isTouch) return

    const layer = layerRef.current
    if (!layer) return

    const onMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 12
      const y = (e.clientY / window.innerHeight - 0.5) * 10
      layer.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [reduce])

  return (
    <section id="home" className="relative min-h-[100svh] overflow-hidden ambient-glow">
      <Container className="relative grid min-h-[100svh] items-center gap-12 pb-16 pt-28 lg:grid-cols-2 lg:gap-16 lg:pt-32">
        <div className="relative z-10 max-w-xl">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface-hover px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-primary"
          >
            {content.badge}
          </motion.p>

          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            className="font-display text-[clamp(2.15rem,5vw,3.75rem)] font-semibold leading-[1.12] text-heading text-balance"
          >
            {content.title.split('\n').map((line, i) => (
              <span key={i} className="block">
                {i === 0 ? (
                  <span className="font-serif-accent text-[1.05em] italic brand-gradient-text">
                    {line}
                  </span>
                ) : i === 1 ? (
                  <span className="brand-gradient-text">{line}</span>
                ) : (
                  line
                )}
              </span>
            ))}
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16 }}
            className="mt-6 max-w-lg text-base leading-relaxed text-muted sm:text-lg"
          >
            {content.description}
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <Button href="#booking" size="lg">
              {content.primaryButton}
            </Button>
            <Button href="#services" variant="secondary" size="lg">
              {content.secondaryButton}
            </Button>
          </motion.div>

          <div className="mt-10 h-px w-24 bg-gradient-to-r from-primary/60 to-transparent" />
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="relative"
        >
          <div
            ref={layerRef}
            className="relative will-change-transform transition-transform duration-300 ease-out"
          >
            <div className="absolute -inset-2 rounded-[1.35rem] border border-border bg-bg-elevated" />
            <div className="relative aspect-[16/10] overflow-hidden rounded-[1.15rem] border border-border shadow-card sm:aspect-[5/3] lg:aspect-[16/11] lg:min-h-[360px]">
              <img
                src={heroImage}
                alt="Traditional Thai massage at Thai Taaras Body Massage Spa"
                className="h-full w-full object-cover object-center"
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/25 via-transparent to-transparent" />
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  )
}