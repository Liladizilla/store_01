import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { products, categories } from '../data/products.js'
import ProductCard from '../components/ProductCard.jsx'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const activeCategory = params.get('category')

  const filtered = useMemo(() => {
    if (!activeCategory) return products
    return products.filter((p) => p.category === activeCategory)
  }, [activeCategory])

  const setCategory = (category) => {
    if (!category) {
      setParams({})
    } else {
      setParams({ category })
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-display text-3xl">Shop</h1>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategory(null)}
            className={`px-4 py-2 text-sm transition-colors ${
              !activeCategory
                ? 'bg-gold text-ink'
                : 'border border-line text-bone/70 hover:border-gold hover:text-bone'
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-4 py-2 text-sm transition-colors ${
                activeCategory === c
                  ? 'bg-gold text-ink'
                  : 'border border-line text-bone/70 hover:border-gold hover:text-bone'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-bone/50">
          No products in this category yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
