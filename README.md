# react-cart-form-kit

Focused React and TypeScript primitives for storefront cart drawers, variant pricing, and async form submissions.

## Problems addressed

- **Corrupt persisted carts**: `parsePersistedCart` validates stored JSON line-by-line so stale schema entries fall back cleanly instead of throwing during mount.
- **Minor-unit totals and coupons**: `computeCartTotals` calculates subtotal, percentage/fixed coupon rules, and minimum thresholds in integer cents.
- **Accessible drawer state**: `CartDrawer` uses real `<button>` triggers with `aria-expanded`, dialog focus management, and `Escape` focus restoration.
- **Double submits and stale responses**: `useAsyncSubmit` locks concurrent submissions, cancels superseded requests via `AbortController`, and preserves form inputs on server errors.
- **375px layout overflow**: `src/styles.css` guards grid children with `min-width: 0` and bounds drawer width with `min(380px, 100vw)`.

## Run locally

```bash
npm ci
npm run typecheck
npm test
npm run build
```
