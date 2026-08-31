import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useCart } from '../context/CartContext.jsx'
import { formatMoney } from './ProductCard.jsx'

export default function CartDrawer() {
  const { items, isOpen, setIsOpen, setQty, removeItem, subtotal } = useCart()
  const panelRef = useRef(null)
  const overlayRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!panelRef.current || !overlayRef.current) return

    if (isOpen) {
      gsap.set(panelRef.current, { display: 'flex' })
      gsap.set(overlayRef.current, { display: 'block' })
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: 'power1.out' }
      )
      gsap.fromTo(
        panelRef.current,
        { x: '100%' },
        { x: '0%', duration: 0.45, ease: 'power3.out' }
      )
    } else if (panelRef.current.style.display !== 'none') {
      gsap.to(overlayRef.current, {
        opacity: 0,
        duration: 0.2,
        ease: 'power1.in',
        onComplete: () => gsap.set(overlayRef.current, { display: 'none' }),
      })
      gsap.to(panelRef.current, {
        x: '100%',
        duration: 0.35,
        ease: 'power3.in',
        onComplete: () => gsap.set(panelRef.current, { display: 'none' }),
      })
    }
  }, [isOpen])

  const goToCheckout = () => {
    setIsOpen(false)
    navigate('/checkout')
  }

  return (
    <>
      <div
        ref={overlayRef}
        onClick={() => setIsOpen(false)}
        className="fixed inset-0 z-50 hidden bg-ink/70"
        style={{ display: 'none' }}
      />
      <aside
        ref={panelRef}
        className="fixed right-0 top-0 z-50 hidden h-full w-full max-w-md flex-col bg-ink border-l border-line"
        style={{ display: 'none' }}
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-xl">Your cart</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="text-sm text-bone/60 hover:text-bone"
            aria-label="Close cart"
          >
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <p className="mt-8 text-sm text-bone/50">
              Nothing here yet. Add a product to get started.
            </p>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-16 flex-shrink-0 object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm leading-snug">{item.name}</p>
                      <p className="whitespace-nowrap text-sm text-gold">
                        {formatMoney(item.price * item.qty, item.currency)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center border border-line">
                        <button
                          className="px-2 py-1 text-bone/70 hover:text-bone"
                          onClick={() => setQty(item.id, item.qty - 1)}
                          aria-label={`Reduce quantity of ${item.name}`}
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center text-sm">
                          {item.qty}
                        </span>
                        <button
                          className="px-2 py-1 text-bone/70 hover:text-bone"
                          onClick={() => setQty(item.id, item.qty + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-bone/40 hover:text-bone/70"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="border-t border-line px-6 py-5">
          <div className="mb-4 flex items-center justify-between text-sm">
            <span className="text-bone/60">Subtotal</span>
            <span className="font-medium">{formatMoney(subtotal)}</span>
          </div>
          <button
            onClick={goToCheckout}
            disabled={items.length === 0}
            className="w-full bg-gold py-3 text-sm font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-30"
          >
            Checkout
          </button>
        </div>
      </aside>
    </>
  )
}
