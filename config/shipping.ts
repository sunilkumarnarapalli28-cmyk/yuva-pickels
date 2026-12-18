/**
 * India shipping settings, prepared for a future Delhivery One rate lookup.
 *
 * Live Delhivery access has NOT been verified, so `liveRates.enabled` is false
 * and no charge is shown until Sunil either confirms one manually or turns on
 * a verified lookup. With nothing configured the storefront shows
 * "Delivery charge pending" and still lets the customer submit the request.
 */
export const shippingConfig = {
  provider: 'delhivery-one',

  liveRates: {
    enabled: false,
    /** Server-side endpoint (functions/api/shipping-rate.js). Holds the Delhivery token. */
    endpoint: process.env.NEXT_PUBLIC_SHIPPING_RATE_ENDPOINT?.trim() || '/api/shipping-rate',
  },

  /** Dispatch PIN code, used by the live lookup. */
  originPincode: '', // [to be added by Sunil]

  /** Added to every parcel when working out weight. */
  packagingWeightGrams: 150,

  /**
   * Optional manual slabs (INR). Leave empty to keep delivery "pending".
   * Example: [{ upToGrams: 500, charge: 60 }, { upToGrams: 1000, charge: 90 }]
   */
  manualSlabs: [] as { upToGrams: number; charge: number }[],
} as const
