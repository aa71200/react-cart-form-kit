export interface CartItem {
  sku: string;
  label: string;
  unitPriceCents: number;
  quantity: number;
}

export interface CouponRule {
  code: string;
  percentOff?: number;
  amountOffCents?: number;
  minSubtotalCents?: number;
}

export interface CartState {
  items: CartItem[];
  coupon: CouponRule | null;
}

export interface CartTotals {
  itemCount: number;
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
}

export type CartAction =
  | { type: 'add'; item: Omit<CartItem, 'quantity'> & { quantity?: number } }
  | { type: 'setQuantity'; sku: string; quantity: number }
  | { type: 'remove'; sku: string }
  | { type: 'applyCoupon'; coupon: CouponRule | null }
  | { type: 'clear' };

const MAX_ITEM_QTY = 99;

function clampQuantity(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.max(0, Math.min(MAX_ITEM_QTY, Math.trunc(qty)));
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'add': {
      const addQty = clampQuantity(action.item.quantity ?? 1);
      if (addQty <= 0 || action.item.unitPriceCents < 0) {
        return state;
      }
      const existingIdx = state.items.findIndex((i) => i.sku === action.item.sku);
      if (existingIdx === -1) {
        return {
          ...state,
          items: [
            ...state.items,
            {
              sku: action.item.sku,
              label: action.item.label,
              unitPriceCents: Math.trunc(action.item.unitPriceCents),
              quantity: addQty,
            },
          ],
        };
      }
      return {
        ...state,
        items: state.items.map((item, idx) =>
          idx === existingIdx
            ? { ...item, quantity: clampQuantity(item.quantity + addQty) }
            : item
        ),
      };
    }

    case 'setQuantity': {
      const nextQty = clampQuantity(action.quantity);
      if (nextQty === 0) {
        return { ...state, items: state.items.filter((i) => i.sku !== action.sku) };
      }
      return {
        ...state,
        items: state.items.map((i) => (i.sku === action.sku ? { ...i, quantity: nextQty } : i)),
      };
    }

    case 'remove':
      return { ...state, items: state.items.filter((i) => i.sku !== action.sku) };

    case 'applyCoupon':
      return { ...state, coupon: action.coupon };

    case 'clear':
      return { items: [], coupon: null };
  }
}

export function computeCartTotals(state: CartState): CartTotals {
  let itemCount = 0;
  let subtotalCents = 0;

  for (const item of state.items) {
    itemCount += item.quantity;
    subtotalCents += item.unitPriceCents * item.quantity;
  }

  let discountCents = 0;
  const coupon = state.coupon;
  if (coupon && subtotalCents > 0) {
    const meetsMin = coupon.minSubtotalCents === undefined || subtotalCents >= coupon.minSubtotalCents;
    if (meetsMin) {
      if (coupon.percentOff !== undefined && coupon.percentOff > 0) {
        const pct = Math.min(100, coupon.percentOff);
        discountCents = Math.round((subtotalCents * pct) / 100);
      } else if (coupon.amountOffCents !== undefined && coupon.amountOffCents > 0) {
        discountCents = Math.min(subtotalCents, Math.trunc(coupon.amountOffCents));
      }
    }
  }

  return {
    itemCount,
    subtotalCents,
    discountCents,
    totalCents: Math.max(0, subtotalCents - discountCents),
  };
}

/**
 * Parse persisted cart JSON safely so stale schema versions or corrupt
 * localStorage strings never crash initial hydration.
 */
export function parsePersistedCart(raw: string | null): CartState {
  if (!raw) {
    return { items: [], coupon: null };
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return { items: [], coupon: null };
    }

    const obj = parsed as Record<string, unknown>;
    const rawItems = Array.isArray(obj.items) ? obj.items : [];
    const items: CartItem[] = [];

    for (const entry of rawItems) {
      if (!entry || typeof entry !== 'object') continue;
      const item = entry as Record<string, unknown>;
      if (
        typeof item.sku === 'string' &&
        item.sku.length > 0 &&
        typeof item.label === 'string' &&
        typeof item.unitPriceCents === 'number' &&
        Number.isSafeInteger(item.unitPriceCents) &&
        item.unitPriceCents >= 0 &&
        typeof item.quantity === 'number' &&
        Number.isSafeInteger(item.quantity) &&
        item.quantity > 0
      ) {
        items.push({
          sku: item.sku,
          label: item.label,
          unitPriceCents: item.unitPriceCents,
          quantity: clampQuantity(item.quantity),
        });
      }
    }

    return { items, coupon: null };
  } catch {
    return { items: [], coupon: null };
  }
}

export function formatCents(cents: number, currencySymbol = '$'): string {
  return `${currencySymbol}${(cents / 100).toFixed(2)}`;
}
