import { siteConfig } from '@/config/site'
import { inr } from './pricing'
import { itemsSummary, type OrderRecord } from './orders'

/**
 * Message templates for customer WhatsApp and SMS updates.
 *
 * In this draft nothing is sent: these are rendered as previews only. When a
 * provider is connected (see functions/api/notify.js), the same templates are
 * what gets delivered. WhatsApp carries the detail; SMS is the short version.
 */
export type NotificationEvent = 'order-received' | 'international-quote' | 'expected-arrival'

export interface MessageTemplate {
  event: NotificationEvent
  title: string
  trigger: string
  whatsapp: string
  sms: string
}

const sign = `- Sunil, ${siteConfig.shortName}`

export function orderReceived(order: OrderRecord): MessageTemplate {
  const intl = order.region === 'international'
  return {
    event: 'order-received',
    title: 'Order received',
    trigger: 'Sent when the customer submits an order request.',
    whatsapp: [
      `Hi ${order.customer.name}, thank you for your YUVA order request ${order.reference}.`,
      '',
      `Items: ${itemsSummary(order)}`,
      `Item subtotal: ${inr(order.subtotal)}`,
      intl
        ? "We'll confirm the cargo delivery charge and send your full total and payment link here on WhatsApp."
        : order.deliveryCharge === null
          ? "We'll confirm your delivery charge and final total here shortly. You can pay once it is confirmed."
          : `Delivery: ${inr(order.deliveryCharge)}. Total to pay: ${inr(order.total ?? order.subtotal)}.`,
      '',
      sign,
    ].join('\n'),
    sms: `YUVA: Thanks ${order.customer.name}! Order ${order.reference} received. We will confirm delivery and total on WhatsApp.`,
  }
}

export function internationalQuote(order: OrderRecord, cargo: number, paymentLink: string): MessageTemplate {
  const total = order.subtotal + cargo
  return {
    event: 'international-quote',
    title: 'International quote and payment link',
    trigger: 'Sent by Sunil after he fills in the cargo charge and payment link in the sheet.',
    whatsapp: [
      `Hi ${order.customer.name}, here is your final quote for order ${order.reference}.`,
      '',
      `Item subtotal: ${inr(order.subtotal)}`,
      `Cargo delivery: ${inr(cargo)}`,
      `Total: ${inr(total)}`,
      '',
      `Pay securely here: ${paymentLink}`,
      '',
      sign,
    ].join('\n'),
    sms: `YUVA: Your quote for ${order.reference} is ${inr(total)}. Payment link sent on WhatsApp.`,
  }
}

export function expectedArrival(order: OrderRecord, arrival: string): MessageTemplate {
  return {
    event: 'expected-arrival',
    title: 'Expected arrival date',
    trigger: 'Sent only when Sunil enters an expected arrival date in the sheet. Customers cannot set this.',
    whatsapp: [
      `Hi ${order.customer.name}, your YUVA order ${order.reference} has been shipped.`,
      `Expected arrival: ${arrival}.`,
      '',
      sign,
    ].join('\n'),
    sms: `YUVA: Order ${order.reference} shipped. Expected arrival: ${arrival}.`,
  }
}

export const sampleOrder: OrderRecord = {
  reference: 'YUVA-IN-261218-SAMPLE',
  region: 'india',
  createdAt: '2026-12-18T10:00:00.000Z',
  customer: {
    name: 'Sample Customer',
    phone: '9876543210',
    email: 'sample@example.com',
    address: '12 Sample Street',
    city: 'Visakhapatnam',
    state: 'Andhra Pradesh',
    postal: '530026',
    country: 'India',
  },
  lines: [
    { name: 'Chicken Pickle', size: '500 g', qty: 1, unitOriginal: 600, unitFinal: 540, lineTotal: 540, note: 'Less oil please' },
    { name: 'Mango Avakaya', size: '250 g', qty: 2, unitOriginal: 150, unitFinal: 150, lineTotal: 300, note: '' },
  ],
  originalSubtotal: 900,
  subtotal: 840,
  discountTotal: 60,
  deliveryCharge: null,
  total: null,
  status: 'Delivery charge pending',
}
