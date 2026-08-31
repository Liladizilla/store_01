// supabase/functions/verify-payment/index.ts
//
// Called by the storefront right after Flutterwave's client-side modal
// reports "successful". Never trust that callback alone — it runs in the
// buyer's browser and can be spoofed from devtools. This function re-checks
// the transaction directly against Flutterwave's server using the secret
// key (which never reaches the browser), confirms the amount and currency
// match the order we created, and only then marks the order "paid".
//
// Deploy: supabase functions deploy verify-payment
// Secrets: supabase secrets set FLUTTERWAVE_SECRET_KEY=FLWSECK-xxxxx
//
// Required secrets (set via `supabase secrets set`):
//   FLUTTERWAVE_SECRET_KEY   — from the Flutterwave dashboard, live or test
//   SUPABASE_URL             — auto-provided by the platform
//   SUPABASE_SERVICE_ROLE_KEY — auto-provided by the platform

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4'

const FLW_SECRET_KEY = Deno.env.get('FLUTTERWAVE_SECRET_KEY')!
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { transaction_id, order_id } = await req.json()
    if (!transaction_id || !order_id) {
      return json({ verified: false, reason: 'missing transaction_id or order_id' }, 400)
    }

    const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)

    // 1. Load the order we created before payment started.
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .select('*')
      .eq('id', order_id)
      .single()

    if (orderErr || !order) {
      return json({ verified: false, reason: 'order not found' }, 404)
    }

    if (order.status === 'paid') {
      // Already verified (e.g. duplicate call) — treat as success, don't
      // re-charge or double-count.
      return json({ verified: true, already_processed: true })
    }

    // 2. Ask Flutterwave directly: what really happened with this transaction?
    const flwRes = await fetch(
      `https://api.flutterwave.com/v3/transactions/${transaction_id}/verify`,
      { headers: { Authorization: `Bearer ${FLW_SECRET_KEY}` } }
    )
    const flwData = await flwRes.json()

    const tx = flwData?.data
    const isSuccessful = flwData?.status === 'success' && tx?.status === 'successful'
    const amountMatches = tx && Number(tx.amount) >= Number(order.total)
    const currencyMatches = tx && tx.currency === order.currency
    const refMatches = tx && tx.tx_ref === order.id

    if (!isSuccessful || !amountMatches || !currencyMatches || !refMatches) {
      await supabase.from('orders').update({ status: 'failed' }).eq('id', order_id)
      return json({
        verified: false,
        reason: 'transaction did not match order (amount, currency, ref, or status mismatch)',
      })
    }

    // 3. Only now — verified server-to-server — flip the order to paid and
    // decrement stock for each line item.
    await supabase
      .from('orders')
      .update({
        status: 'paid',
        flutterwave_transaction_id: String(transaction_id),
        paid_at: new Date().toISOString(),
      })
      .eq('id', order_id)

    const { data: items } = await supabase
      .from('order_items')
      .select('product_id, quantity')
      .eq('order_id', order_id)

    for (const item of items ?? []) {
      if (!item.product_id) continue
      await supabase.rpc('decrement_stock', {
        p_product_id: item.product_id,
        p_qty: item.quantity,
      })
    }

    return json({ verified: true })
  } catch (err) {
    console.error(err)
    return json({ verified: false, reason: 'internal error' }, 500)
  }
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
