import { useReducer, useState } from 'react';
import {
  CartDrawer,
  ContactForm,
  VariantSelector,
  cartReducer,
  type CartState,
  type ProductVariant,
} from '../src/index.js';

const LICENSE_VARIANTS: ProductVariant[] = [
  { sku: 'lic-1', label: '1 Site', priceCents: 4900, inStock: true },
  { sku: 'lic-5', label: '5 Sites', priceCents: 9900, inStock: true },
  { sku: 'lic-old', label: 'Legacy', priceCents: 2900, inStock: false },
];

const ADDON_VARIANTS: ProductVariant[] = [
  { sku: 'addon-webhook', label: 'Webhook Sync Add-on', priceCents: 2900, inStock: true },
  { sku: 'addon-priority', label: 'Support Bundle', priceCents: 5900, inStock: true },
];

const INITIAL_CART: CartState = {
  items: [
    { sku: 'lic-5', label: 'License Kit (5 Sites)', unitPriceCents: 9900, quantity: 1 },
    { sku: 'addon-webhook', label: 'Add-ons (Webhook Sync Add-on)', unitPriceCents: 2900, quantity: 1 },
  ],
  coupon: { code: 'SAVE10', percentOff: 10 },
};

export function App() {
  const [cart, dispatch] = useReducer(cartReducer, INITIAL_CART);
  const [checkoutNotice, setCheckoutNotice] = useState('');

  return (
    <div className="demo-shell">
      <header className="demo-header">
        <div>
          <p className="demo-kicker">react-cart-form-kit</p>
          <h1>Storefront Cart &amp; Form Primitives</h1>
        </div>
        <CartDrawer
          cart={cart}
          onQuantityChange={(sku, quantity) => dispatch({ type: 'setQuantity', sku, quantity })}
          onRemove={(sku) => dispatch({ type: 'remove', sku })}
          onCheckout={() =>
            setCheckoutNotice(`Checkout clicked with ${cart.items.length} line items.`)
          }
        />
      </header>

      {checkoutNotice && (
        <p className="demo-banner" role="status">
          {checkoutNotice}
        </p>
      )}

      <div className="demo-toolbar">
        <button
          type="button"
          className="demo-secondary"
          onClick={() =>
            dispatch({
              type: 'applyCoupon',
              coupon: cart.coupon ? null : { code: 'SAVE10', percentOff: 10 },
            })
          }
        >
          {cart.coupon ? 'Remove SAVE10 (10% off)' : 'Apply SAVE10 (10% off)'}
        </button>
        <button
          type="button"
          className="demo-secondary"
          onClick={() => dispatch({ type: 'clear' })}
        >
          Clear cart
        </button>
      </div>

      <main className="rcfk-grid demo-main">
        <VariantSelector
          productName="License Kit"
          variants={LICENSE_VARIANTS}
          onAddToCart={(variant) =>
            dispatch({
              type: 'add',
              item: {
                sku: variant.sku,
                label: `License Kit (${variant.label})`,
                unitPriceCents: variant.priceCents,
              },
            })
          }
        />

        <VariantSelector
          productName="Add-ons"
          variants={ADDON_VARIANTS}
          onAddToCart={(variant) =>
            dispatch({
              type: 'add',
              item: {
                sku: variant.sku,
                label: `Add-ons (${variant.label})`,
                unitPriceCents: variant.priceCents,
              },
            })
          }
        />

        <section className="demo-card" aria-label="Support request form">
          <h3>Project Inquiry</h3>
          <ContactForm
            onSubmitPayload={async (_payload, signal) => {
              await new Promise((resolve) => setTimeout(resolve, 250));
              if (signal.aborted) {
                return { ok: false, message: 'Request cancelled.' };
              }
              return { ok: true, message: 'Message received.' };
            }}
          />
        </section>
      </main>
    </div>
  );
}
