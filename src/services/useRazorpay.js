// useRazorpay
// Loads Razorpay checkout.js script dynamically (once) and exposes openCheckout()
// Usage: const { openCheckout } = useRazorpay()

import { useCallback } from 'react'

const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js'

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${RAZORPAY_SCRIPT}"]`)) {
      resolve(true)
      return
    }
    const script = document.createElement('script')
    script.src   = RAZORPAY_SCRIPT
    script.onload  = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export function useRazorpay() {

  // options shape:
  // {
  //   key:         string        — Razorpay keyId from backend
  //   amount:      number        — in paise
  //   currency:    string        — 'INR'
  //   orderId:     string        — razorpayOrderId from backend
  //   name:        string        — app name shown in popup
  //   description: string        — e.g. movie name
  //   image:       string        — app logo URL (optional)
  //   prefill:     { name, email, contact }
  //   onSuccess:   fn({ razorpay_payment_id, razorpay_order_id, razorpay_signature })
  //   onFailure:   fn(error)
  //   onDismiss:   fn()
  // }

  const openCheckout = useCallback(async (options) => {
    const loaded = await loadRazorpayScript()
    if (!loaded) {
      options.onFailure?.('Could not load Razorpay. Check your internet connection.')
      return
    }

    const rzp = new window.Razorpay({
      key:         options.key,
      amount:      options.amount,
      currency:    options.currency || 'INR',
      order_id:    options.orderId,
      name:        options.name        || 'CineReserve',
      description: options.description || 'Movie Ticket Booking',
      image:       options.image       || '',
      prefill: {
        name:    options.prefill?.name    || '',
        email:   options.prefill?.email   || '',
        contact: options.prefill?.contact || ''
      },
      theme: {
        color: '#1b2a4a'   // matches your brand navy
      },
      handler: function (response) {
        // Razorpay success — response has:
        // { razorpay_payment_id, razorpay_order_id, razorpay_signature }
        options.onSuccess?.(response)
      },
      modal: {
        ondismiss: function () {
          options.onDismiss?.()
        }
      }
    })

    rzp.on('payment.failed', function (response) {
      options.onFailure?.(response.error?.description || 'Payment failed')
    })

    rzp.open()
  }, [])

  return { openCheckout }
}