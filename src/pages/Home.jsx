import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { products } from '../data/products.js'
import ProductCard from '../components/ProductCard.jsx'

gsap.registerPlugin(ScrollTrigger)

export default function Home() {
  const heroRef = useRef(null)
  const gridRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // One orchestrated load sequence for the hero — label, headline words,
      // then the supporting line and image. Nothing else on the page
      // animates on load.
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

      tl.from('.hero-eyebrow', { opacity: 0, y: 12, duration: 0.5 })
        .from(
          '.hero-word',
          { opacity: 0, y: '100%', duration: 0.7, stagger: 0.06 },
          '-=0.2'
        )
        .from('.hero-sub', { opacity: 0, y: 16, duration: 0.6 }, '-=0.3')
        .from('.hero-cta', { opacity: 0, y: 16, duration: 0.5 }, '-=0.4')
        .from(
          '.hero-image',
          { opacity: 0, scale: 1.08, duration: 1.1, ease: 'power2.out' },
          '-=0.9'
        )

      // A single reveal for the featured grid, triggered once on scroll.
      ScrollTrigger.batch('.reveal-card', {
        start: 'top 88%',
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
          }),
        once: true,
      })
      gsap.set('.reveal-card', { opacity: 0, y: 24 })
    }, heroRef)

    return () => ctx.revert()
  }, [])

  const featured = products.slice(0, 6)

  return (
    <div ref={heroRef}>
      <section className="mx-auto grid max-w-6xl gap-10 px-6 pb-16 pt-14 md:grid-cols-2 md:items-center md:pb-24 md:pt-20">
        <div>
          <p className="hero-eyebrow text-sm text-gold">Realm Limited Company</p>
          <h1 className="mt-4 overflow-hidden font-display text-5xl font-medium leading-[1.05] sm:text-6xl">
            <span className="block overflow-hidden">
              <span className="hero-word inline-block">Skincare,</span>
            </span>
            <span className="block overflow-hidden">
              <span className="hero-word inline-block">considered.</span>
            </span>
          </h1>
          <p className="hero-sub mt-6 max-w-prose text-base leading-relaxed text-bone/60">
            Face, body and wellness products sourced and stocked with care —
            from a bar of turmeric soap to a serum you'll actually finish the
            bottle of.
          </p>
          <Link
            to="/shop"
            className="hero-cta mt-8 inline-block bg-gold px-7 py-3 text-sm font-medium text-ink transition-opacity hover:opacity-90"
          >
            Shop the range
          </Link>
        </div>
        <div className="hero-image aspect-[4/5] overflow-hidden bg-bone/5">
          <img
            src={featured[2].image}
            alt={featured[2].name}
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      <section ref={gridRef} className="mx-auto max-w-6xl px-6 pb-24">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="font-display text-2xl">Featured</h2>
          <Link to="/shop" className="text-sm text-bone/60 hover:text-bone">
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
          {featured.map((product) => (
            <div key={product.id} className="reveal-card">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
