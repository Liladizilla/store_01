import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFlutterwave, closePaymentModal } from 'flutterwave-react-v3'
import { useCart } from '../context/CartContext.jsx'
import { formatMoney } from '../components/ProductCard.jsx'
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js'

const emptyForm = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: '',
}

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart()
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState('idle') // idle | creating | paying | verifying | error
  const [error, setError] = useState('')
  // Order created in Supabase, waiting for the Flutterwave modal to fire.
  const [pendingOrder, setPendingOrder] = useState(null)
  const navigate = useNavigate()

  const shipping = subtotal > 0 ? 6 : 0
  const total = subtotal + shipping

  const update = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }))

  const formValid =
    form.fullName.trim() &&
    form.email.trim() &&
    form.phone.trim() &&
    form.address.trim() &&
    form.city.trim() &&
    form.country.trim()

  // useFlutterwave is a hook: it must be called unconditionally on every
  // render, but its config is allowed to change between renders. We feed it
  // a harmless placeholder until an order exists, then swap in the real
  // per-order config (correct amount + tx_ref) once pendingOrder is set.
  const flutterwaveConfig = pendingOrder
    ? {
        public_key: import.meta.env.VITE_FLUTTERWAVE_PUBLIC_KEY,
        tx_ref: pendingOrder.id, // ties the payment straight back to the order row
        amount: total,
        currency: 'USD',
        payment_options: 'card,mobilemoney,ussd',
        customer: {
          email: form.email,
          phone_number: form.phone,
          name: form.fullName,
        },
        customizations: {
          title: 'Realm Limited Company',
          description: `Order ${pendingOrder.id.slice(0, 8)}`,
          logo: `${window.location.origin}/logo.png`,
        },
      }
    : {
        public_key: import.meta.env.VITE_FLUTTERWAVE_PUBLIC_KEY,
        tx_ref: 'placeholder',
        amount: 1,
        currency: 'USD',
        payment_options: 'card',
        customer: { email: 'placeholder@realmstore.com' },
        customizations: { title: 'Realm Limited Company' },
      }

  const triggerPayment = useFlutterwave(flutterwaveConfig)

  // Fires once an order has actually been created — opens the Flutterwave
  // modal with the real config computed above.
  useEffect(() => {
    if (!pendingOrder) return

    setStatus('paying')
    triggerPayment({
      callback: async (response) => {
        closePaymentModal()
        if (response.status === 'successful') {
          try {
            await verifyAndFinish(pendingOrder, response.transaction_id)
          } catch (err) {
            setStatus('error')
            setError(err.message)
          }
        } else {
          setStatus('error')
          setError('Payment was not completed.')
        }
      },
      onClose: () => {
        setStatus((s) => (s === 'paying' ? 'idle' : s))
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingOrder])

  // Step 1 — persist the order in Supabase as "pending" BEFORE any payment
  // is attempted. This is what "orders sync with backend" means in
  // practice: the order exists whether or not payment succeeds, so nothing
  // is lost to a closed tab or a declined card.
  const createPendingOrder = async () => {
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({
        customer_name: form.fullName,
        customer_email: form.email,
        customer_phone: form.phone,
        shipping_address: form.address,
        shipping_city: form.city,
        shipping_country: form.country,
        subtotal,
        shipping_fee: shipping,
        total,
        currency: 'USD',
        status: 'pending',
      })
      .select()
      .single()

    if (orderErr) throw orderErr

    const orderItems = items.map((i) => ({
      order_id: order.id,
      product_id: i.id,
      product_name: i.name,
      unit_price: i.price,
      quantity: i.qty,
    }))

    const { error: itemsErr } = await supabase.from('order_items').insert(orderItems)
    if (itemsErr) throw itemsErr

    return order
  }

  // Step 2 — after Flutterwave reports success client-side, we do NOT trust
  // that alone (a browser console can fake it). We call our own Supabase
  // Edge Function, which re-verifies the transaction directly against
  // Flutterwave's server using the secret key, then flips the order to
  // "paid". This is what makes payment sync trustworthy rather than
  // spoofable from devtools.
  const verifyAndFinish = async (order, transactionId) => {
    setStatus('verifying')
    const { data, error: fnErr } = await supabase.functions.invoke(
      'verify-payment',
      { body: { transaction_id: transactionId, order_id: order.id } }
    )
    if (fnErr || !data?.verified) {
      throw new Error('We could not confirm this payment. Support has been notified.')
    }
    clearCart()
    navigate(`/order-confirmation/${order.id}`)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formValid || items.length === 0) return
    setError('')

    if (!isSupabaseConfigured) {
      setError(
        'Store backend is not connected yet (missing Supabase env vars) — see README before going live.'
      )
      return
    }

    try {
      setStatus('creating')
      const order = await createPendingOrder()
      setPendingOrder(order) // triggers the effect above, which opens Flutterwave
    } catch (err) {
      console.error(err)
      setStatus('error')
      setError(err.message || 'Something went wrong creating your order.')
    }
  }

  if (items.length === 0 && status === 'idle') {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="text-bone/60">Your cart is empty.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="font-display text-3xl">Checkout</h1>

      <div className="mt-10 grid gap-12 md:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Full name" value={form.fullName} onChange={update('fullName')} required />
          <Field label="Email" type="email" value={form.email} onChange={update('email')} required />
          <Field label="Phone (for mobile money)" type="tel" value={form.phone} onChange={update('phone')} required />
          <Field label="Delivery address" value={form.address} onChange={update('address')} required />
          <div className="grid grid-cols-2 gap-4">
            <Field label="City" value={form.city} onChange={update('city')} required />
            <Field label="Country" value={form.country} onChange={update('country')} required />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!formValid || status === 'creating' || status === 'paying' || status === 'verifying'}
            className="w-full bg-gold py-3 text-sm font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {status === 'creating' && 'Creating your order…'}
            {status === 'paying' && 'Waiting for payment…'}
            {status === 'verifying' && 'Confirming payment…'}
            {(status === 'idle' || status === 'error') && `Pay ${formatMoney(total)}`}
          </button>
        </form>

        <div className="border border-line p-6">
          <h2 className="font-display text-lg">Order summary</h2>
          <ul className="mt-4 space-y-3">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between text-sm">
                <span className="text-bone/70">
                  {i.name} × {i.qty}
                </span>
                <span>{formatMoney(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between text-bone/60">
              <span>Subtotal</span>
              <span>{formatMoney(subtotal)}</span>
            </div>
            <div className="flex justify-between text-bone/60">
              <span>Shipping</span>
              <span>{formatMoney(shipping)}</span>
            </div>
            <div className="flex justify-between font-medium text-bone">
              <span>Total</span>
              <span>{formatMoney(total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, type = 'text', value, onChange, required }) {
  return (
    <label className="block">
      <span className="text-sm text-bone/70">{label}</span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        className="mt-1 w-full border border-line bg-transparent px-3 py-2 text-sm text-bone outline-none focus:border-gold"
      />
    </label>
  )
}
