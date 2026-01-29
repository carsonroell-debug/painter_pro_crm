import { describe, it, expect } from 'vitest'
import {
  formatMoney,
  dollarsToCents,
  centsToDollars,
  calcLineTotal,
  calcEstimateTotals,
  statusLabel,
  statusVariant,
} from './format'

describe('formatMoney', () => {
  it('formats zero cents', () => {
    expect(formatMoney(0)).toBe('$0.00')
  })

  it('formats whole dollar amounts', () => {
    expect(formatMoney(10000)).toBe('$100.00')
  })

  it('formats amounts with cents', () => {
    expect(formatMoney(15099)).toBe('$150.99')
  })

  it('formats large amounts with comma separator', () => {
    expect(formatMoney(1000000)).toBe('$10,000.00')
  })

  it('formats single cent', () => {
    expect(formatMoney(1)).toBe('$0.01')
  })
})

describe('dollarsToCents', () => {
  it('converts string dollar amount to cents', () => {
    expect(dollarsToCents('150.99')).toBe(15099)
  })

  it('converts number to cents', () => {
    expect(dollarsToCents(150.99)).toBe(15099)
  })

  it('handles whole dollars', () => {
    expect(dollarsToCents('100')).toBe(10000)
  })

  it('handles invalid input', () => {
    expect(dollarsToCents('abc')).toBe(0)
  })

  it('rounds to avoid floating point issues', () => {
    expect(dollarsToCents(19.99)).toBe(1999)
  })
})

describe('centsToDollars', () => {
  it('converts cents to dollars', () => {
    expect(centsToDollars(15099)).toBe(150.99)
  })

  it('converts zero', () => {
    expect(centsToDollars(0)).toBe(0)
  })
})

describe('calcLineTotal', () => {
  it('calculates quantity times unit price', () => {
    expect(calcLineTotal(3, 2500)).toBe(7500)
  })
})

describe('calcEstimateTotals', () => {
  it('calculates subtotal, tax, and total', () => {
    const items = [
      { quantity: 2, unit_price_cents: 5000 },
      { quantity: 1, unit_price_cents: 3000 },
    ]
    const result = calcEstimateTotals(items, 1300) // 13%

    expect(result.subtotalCents).toBe(13000) // 2*50 + 1*30 = 130.00
    expect(result.taxCents).toBe(1690) // 130 * 0.13 = 16.90
    expect(result.totalCents).toBe(14690) // 130 + 16.90 = 146.90
  })

  it('handles empty items', () => {
    const result = calcEstimateTotals([], 1300)
    expect(result.subtotalCents).toBe(0)
    expect(result.taxCents).toBe(0)
    expect(result.totalCents).toBe(0)
  })

  it('handles zero tax rate', () => {
    const items = [{ quantity: 1, unit_price_cents: 10000 }]
    const result = calcEstimateTotals(items, 0)
    expect(result.subtotalCents).toBe(10000)
    expect(result.taxCents).toBe(0)
    expect(result.totalCents).toBe(10000)
  })
})

describe('statusLabel', () => {
  it('maps draft to Draft', () => {
    expect(statusLabel('draft')).toBe('Draft')
  })

  it('maps in_progress to In Progress', () => {
    expect(statusLabel('in_progress')).toBe('In Progress')
  })

  it('maps accepted to Accepted', () => {
    expect(statusLabel('accepted')).toBe('Accepted')
  })

  it('maps paid to Paid', () => {
    expect(statusLabel('paid')).toBe('Paid')
  })

  it('returns raw value for unknown status', () => {
    expect(statusLabel('unknown')).toBe('unknown')
  })
})

describe('statusVariant', () => {
  it('returns default for accepted', () => {
    expect(statusVariant('accepted')).toBe('default')
  })

  it('returns default for paid', () => {
    expect(statusVariant('paid')).toBe('default')
  })

  it('returns secondary for sent', () => {
    expect(statusVariant('sent')).toBe('secondary')
  })

  it('returns destructive for unpaid', () => {
    expect(statusVariant('unpaid')).toBe('destructive')
  })

  it('returns outline for unknown', () => {
    expect(statusVariant('something')).toBe('outline')
  })
})
