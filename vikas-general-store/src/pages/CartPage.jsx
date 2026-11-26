import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Trash2,
  ShieldCheck,
  MessageCircle,
  Phone,
  ShoppingBag,
  Banknote,
  Smartphone,
  Truck,
  PartyPopper,
  User,
  Home,
  MapPin,
  StickyNote,
} from 'lucide-react';
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';
import QuantityStepper from '../components/product/QuantityStepper';
import Button from '../components/ui/Button';
import VBadge from '../components/ui/VBadge';
import { useCart } from '../context/CartContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import { formatCurrency, cn } from '../lib/utils';
import { buildOrderMessage, buildWhatsAppUrl, getDeliveryFee } from '../lib/whatsapp';

const CUSTOMER_KEY = 'vgs_customer_details_v1';
const EMPTY_CUSTOMER = { name: '', phone: '', houseArea: '', landmark: '', note: '', paymentMethod: 'Cash' };

function loadCustomer() {
  try {
    return { ...EMPTY_CUSTOMER, ...JSON.parse(localStorage.getItem(CUSTOMER_KEY) || '{}') };
  } catch {
    return EMPTY_CUSTOMER;
  }
}

function validate(c) {
  const errors = {};
  if (!c.name.trim()) errors.name = 'Please enter your name';
  const digits = c.phone.replace(/\D/g, '');
  const local = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(local)) errors.phone = 'Enter a valid 10-digit mobile number';
  if (!c.houseArea.trim()) errors.houseArea = 'Please enter your house no. and area';
  return errors;
}

const inputClass =
  'w-full h-12 bg-bg border rounded-xl pl-10 pr-3.5 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/50 transition';

function FormField({ icon: Icon, label, error, optional, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-heading font-bold text-ink">
        {label} {optional && <span className="font-body font-normal text-muted">(optional)</span>}
      </span>
      <span className="relative block">
        <Icon size={16} className="absolute left-3.5 top-4 text-muted pointer-events-none" />
        {children}
      </span>
      {error && <span className="block text-[11px] font-medium text-danger">{error}</span>}
    </label>
  );
}

