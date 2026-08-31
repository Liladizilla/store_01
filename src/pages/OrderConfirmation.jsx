import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { formatMoney } from '../components/ProductCard.jsx'

export default function OrderConfirmation() {
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      const [{ data: orderRow }, { data: itemRows }] = await Promise.all([
        supabase.from('orders').select('*').eq('id', orderId).single(),
        supabase.from('order_items').select('*').eq('order_id', orderId),
      ])
      if (!active) return
      setOrder(orderRow)
      setItems(itemRows || [])
      setLoading(false)
    }
    load()
    return () => {
      active = false
    }
  }, [orderId])

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center text-bone/50">
        Loading your order…
      </div>
    )
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="text-bone/60">We couldn't find that order.</p>
        <Link to="/shop" className="mt-4 inline-block text-gold hover:underline">
          Back to shop
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-20 text-center">
      <p className="text-sm text-gold">
        {order.status === 'paid' ? 'Payment confirmed' : 'Order received'}
      </p>
      <h1 className="mt-3 font-display text-3xl">
        Thank you, {order.customer_name.split(' ')[0]}.
      </h1>
      <p className="mt-3 text-sm text-bone/60">
        Order <span className="text-bone">#{order.id.slice(0, 8)}</span> —
        we've sent a confirmation to {order.customer_email}.
      </p>

      <div className="mt-10 border border-line p-6 text-left">
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between text-sm">
              <span className="text-bone/70">
                {i.product_name} × {i.quantity}
              </span>
              <span>{formatMoney(i.unit_price * i.quantity, order.currency)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-line pt-4 text-sm font-medium">
          <span>Total</span>
          <span>{formatMoney(order.total, order.currency)}</span>
        </div>
      </div>

      <Link
        to="/shop"
        className="mt-8 inline-block bg-gold px-7 py-3 text-sm font-medium text-ink transition-opacity hover:opacity-90"
      >
        Continue shopping
      </Link>
    </div>
  )
}
