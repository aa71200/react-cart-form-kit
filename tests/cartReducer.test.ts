import { describe, expect, it } from 'vitest';
import {
  cartReducer,
  computeCartTotals,
  parsePersistedCart,
  type CartState,
} from '../src/cartReducer.js';

describe('cartReducer and totals', () => {
  it('merges duplicate SKUs and computes minor-unit coupon discounts accurately', () => {
    let state: CartState = { items: [], coupon: null };
    state = cartReducer(state, {
      type: 'add',
      item: { sku: 'plan-pro', label: 'Pro Plan', unitPriceCents: 389, quantity: 1 },
    });
    state = cartReducer(state, {
      type: 'add',
      item: { sku: 'plan-pro', label: 'Pro Plan', unitPriceCents: 389, quantity: 2 },
    });
    state = cartReducer(state, {
      type: 'applyCoupon',
      coupon: { code: 'SAVE10', percentOff: 10 },
    });

    expect(state.items).toHaveLength(1);
    expect(state.items[0]?.quantity).toBe(3);

    const totals = computeCartTotals(state);
    expect(totals.subtotalCents).toBe(1167);
    expect(totals.discountCents).toBe(117);
    expect(totals.totalCents).toBe(1050);
  });

  it('drops items when quantity is set to zero and enforces coupon minimum subtotal', () => {
    let state: CartState = {
      items: [{ sku: 'addon', label: 'Addon', unitPriceCents: 500, quantity: 1 }],
      coupon: { code: 'MIN20', amountOffCents: 300, minSubtotalCents: 2000 },
    };

    expect(computeCartTotals(state).discountCents).toBe(0);

    state = cartReducer(state, { type: 'setQuantity', sku: 'addon', quantity: 0 });
    expect(state.items).toHaveLength(0);
    expect(computeCartTotals(state).totalCents).toBe(0);
  });

  it('falls back to an empty cart on corrupt or partial localStorage payloads', () => {
    expect(parsePersistedCart(null)).toEqual({ items: [], coupon: null });
    expect(parsePersistedCart('{not-json')).toEqual({ items: [], coupon: null });
    expect(
      parsePersistedCart(
        JSON.stringify({
          items: [
            { sku: 'good', label: 'Valid Item', unitPriceCents: 1500, quantity: 2 },
            { sku: '', label: 'Bad SKU', unitPriceCents: 500, quantity: 1 },
            { sku: 'neg', label: 'Negative Price', unitPriceCents: -10, quantity: 1 },
          ],
        })
      )
    ).toEqual({
      items: [{ sku: 'good', label: 'Valid Item', unitPriceCents: 1500, quantity: 2 }],
      coupon: null,
    });
  });
});
