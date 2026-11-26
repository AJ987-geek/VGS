import React, { useState } from 'react';
import { Plus, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency, calculateDiscount, cn } from '../../lib/utils';
import QuantityStepper from './QuantityStepper';
import { useCart } from '../../context/CartContext';

export default function ProductCard({
  product,
  // Optional controlled props (overrides CartContext if provided)
  quantity: controlledQty,
  onAdd: controlledAdd,
  onIncrement: controlledIncrement,
  onDecrement: controlledDecrement,
  className = '',
  cardWidthClass = '',
}) {
  const cart = useCart();
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);

  if (!product) return null;

  const {
    id,
    name,
    price,
    mrp,
    unit,
    image,
    badge,
    deliveryTime = '12 mins',
  } = product;

  // Determine current quantity from controlled props or CartContext
  const currentQuantity =
    typeof controlledQty === 'number'
      ? controlledQty
      : cart
      ? cart.getItemQuantity(id)
      : 0;

  const handleAdd = (e) => {
    e?.stopPropagation?.();
    if (controlledAdd) {
      controlledAdd(product);
    } else if (cart) {
      cart.addToCart(product);
    }
  };

  const handleIncrement = (e) => {
    e?.stopPropagation?.();
    if (controlledIncrement) {
      controlledIncrement(id);
    } else if (cart) {
      cart.updateQuantity(id, 1);
    }
  };

  const handleDecrement = (e) => {
    e?.stopPropagation?.();
    if (controlledDecrement) {
      controlledDecrement(id);
    } else if (cart) {
      cart.updateQuantity(id, -1);
    }
  };

  const discountPercent = calculateDiscount(price, mrp);
  const displayBadge = badge || (discountPercent > 0 ? `${discountPercent}% OFF` : null);
  const isOutOfStock = !product.stock || product.stock <= 0;

  return (
    <div
      className={cn(
        'group bg-card rounded-card p-3 border border-ink/5 shadow-soft hover:shadow-md transition-all duration-200 flex flex-col justify-between relative cursor-pointer tap-ripple',
        isOutOfStock && 'opacity-70',
        cardWidthClass,
        className
      )}
      onClick={() => navigate(`/product/${id}`)}
    >
      {/* Top Media Container with Pale Lime Tint */}
      <div className="relative w-full aspect-square rounded-xl bg-lime/20 overflow-hidden flex items-center justify-center mb-2.5 p-2">
        {/* Discount / Custom Tag */}
        {displayBadge && (
          <span className="absolute top-2 left-2 z-10 bg-lime text-ink text-[10px] font-heading font-extrabold uppercase px-2 py-0.5 rounded-md shadow-xs border border-ink/10">
            {displayBadge}
          </span>
        )}

        {isOutOfStock && (
          <span className="absolute top-2 right-2 z-10 bg-danger text-white text-[9px] font-heading font-black px-1.5 py-0.5 rounded-md shadow-xs">
            Out of Stock
          </span>
        )}

        {/* 12-15m Delivery indicator */}
        <div className="absolute bottom-2 left-2 z-10 bg-card/90 backdrop-blur-xs text-ink/80 text-[10px] font-medium px-1.5 py-0.5 rounded flex items-center gap-1 shadow-xs">
          <Clock size={10} className="text-muted" />
          <span>{deliveryTime}</span>
        </div>

        {/* Product Image */}
        <img
          src={image}
          alt={name}
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          className={cn(
            'w-full h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300',
            !imageLoaded && 'opacity-0',
            imageLoaded && 'opacity-100',
            isOutOfStock && 'grayscale'
          )}
          onError={(e) => {
            // High quality fallback placeholder
            e.target.onerror = null;
            e.target.src =
              'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';
          }}
        />
      </div>

      {/* Middle Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Unit / Weight */}
          <p className="text-[11px] font-medium text-muted mb-0.5 uppercase tracking-wide">
            {unit}
          </p>

          {/* Product Title (2-line clamp) */}
          <h3
            className="text-xs sm:text-sm font-heading font-bold text-ink line-clamp-2 leading-snug mb-2 min-h-[2.4em]"
            title={name}
          >
            {name}
          </h3>
        </div>

        {/* Bottom Price & Action Stepper */}
        <div className="flex items-center justify-between pt-1 mt-auto gap-2">
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-heading font-black text-ink leading-tight">
              {formatCurrency(price)}
            </span>
            {mrp && mrp > price && (
              <span className="text-[11px] text-muted line-through font-normal">
                {formatCurrency(mrp)}
              </span>
            )}
          </div>

          {/* Morphing ADD to Stepper button (blocked when out of stock) */}
          <div
            className="shrink-0 transition-all duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {isOutOfStock ? (
              <button
                type="button"
                disabled
                className="bg-bg border border-ink/15 text-muted font-heading font-bold text-[10px] px-2.5 py-1.5 h-8 rounded-xl cursor-not-allowed"
              >
                Out of Stock
              </button>
            ) : currentQuantity > 0 ? (
              <div className="animate-in fade-in zoom-in-95 duration-150">
                <QuantityStepper
                  size="sm"
                  quantity={currentQuantity}
                  onIncrement={handleIncrement}
                  onDecrement={handleDecrement}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                className="bg-green hover:brightness-105 active:bg-[#72c94e] text-ink font-heading font-black text-xs px-3.5 py-1.5 h-8 min-w-[70px] rounded-xl flex items-center justify-center gap-1 shadow-xs border border-ink/5 tap-ripple"
              >
                <span>ADD</span>
                <Plus size={14} strokeWidth={3} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
