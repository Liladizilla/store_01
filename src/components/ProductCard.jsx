import { Link } from 'react-router-dom'

export function formatMoney(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

export default function ProductCard({ product }) {
  return (
    <Link
      to={`/product/${product.id}`}
      className="product-card group block"
    >
      <div className="aspect-[4/5] overflow-hidden bg-bone/5">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg leading-snug">{product.name}</h3>
          <p className="mt-1 text-sm text-bone/50">{product.tagline}</p>
        </div>
        <p className="whitespace-nowrap text-sm font-medium text-gold">
          {formatMoney(product.price, product.currency)}
        </p>
      </div>
    </Link>
  )
}
