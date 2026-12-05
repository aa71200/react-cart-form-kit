# react-cart-form-kit

[![CI](https://github.com/aa71200/react-cart-form-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/aa71200/react-cart-form-kit/actions/workflows/ci.yml)

Focused React and TypeScript primitives for storefront cart drawers, variant pricing, and async form submissions.

Live demo: [aa71200.github.io/react-cart-form-kit](https://aa71200.github.io/react-cart-form-kit/)

## Screenshots

Desktop cart drawer (`1280px`) alongside the variant selector and inquiry form:

![Cart drawer on desktop](docs/cart-drawer-desktop.png)

Mobile cart drawer at `375px` viewport width without horizontal overflow:

![Cart drawer on 375px mobile viewport](docs/cart-drawer-mobile.png)

## Problems addressed

- **Corrupt persisted carts**: `parsePersistedCart` validates stored JSON line-by-line so stale schema entries fall back cleanly instead of throwing during mount.
- **Minor-unit totals and coupons**: `computeCartTotals` calculates subtotal, percentage/fixed coupon rules, and minimum thresholds in integer cents.
- **Accessible drawer state**: `CartDrawer` uses real `<button>` triggers with `aria-expanded`, dialog focus management, and `Escape` focus restoration.
- **Double submits and stale responses**: `useAsyncSubmit` locks concurrent submissions, cancels superseded requests via `AbortController`, and preserves form inputs on server errors.
- **375px layout overflow**: `src/styles.css` guards grid children with `min-width: 0`, uses `box-sizing: border-box`, and bounds drawer width with `min(380px, 100vw)`.

## Run locally

```bash
npm ci
npm run typecheck
npm test
npm run build
npm run dev
```
