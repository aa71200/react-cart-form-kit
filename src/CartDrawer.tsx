import { useEffect, useId, useRef, useState } from 'react';
import { computeCartTotals, formatCents, type CartState } from './cartReducer.js';

export interface CartDrawerProps {
  cart: CartState;
  onQuantityChange: (sku: string, quantity: number) => void;
  onRemove: (sku: string) => void;
  onCheckout?: () => void;
}

export function CartDrawer({
  cart,
  onQuantityChange,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const drawerId = useId();
  const headingId = useId();
  const totals = computeCartTotals(cart);

  useEffect(() => {
    if (!open) return;

    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div className="rcfk-cart-wrap">
      <button
        ref={triggerRef}
        type="button"
        className="rcfk-cart-trigger"
        aria-expanded={open}
        aria-controls={drawerId}
        onClick={() => setOpen((prev) => !prev)}
      >
        Cart ({totals.itemCount}) · {formatCents(totals.totalCents)}
      </button>

      {open && (
        <div
          id={drawerId}
          role="dialog"
          aria-modal="true"
          aria-labelledby={headingId}
          className="rcfk-drawer"
        >
          <div className="rcfk-drawer-header">
            <h2 id={headingId}>Your cart</h2>
            <button ref={closeRef} type="button" onClick={handleClose} aria-label="Close cart">
              Close
            </button>
          </div>

          {cart.items.length === 0 ? (
            <p className="rcfk-empty">Your cart is empty.</p>
          ) : (
            <ul className="rcfk-list">
              {cart.items.map((item) => (
                <li key={item.sku} className="rcfk-row">
                  <span className="rcfk-item-title">{item.label}</span>
                  <span>{formatCents(item.unitPriceCents * item.quantity)}</span>
                  <div className="rcfk-qty-controls">
                    <button
                      type="button"
                      aria-label={`Decrease quantity for ${item.label}`}
                      onClick={() => onQuantityChange(item.sku, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Increase quantity for ${item.label}`}
                      onClick={() => onQuantityChange(item.sku, item.quantity + 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.label}`}
                      onClick={() => onRemove(item.sku)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="rcfk-summary">
            <p>Subtotal: {formatCents(totals.subtotalCents)}</p>
            {totals.discountCents > 0 && (
              <p>Discount: -{formatCents(totals.discountCents)}</p>
            )}
            <p>Total: {formatCents(totals.totalCents)}</p>
            <button
              type="button"
              disabled={cart.items.length === 0}
              onClick={onCheckout}
            >
              Proceed to checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
