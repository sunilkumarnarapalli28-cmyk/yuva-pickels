/**
 * Editable integration settings.
 *
 * Everything here ships DISABLED. Values can be filled in below or supplied as
 * NEXT_PUBLIC_* build variables in Cloudflare Pages (none of them are secrets).
 * Secrets (provider tokens, API keys) never go here - they live only in the
 * server-side Pages Functions under /functions, as Cloudflare environment secrets.
 */

const env = (value: string | undefined) => value?.trim() ?? ''

export interface GoogleFormConfig {
  /** https://docs.google.com/forms/d/e/<FORM_ID>/formResponse */
  formResponseUrl: string
  /** Map of our field names to the form's `entry.<id>` names. Empty = not mapped yet. */
  entries: Record<string, string>
}

export const integrations = {
  /** Google Sheet tab names the order workflow writes to. */
  sheetTabs: {
    indiaOrders: 'India Orders',
    internationalOrders: 'International Orders',
    customRequests: 'Custom Requests',
  },

  /**
   * India orders: JSON POST to a server-side endpoint (see functions/api/orders.js),
   * which forwards to a Google Sheet via an Apps Script web app.
   */
  indiaOrders: {
    enabled: false,
    endpoint: env(process.env.NEXT_PUBLIC_ORDERS_ENDPOINT) || '/api/orders',
  },

  /** International requests: collected through a Google Form -> "International Orders" tab. */
  internationalForm: {
    formResponseUrl: env(process.env.NEXT_PUBLIC_INTL_FORM_URL),
    entries: {
      reference: '',
      name: '',
      phone: '',
      email: '',
      country: '',
      address: '',
      city: '',
      province: '',
      postalCode: '',
      cartSummary: '',
      productSubtotal: '',
    },
  } satisfies GoogleFormConfig,

  /** Custom requests: Google Form -> "Custom Requests" tab. */
  customRequestForm: {
    formResponseUrl: env(process.env.NEXT_PUBLIC_CUSTOM_FORM_URL),
    entries: {
      name: '',
      phone: '',
      email: '',
      location: '',
      request: '',
    },
  } satisfies GoogleFormConfig,

  /**
   * "I've Paid" form (opens in a new tab with the order reference and expected
   * amount prefilled). Responses are recorded as "Payment reported".
   */
  paymentReportedForm: {
    /** https://docs.google.com/forms/d/e/<FORM_ID>/viewform */
    viewFormUrl: env(process.env.NEXT_PUBLIC_PAYMENT_FORM_URL),
    entries: {
      reference: '', // e.g. entry.1234567890
      expectedAmount: '', // e.g. entry.0987654321
    },
  },

  /** India prepaid UPI. Shown only after the total is confirmed AND these are set. */
  upi: {
    upiId: env(process.env.NEXT_PUBLIC_UPI_ID),
    payeeName: 'YUVA Homemade Pickles',
    /** Path to Sunil's QR image under /public, e.g. /images/payment/upi-qr.png */
    qrImagePath: env(process.env.NEXT_PUBLIC_UPI_QR_PATH),
  },

  /** WhatsApp + SMS. Messages stay draft previews until a provider is connected server-side. */
  notifications: {
    enabled: false,
    endpoint: env(process.env.NEXT_PUBLIC_NOTIFY_ENDPOINT) || '/api/notify',
    whatsappProvider: '', // e.g. "meta-cloud-api", "twilio" (configured in /functions)
    smsProvider: '', // e.g. "msg91", "twilio"
  },

  /** Customer accounts are not switched on until the purpose and auth provider are confirmed. */
  accounts: {
    enabled: false,
    provider: '',
  },
} as const

export function isGoogleFormReady(form: GoogleFormConfig): boolean {
  return Boolean(form.formResponseUrl) && Object.values(form.entries).every(Boolean)
}

export function isUpiReady(): boolean {
  return Boolean(integrations.upi.upiId && integrations.upi.qrImagePath)
}

export function isPaymentFormReady(): boolean {
  const f = integrations.paymentReportedForm
  return Boolean(f.viewFormUrl && f.entries.reference && f.entries.expectedAmount)
}
