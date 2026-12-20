import crypto from 'crypto'
import db from '../config/db.js'

const CINETPAY_INIT_URL = process.env.CINETPAY_INIT_URL || 'https://api-checkout.cinetpay.com/v2/payment'
const CINETPAY_CHECK_URL = process.env.CINETPAY_CHECK_URL || 'https://api-checkout.cinetpay.com/v2/payment/check'

export async function initiateCinetPayPayment({ orderId, user, shipping }) {
  const idempotencyKey = `order-${orderId}-cinetpay`
  const conn = await db.getConnection()

  try {
    await conn.beginTransaction()

    // Verrouille la commande pour éviter deux initialisations simultanées
    const [orders] = await conn.execute(
      'SELECT id, user_id, total, payment_status, payment_ref FROM orders WHERE id = ? FOR UPDATE',
      [orderId]
    )
    const order = orders[0]
    if (!order) throw new Error('ORDER_NOT_FOUND')
    if (order.payment_status === 'paid') {
      await conn.commit()
      return { alreadyPaid: true, orderId }
    }

    // Idempotence : si une tentative existe déjà pour cette commande, on la réutilise
    const [existing] = await conn.execute(
      'SELECT transaction_id, payment_url, status FROM payments WHERE idempotency_key = ? LIMIT 1',
      [idempotencyKey]
    )
    if (existing.length > 0 && existing[0].payment_url) {
      await conn.commit()
      return {
        transactionId: existing[0].transaction_id,
        paymentUrl: existing[0].payment_url,
        idempotentReplay: true
      }
    }

    const transactionId = `CMD${orderId}_${Date.now()}`
    const amount = Math.round(Number(order.total)) // XAF entier (ex. 15000)

    const payload = {
      apikey: process.env.CINETPAY_API_KEY,
      site_id: process.env.CINETPAY_SITE_ID,
      transaction_id: transactionId,
      amount,
      currency: process.env.CINETPAY_CURRENCY || 'XAF',
      description: `Commande #${orderId}`,
      customer_id: String(user.id),
      customer_name: shipping.fullName,
      customer_phone_number: shipping.phone,
      notify_url: `${process.env.API_PUBLIC_URL}/api/payments/cinetpay/webhook`,
      return_url: `${process.env.CLIENT_URL}/orders?orderId=${orderId}`,
      channels: 'MOBILE_MONEY',
      lang: 'fr'
    }

    const response = await fetch(CINETPAY_INIT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    const data = await response.json()

    const paymentUrl = data?.data?.payment_url
    const paymentToken = data?.data?.payment_token || null
    if (!response.ok || !paymentUrl) {
      await conn.rollback()
      throw new Error('CINETPAY_INIT_FAILED')
    }

    await conn.execute(
      `INSERT INTO payments (order_id, provider, transaction_id, idempotency_key, amount, currency, status, payment_token, payment_url)
       VALUES (?, 'cinetpay', ?, ?, ?, ?, 'pending', ?, ?)`,
      [orderId, transactionId, idempotencyKey, order.total, payload.currency, paymentToken, paymentUrl]
    )

    await conn.execute(
      "UPDATE orders SET payment_status = 'pending', payment_ref = ? WHERE id = ?",
      [transactionId, orderId]
    )

    await conn.commit()
    return { transactionId, paymentUrl, idempotentReplay: false }
  } catch (err) {
    try { await conn.rollback() } catch (_) {}
    throw err
  } finally {
    conn.release()
  }
}

export async function handleCinetPayWebhook(body) {
  const transactionId = String(body?.cpm_trans_id || body?.transaction_id || '').trim()
  if (!transactionId) return { ignored: true, reason: 'missing_transaction_id' }

  const payloadHash = crypto.createHash('sha256').update(JSON.stringify(body)).digest('hex')

  // 1. Vérification canonique auprès de CinetPay (ne jamais se fier au POST seul)
  const checkRes = await fetch(CINETPAY_CHECK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apikey: process.env.CINETPAY_API_KEY,
      site_id: process.env.CINETPAY_SITE_ID,
      transaction_id: transactionId
    })
  })
  const checkData = await checkRes.json()
  const remoteStatus = checkData?.data?.status // ex. 'ACCEPTED'

  const conn = await db.getConnection()
  try {
    await conn.beginTransaction()

    const [payments] = await conn.execute(
      'SELECT id, order_id, amount, status, last_webhook_hash FROM payments WHERE transaction_id = ? FOR UPDATE',
      [transactionId]
    )
    const payment = payments[0]
    if (!payment) {
      await conn.commit()
      return { ignored: true, reason: 'unknown_transaction' }
    }

    // Idempotence webhook : déjà payé ou même notification déjà traitée
    if (payment.status === 'paid' || payment.last_webhook_hash === payloadHash) {
      await conn.commit()
      return { ok: true, idempotentReplay: true }
    }

    const remoteAmount = Number(checkData?.data?.amount ?? payment.amount)
    const expectedAmount = Number(payment.amount)

    if (remoteStatus === 'ACCEPTED' && Math.abs(remoteAmount - expectedAmount) < 0.01) {
      await conn.execute(
        "UPDATE payments SET status = 'paid', last_webhook_hash = ? WHERE id = ?",
        [payloadHash, payment.id]
      )
      await conn.execute(
        "UPDATE orders SET status = 'paid', payment_status = 'paid', payment_ref = ? WHERE id = ? AND payment_status <> 'paid'",
        [transactionId, payment.order_id]
      )
    } else if (remoteStatus === 'REFUSED' || remoteStatus === 'CANCELLED') {
      await conn.execute(
        "UPDATE payments SET status = 'failed', last_webhook_hash = ? WHERE id = ?",
        [payloadHash, payment.id]
      )
      await conn.execute(
        "UPDATE orders SET payment_status = 'failed' WHERE id = ? AND payment_status <> 'paid'",
        [payment.order_id]
      )
    }

    await conn.commit()
    return { ok: true, idempotentReplay: false }
  } catch (err) {
    try { await conn.rollback() } catch (_) {}
    throw err
  } finally {
    conn.release()
  }
}