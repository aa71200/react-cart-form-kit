import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useReducer } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CartDrawer } from '../src/CartDrawer.js';
import { ContactForm } from '../src/ContactForm.js';
import { VariantSelector, type ProductVariant } from '../src/VariantSelector.js';
import { cartReducer } from '../src/cartReducer.js';

function ShopHarness() {
  const [cart, dispatch] = useReducer(cartReducer, { items: [], coupon: null });
  const variants: ProductVariant[] = [
    { sku: 'lic-1', label: '1 Site', priceCents: 4900, inStock: true },
    { sku: 'lic-5', label: '5 Sites', priceCents: 9900, inStock: true },
    { sku: 'lic-old', label: 'Legacy', priceCents: 2900, inStock: false },
  ];

  return (
    <div>
      <VariantSelector
        productName="License Kit"
        variants={variants}
        onAddToCart={(v) =>
          dispatch({
            type: 'add',
            item: { sku: v.sku, label: `License Kit (${v.label})`, unitPriceCents: v.priceCents },
          })
        }
      />
      <CartDrawer
        cart={cart}
        onQuantityChange={(sku, quantity) => dispatch({ type: 'setQuantity', sku, quantity })}
        onRemove={(sku) => dispatch({ type: 'remove', sku })}
      />
    </div>
  );
}

describe('CartDrawer and VariantSelector', () => {
  it('updates price on variant change, adds item to cart, and restores trigger focus on Escape', async () => {
    const user = userEvent.setup();
    render(<ShopHarness />);

    expect(screen.getByTestId('selected-price')).toHaveTextContent('$49.00');
    await user.click(screen.getByLabelText(/5 Sites/i));
    expect(screen.getByTestId('selected-price')).toHaveTextContent('$99.00');

    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    const trigger = screen.getByRole('button', { name: /Cart \(1\) · \$99\.00/i });
    await user.click(trigger);

    const dialog = screen.getByRole('dialog', { name: 'Your cart' });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText('License Kit (5 Sites)')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

describe('ContactForm async submission', () => {
  it('validates client fields and blocks duplicate submissions while request is in flight', async () => {
    const user = userEvent.setup();
    let resolvePending!: (val: { ok: boolean; message: string }) => void;
    const submitSpy = vi.fn(
      () =>
        new Promise<{ ok: boolean; message: string }>((resolve) => {
          resolvePending = resolve;
        })
    );

    render(<ContactForm onSubmitPayload={submitSpy} />);

    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(screen.getAllByRole('alert')).toHaveLength(3);
    expect(submitSpy).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Name'), 'Alex');
    await user.type(screen.getByLabelText('Email'), 'alex@example.com');
    await user.type(screen.getByLabelText('Details'), 'Checkout drawer overlaps header on mobile.');

    const submitBtn = screen.getByRole('button', { name: 'Send message' });
    await user.click(submitBtn);
    expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled();
    expect(submitSpy).toHaveBeenCalledTimes(1);

    resolvePending({ ok: true, message: 'Message received.' });
    await waitFor(() => {
      expect(screen.getByText('Message received.')).toBeInTheDocument();
    });
  });

  it('preserves draft inputs when server returns an error', async () => {
    const user = userEvent.setup();
    const submitSpy = vi.fn(async () => ({
      ok: false,
      message: 'Please fix the email field.',
      fieldErrors: { email: 'Domain cannot receive mail.' },
    }));

    render(<ContactForm onSubmitPayload={submitSpy} />);
    await user.type(screen.getByLabelText('Name'), 'Maya');
    await user.type(screen.getByLabelText('Email'), 'maya@invalid.test');
    await user.type(screen.getByLabelText('Details'), 'Cart page gives a 404 after update.');

    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText('Domain cannot receive mail.')).toBeInTheDocument();
    expect(screen.getByLabelText('Details')).toHaveValue('Cart page gives a 404 after update.');
  });
});
