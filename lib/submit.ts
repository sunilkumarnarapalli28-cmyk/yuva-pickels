import {
  integrations,
  isGoogleFormReady,
  isPaymentFormReady,
  type GoogleFormConfig,
} from '@/config/integrations'
import { itemsSummary, type OrderRecord, type SubmitMode } from './orders'

export interface SubmitResult {
  mode: SubmitMode
  message?: string
}

/** Google Forms accepts cross-origin form posts but returns an opaque response. */
async function postToGoogleForm(
  form: GoogleFormConfig,
  values: Record<string, string>,
): Promise<void> {
  const body = new URLSearchParams()
  for (const [field, entry] of Object.entries(form.entries)) {
    body.set(entry, values[field] ?? '')
  }
  await fetch(form.formResponseUrl, { method: 'POST', mode: 'no-cors', body })
}

export async function submitOrder(order: OrderRecord): Promise<SubmitResult> {
  if (order.region === 'india') {
    const cfg = integrations.indiaOrders
    if (!cfg.enabled) {
      return { mode: 'draft', message: 'Order saving is switched off in this draft, so nothing was sent.' }
    }
    try {
      const res = await fetch(cfg.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      })
      if (!res.ok) throw new Error(String(res.status))
      return { mode: 'sent' }
    } catch {
      return { mode: 'failed', message: 'We could not save your order. Please try again or message us on WhatsApp.' }
    }
  }

  const form = integrations.internationalForm
  if (!isGoogleFormReady(form)) {
    return { mode: 'draft', message: 'The international order form is not connected in this draft, so nothing was sent.' }
  }
  try {
    await postToGoogleForm(form, {
      reference: order.reference,
      name: order.customer.name,
      phone: order.customer.phone,
      email: order.customer.email,
      country: order.customer.country,
      address: order.customer.address,
      city: order.customer.city,
      province: order.customer.state,
      postalCode: order.customer.postal,
      cartSummary: itemsSummary(order),
      productSubtotal: String(order.subtotal),
    })
    return { mode: 'sent' }
  } catch {
    return { mode: 'failed', message: 'We could not send your request. Please try again or message us on WhatsApp.' }
  }
}

export async function submitCustomRequest(values: {
  name: string
  phone: string
  email: string
  location: string
  request: string
}): Promise<SubmitResult> {
  const form = integrations.customRequestForm
  if (!isGoogleFormReady(form)) {
    return { mode: 'draft', message: 'The custom request form is not connected in this draft, so nothing was sent.' }
  }
  try {
    await postToGoogleForm(form, values)
    return { mode: 'sent' }
  } catch {
    return { mode: 'failed', message: 'We could not send your request. Please try again or message us on WhatsApp.' }
  }
}

/** Link to the "I've Paid" Google Form with the reference and amount prefilled. */
export function paymentReportedUrl(reference: string, expectedAmount: number): string | null {
  if (!isPaymentFormReady()) return null
  const f = integrations.paymentReportedForm
  const params = new URLSearchParams({ usp: 'pp_url' })
  params.set(f.entries.reference, reference)
  params.set(f.entries.expectedAmount, String(expectedAmount))
  return `${f.viewFormUrl}?${params.toString()}`
}
