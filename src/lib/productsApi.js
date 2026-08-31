// src/lib/productsApi.js
//
// Single source of truth for loading products. Components call these
// functions instead of importing the static seed directly, so the storefront
// reads live stock/prices from Supabase once it's configured, and falls back
// to the static catalog (src/data/products.js) during local development or
// before the DB is seeded. Both sources are normalized to the same shape,
// so the rest of the app never needs to care where products came from.

import { supabase, isSupabaseConfigured } from './supabaseClient.js'
import { products as seedProducts } from '../data/products.js'

// Inline fallback used when a product has neither an imported image (static
// seed) nor an image_url (DB row). Warm ink + gold so a missing photo never
// breaks the layout or shows a broken-image glyph.
const PLACEHOLDER_IMAGE =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'>
      <rect width='100%' height='100%' fill='#15140F'/>
      <rect x='16' y='16' width='768' height='968' fill='none' stroke='#33321F' stroke-width='2'/>
      <text x='50%' y='50%' fill='#8C6420' font-family='Georgia, serif' font-size='48'
        text-anchor='middle' dominant-baseline='middle'>Realm</text>
    </svg>`
  )

// The static seed and DB rows use different keys for the photo (`image` vs
// `image_url`). Normalize both to the `image` field the components expect,
// and coerce price/stock to numbers since the DB returns numerics as strings
// in some drivers.
function normalizeProduct(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    currency: row.currency || 'USD',
    image: row.image_url || row.image || PLACEHOLDER_IMAGE,
    tagline: row.tagline,
    description: row.description,
    stock: Number.isFinite(Number(row.stock)) ? Number(row.stock) : 0,
  }
}

export async function fetchProducts() {
  if (!isSupabaseConfigured) {
    return seedProducts.map(normalizeProduct)
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true })

  if (error || !data || data.length === 0) {
    console.warn('[Realm] Failed to load products from Supabase — using static catalog.', error)
    return seedProducts.map(normalizeProduct)
  }

  return data.map(normalizeProduct)
}

export async function fetchProductById(id) {
  if (!isSupabaseConfigured) {
    const found = seedProducts.find((p) => p.id === id)
    return found ? normalizeProduct(found) : null
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle()

  if (error || !data) {
    console.warn('[Realm] Failed to load product from Supabase — falling back.', error)
    const found = seedProducts.find((p) => p.id === id)
    return found ? normalizeProduct(found) : null
  }

  return normalizeProduct(data)
}
