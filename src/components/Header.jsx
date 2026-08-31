import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'

export default function Header() {
  const { count, setIsOpen } = useCart()

  const linkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors ${
      isActive ? 'text-gold' : 'text-bone/70 hover:text-bone'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="font-display text-2xl font-medium">
          Realm
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/shop" className={linkClass}>
            Shop
          </NavLink>
          <NavLink to="/shop?category=Face" className={linkClass}>
            Face
          </NavLink>
          <NavLink to="/shop?category=Body" className={linkClass}>
            Body
          </NavLink>
          <NavLink to="/shop?category=Wellness" className={linkClass}>
            Wellness
          </NavLink>
        </nav>

        <button
          onClick={() => setIsOpen(true)}
          className="relative flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-bone/80 transition-colors hover:border-gold hover:text-bone"
          aria-label={`Open cart, ${count} items`}
        >
          Cart
          {count > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-xs font-medium text-ink">
              {count}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