// ── Confirmation screen ──────────────────────────────────────────────────────
function OrderConfirmation({ order, settings, onContinue }) {
  return (
    <div className="min-h-screen bg-bg text-ink pb-24">
      <Header showSearchBar={false} />
      <main className="max-w-md mx-auto px-5 py-10 text-center space-y-5">
        <div className="w-24 h-24 mx-auto rounded-banner bg-lime border-2 border-ink shadow-chunky flex items-center justify-center animate-bounce">
          <PartyPopper size={44} className="text-ink" strokeWidth={2.5} />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-heading font-black leading-tight">Your order is ready!</h1>
          <p className="text-sm text-muted leading-relaxed max-w-xs mx-auto">
            Press <strong className="text-ink">Send</strong> in WhatsApp and {settings.storeName} will
            confirm shortly.
          </p>
        </div>

        <div className="bg-card rounded-card border border-ink/5 shadow-soft p-4 text-left space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted">Items</span>
            <span className="font-bold">{order.itemCount}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted">Payment</span>
            <span className="font-bold">{order.paymentMethod} on delivery</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-ink/5 font-heading font-black">
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <a
            href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`}
            className="w-full h-12 rounded-xl bg-ink text-lime font-heading font-black text-sm flex items-center justify-center gap-2 border border-lime/30 shadow-md active:scale-95 transition tap-ripple"
          >
            <Phone size={18} /> Call store
          </a>
          <Button variant="primary" size="lg" onClick={onContinue} leftIcon={ShoppingBag} className="w-full">
            Continue shopping
          </Button>
        </div>

        <p className="text-xs text-muted">
          WhatsApp didn&apos;t open?{' '}
          <a
            href={order.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-heading font-bold text-ink underline decoration-green decoration-2 underline-offset-4"
          >
            Open it again
          </a>
        </p>
      </main>
      <BottomNav />
    </div>
  );
}

// ── Main Cart Page ───────────────────────────────────────────────────────────
export default function CartPage() {
  const navigate = useNavigate();
  const { settings } = useStoreSettings();
  const { items, updateQuantity, clearCart, totalItems, totalAmount, totalSavings } = useCart();

  const [customer, setCustomer] = useState(loadCustomer);
  const [touched, setTouched] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const formRef = useRef(null);

  // Remember details for next time
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
    } catch {
      /* ignore */
    }
  }, [customer]);

  const freeMin = Number(settings.freeDeliveryMin) || 0;
  const baseFee = Number(settings.deliveryFee) || 0;
  const deliveryFee = getDeliveryFee(totalAmount, settings);
  const grandTotal = totalAmount + deliveryFee;
  const remaining = Math.max(0, freeMin - totalAmount);
  const progress = freeMin > 0 ? Math.min(100, (totalAmount / freeMin) * 100) : 100;
  const freeUnlocked = remaining === 0;

  const errors = validate(customer);
  const showErrors = touched ? errors : {};

  const set = (key) => (e) => setCustomer((c) => ({ ...c, [key]: e.target.value }));

  const handleOrder = () => {
    setTouched(true);
    if (Object.keys(errors).length > 0) {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const message = buildOrderMessage({
      storeName: settings.storeName,
      customer,
      items,
      itemsTotal: totalAmount,
      deliveryFee,
      paymentMethod: customer.paymentMethod,
    });
    const url = buildWhatsAppUrl(settings.whatsappNumber, message);

    // Open synchronously inside the tap handler so popup blockers allow it.
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) window.location.href = url;

    setPlacedOrder({
      url,
      total: grandTotal,
      itemCount: totalItems,
      paymentMethod: customer.paymentMethod,
    });
    clearCart();
    window.scrollTo({ top: 0 });
  };

  if (placedOrder) {
    return (
      <OrderConfirmation
        order={placedOrder}
        settings={settings}
        onContinue={() => {
          setPlacedOrder(null);
          navigate('/');
        }}
      />
    );
  }

  // ── Empty cart ──
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-bg text-ink pb-24">
        <Header showSearchBar={false} />
        <main className="max-w-md mx-auto px-4 py-10">
          <div className="bg-card rounded-card p-10 text-center border border-ink/5 shadow-soft space-y-4">
            <VBadge letter="V" size="xl" className="mx-auto" />
            <h1 className="text-lg font-heading font-black">Cart looks hungry</h1>
            <p className="text-xs text-muted max-w-xs mx-auto">
              Add atta, milk, snacks and daily staples, then order on WhatsApp in one tap.
            </p>
            <Button variant="primary" onClick={() => navigate('/')}>
              Start Shopping
            </Button>
          </div>
        </main>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-ink pb-32">
      <Header showSearchBar={false} />

      <main className="max-w-3xl mx-auto px-4 py-4 space-y-4">
        {/* Top nav */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 min-h-tap text-xs font-heading font-bold text-ink hover:text-muted transition"
          >
            <ArrowLeft size={18} /> Back to Store
          </button>
          <button
            type="button"
            onClick={() => window.confirm('Remove all items from your cart?') && clearCart()}
            className="flex items-center gap-1 min-h-tap text-xs font-heading font-bold text-danger hover:underline"
          >
            <Trash2 size={13} /> Empty cart
          </button>
        </div>

        {/* Free delivery progress */}
        {freeMin > 0 && (
          <div className="bg-card rounded-card border border-ink/5 shadow-soft p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors',
                  freeUnlocked ? 'bg-green' : 'bg-lime/40'
                )}
              >
                <Truck size={18} className="text-ink" strokeWidth={2.5} />
              </div>
              <p className="text-xs font-heading font-bold leading-snug">
                {freeUnlocked ? (
                  <>Free delivery unlocked! 🎉</>
                ) : (
                  <>
                    Add <span className="font-black">{formatCurrency(remaining)}</span> more for{' '}
                    <span className="font-black">free delivery</span>
                  </>
                )}
              </p>
            </div>
            <div
              className="h-2.5 w-full bg-bg rounded-full overflow-hidden border border-ink/5"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full bg-green rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <section className="bg-card rounded-card p-4 border border-ink/5 shadow-soft">
          <h2 className="font-heading font-black text-sm mb-1">Items in cart ({totalItems})</h2>
          <div className="divide-y divide-ink/5">
            {items.map((item) => (
              <div key={item.id} className="py-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate(`/product/${item.id}`)}
                  className="w-14 h-14 rounded-xl bg-lime/20 p-1 shrink-0 flex items-center justify-center overflow-hidden"
                >
                  <img src={item.image} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                </button>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-heading font-bold line-clamp-2">{item.name}</h3>
                  <p className="text-[11px] text-muted">{item.unit}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-xs font-heading font-black">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                    {item.mrp > item.price && (
                      <span className="text-[10px] text-muted line-through">
                        {formatCurrency(item.mrp * item.quantity)}
                      </span>
                    )}
                  </div>
                </div>
                <QuantityStepper
                  size="sm"
                  quantity={item.quantity}
                  onIncrement={() => updateQuantity(item.id, 1)}
                  onDecrement={() => updateQuantity(item.id, -1)}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Bill details */}
        <section className="bg-card rounded-card p-4 border border-ink/5 shadow-soft space-y-2.5">
          <h2 className="font-heading font-black text-sm pb-1">Bill details</h2>
          <div className="flex justify-between text-xs">
            <span className="text-muted">Item total</span>
            <span className="font-bold">{formatCurrency(totalAmount)}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted">Delivery fee</span>
            {deliveryFee === 0 ? (
              <span className="font-bold text-green flex items-center gap-1">
                {baseFee > 0 && <span className="line-through text-muted text-[10px]">{formatCurrency(baseFee)}</span>}
                FREE
              </span>
            ) : (
              <span className="font-bold">{formatCurrency(deliveryFee)}</span>
            )}
          </div>
          {totalSavings > 0 && (
            <div className="bg-lime/30 border border-lime p-2 rounded-xl text-xs font-heading font-bold flex justify-between">
              <span>You save on MRP</span>
              <span className="font-black">{formatCurrency(totalSavings)}</span>
            </div>
          )}
          <div className="pt-2 border-t border-ink/5 flex justify-between text-base font-heading font-black">
            <span>Grand total</span>
            <span>{formatCurrency(grandTotal)}</span>
          </div>
        </section>

        {/* Customer details */}
        <section
          ref={formRef}
          className="bg-card rounded-card p-4 border border-ink/5 shadow-soft space-y-4 scroll-mt-24"
        >
          <div>
            <h2 className="font-heading font-black text-sm">Delivery details</h2>
            <p className="text-[11px] text-muted">Saved on this phone for your next order.</p>
          </div>

          <FormField icon={User} label="Name" error={showErrors.name}>
            <input
              value={customer.name}
              onChange={set('name')}
              autoComplete="name"
              placeholder="Your full name"
              className={cn(inputClass, showErrors.name ? 'border-danger' : 'border-ink/15')}
            />
          </FormField>

          <FormField icon={Phone} label="Phone" error={showErrors.phone}>
            <input
              type="tel"
              inputMode="tel"
              value={customer.phone}
              onChange={set('phone')}
              autoComplete="tel"
              placeholder="10-digit mobile number"
              className={cn(inputClass, showErrors.phone ? 'border-danger' : 'border-ink/15')}
            />
          </FormField>

          <FormField icon={Home} label="House no. & area" error={showErrors.houseArea}>
            <input
              value={customer.houseArea}
              onChange={set('houseArea')}
              autoComplete="street-address"
              placeholder="e.g. B-12, Shanti Nagar, Sector 14"
              className={cn(inputClass, showErrors.houseArea ? 'border-danger' : 'border-ink/15')}
            />
          </FormField>

          <FormField icon={MapPin} label="Landmark" optional>
            <input
              value={customer.landmark}
              onChange={set('landmark')}
              placeholder="e.g. Near Hanuman Mandir"
              className={cn(inputClass, 'border-ink/15')}
            />
          </FormField>

          <FormField icon={StickyNote} label="Note for the store" optional>
            <textarea
              rows={2}
              value={customer.note}
              onChange={set('note')}
              placeholder="e.g. Ring the bell twice, need change for Rs 500"
              className={cn(inputClass, 'border-ink/15 h-auto py-3 resize-none')}
            />
          </FormField>

          {/* Payment choice */}
          <fieldset className="space-y-1.5">
            <legend className="text-xs font-heading font-bold text-ink mb-1.5">Pay on delivery</legend>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { value: 'Cash', icon: Banknote, label: 'Cash' },
                { value: 'UPI', icon: Smartphone, label: 'UPI' },
              ].map((opt) => {
                const active = customer.paymentMethod === opt.value;
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCustomer((c) => ({ ...c, paymentMethod: opt.value }))}
                    className={cn(
                      'h-12 rounded-xl border-2 font-heading font-black text-sm flex items-center justify-center gap-2 transition tap-ripple',
                      active ? 'bg-ink text-lime border-ink shadow-chunky' : 'bg-bg text-ink border-ink/10 hover:border-ink/30'
                    )}
                  >
                    <Icon size={18} /> {opt.label}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-muted pt-1">No online payment needed. Pay when your order arrives.</p>
          </fieldset>
        </section>

        <div className="bg-card/60 rounded-xl p-3 border border-ink/5 flex items-start gap-2.5">
          <ShieldCheck size={18} className="text-green shrink-0 mt-0.5" />
          <p className="text-[11px] text-muted leading-snug">
            Your order goes straight to {settings.storeName} on WhatsApp. The store will confirm items and
            delivery time in the chat.
          </p>
        </div>
      </main>

      {/* Sticky Order on WhatsApp bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 bg-card/95 backdrop-blur-md border-t border-ink/5 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="max-w-3xl mx-auto">
          {settings.isOpen === false ? (
            <button
              type="button"
              disabled
              className="w-full h-14 rounded-2xl bg-ink/80 text-white font-heading font-black text-sm flex items-center justify-center gap-2 px-5 cursor-not-allowed opacity-90"
            >
              Store is currently closed · Ordering disabled
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOrder}
              className="w-full h-14 rounded-2xl bg-green text-ink font-heading font-black text-base flex items-center justify-between px-5 shadow-float border border-ink/10 active:scale-[0.98] transition tap-ripple"
            >
              <span className="flex items-center gap-2">
                <MessageCircle size={22} className="fill-ink/10" strokeWidth={2.5} />
                Order on WhatsApp
              </span>
              <span className="bg-ink text-lime text-sm px-3 py-1 rounded-xl">{formatCurrency(grandTotal)}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
