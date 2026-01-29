/**
 * Convert cents (integer) to a formatted dollar string.
 * e.g. 15099 → "$150.99"
 */
export function formatMoney(cents: number): string {
  const dollars = cents / 100
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(dollars)
}

/**
 * Convert a dollar string or number to integer cents.
 * e.g. "150.99" → 15099, 150.99 → 15099
 */
export function dollarsToCents(dollars: string | number): number {
  const num = typeof dollars === 'string' ? parseFloat(dollars) : dollars
  if (isNaN(num)) return 0
  return Math.round(num * 100)
}

/**
 * Convert integer cents to a dollar number.
 * e.g. 15099 → 150.99
 */
export function centsToDollars(cents: number): number {
  return cents / 100
}

/**
 * Calculate line item total in cents.
 */
export function calcLineTotal(quantity: number, unitPriceCents: number): number {
  return quantity * unitPriceCents
}

/**
 * Calculate estimate totals from line items.
 * taxRate is in basis points: 1300 = 13.00%
 */
export function calcEstimateTotals(
  items: Array<{ quantity: number; unit_price_cents: number }>,
  taxRate: number
): { subtotalCents: number; taxCents: number; totalCents: number } {
  const subtotalCents = items.reduce(
    (sum, item) => sum + calcLineTotal(item.quantity, item.unit_price_cents),
    0
  )
  const taxCents = Math.round(subtotalCents * (taxRate / 10000))
  const totalCents = subtotalCents + taxCents
  return { subtotalCents, taxCents, totalCents }
}

/**
 * Map status strings to human-readable labels.
 */
export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: 'Draft',
    sent: 'Sent',
    accepted: 'Accepted',
    declined: 'Declined',
    scheduled: 'Scheduled',
    in_progress: 'In Progress',
    done: 'Done',
    unpaid: 'Unpaid',
    paid: 'Paid',
  }
  return labels[status] ?? status
}

/**
 * Map status to a badge variant color.
 */
export function statusVariant(
  status: string
): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'accepted':
    case 'done':
    case 'paid':
      return 'default'
    case 'sent':
    case 'in_progress':
    case 'scheduled':
      return 'secondary'
    case 'declined':
    case 'unpaid':
      return 'destructive'
    default:
      return 'outline'
  }
}
