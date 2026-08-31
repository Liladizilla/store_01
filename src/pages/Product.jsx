import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import gsap from 'gsap'
import { getProduct } from '../data/products.js'
import { formatMoney } from '../components/ProductCard.jsx'
import { useCart } from '../context/CartContext.jsx'

export default function Product() {
  const { id } = useParams()
  const product = getProduct(id)
  const { addItem } = useCart()
  const [qty, setQty] = useState(1)
  const imgRef = useRef(null)

  useEffect(() => {
    if (!imgRef.current) return
    gsap.fromTo(
      imgRef.current,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }
    )
  }, [id])

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="text-bone/60">This product isn't in the catalog.</p>
        <Link to="/shop" className="mt-4 inline-block text-gold hover:underline">
          Back to shop
        </Link>
      </div>
    )
  }

  const outOfStock = product.stock <= 0

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <div className="grid gap-12 md:grid-cols-2">
        <div ref={imgRef} className="aspect-[4/5] overflow-hidden bg-bone/5">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        <div>
          <p className="text-sm text-gold">{product.category}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight">
            {product.name}
          </h1>
          <p className="mt-3 text-lg">{formatMoney(product.price, product.currency)}</p>
          <p className="mt-6 max-w-prose text-sm leading-relaxed text-bone/60">
            {product.description}
          </p>

          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center border border-line">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 py-2 text-bone/70 hover:text-bone"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="min-w-8 text-center text-sm">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                className="px-3 py-2 text-bone/70 hover:text-bone"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              onClick={() => addItem(product, qty)}
              disabled={outOfStock}
              className="flex-1 bg-gold py-3 text-sm font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-30 sm:flex-none sm:px-8"
            >
              {outOfStock ? 'Out of stock' : 'Add to cart'}
            </button>
          </div>

          {!outOfStock && product.stock <= 5 && (
            <p className="mt-3 text-xs text-gold">
              Only {product.stock} left in stock.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
