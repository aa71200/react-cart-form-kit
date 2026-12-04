import { useState } from 'react';
import { formatCents } from './cartReducer.js';

export interface ProductVariant {
  sku: string;
  label: string;
  priceCents: number;
  inStock: boolean;
}

export interface VariantSelectorProps {
  productName: string;
  variants: ProductVariant[];
  onAddToCart: (variant: ProductVariant) => void;
}

export function VariantSelector({
  productName,
  variants,
  onAddToCart,
}: VariantSelectorProps) {
  const firstAvailable = variants.find((v) => v.inStock) ?? variants[0];
  const [selectedSku, setSelectedSku] = useState<string>(firstAvailable?.sku ?? '');

  const selected = variants.find((v) => v.sku === selectedSku) ?? firstAvailable;

  return (
    <section className="rcfk-variant-card" aria-label={productName}>
      <h3>{productName}</h3>
      <div role="radiogroup" aria-label={`Select option for ${productName}`} className="rcfk-options">
        {variants.map((variant) => {
          const checked = selected?.sku === variant.sku;
          return (
            <label key={variant.sku} className="rcfk-option">
              <input
                type="radio"
                name={`variant-${productName}`}
                value={variant.sku}
                checked={checked}
                disabled={!variant.inStock}
                onChange={() => setSelectedSku(variant.sku)}
              />
              <span>
                {variant.label} ({formatCents(variant.priceCents)})
                {!variant.inStock ? ' Out of stock' : ''}
              </span>
            </label>
          );
        })}
      </div>

      <p data-testid="selected-price">
        {selected ? formatCents(selected.priceCents) : 'Unavailable'}
      </p>

      <button
        type="button"
        disabled={!selected || !selected.inStock}
        onClick={() => {
          if (selected && selected.inStock) {
            onAddToCart(selected);
          }
        }}
      >
        Add to cart
      </button>
    </section>
  );
}
