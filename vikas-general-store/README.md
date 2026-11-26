# Vikas General Store (VGS) - Quick-Commerce Kirana

A mobile-first (375px), Blinkit/Zepto-inspired quick-commerce web application built for local kirana store **"Vikas General Store"**. Features signature Black + Lime high-contrast design, 15-minute delivery branding, persistent cart state, 40 realistic Indian grocery items across 8 categories, and a dedicated `/design` interactive component system showcase.

---

## 🎨 Brand Design Tokens

Defined strictly in [tailwind.config.js](file:///e:/Vgs/vikas-general-store/tailwind.config.js):

- **lime**: `#C0FF72` (Highlights, tiles, badges, active states)
- **green**: `#7ED957` (Buttons, ADD, success)
- **ink**: `#0A0A0A` (Headings, dark banners, high-contrast text)
- **bg**: `#FAFAFA` (Page background)
- **card**: `#FFFFFF` (Card surfaces)
- **muted**: `#6B7280` (Units, struck MRP, secondary subtext)
- **danger**: `#EF4444` (Out of stock, alerts, empty cart)

### Typography & Styling Rules:
- **Headings**: `Poppins` (700/800) loaded from Google Fonts
- **Body**: `Inter` (400/500/600/700)
- **Radius**: `16px` for cards (`rounded-card`), `24px` for promo banners (`rounded-banner`)
- **Spacing Grid**: 8px grid (`p-2`, `p-4`, `p-6`, `gap-2`, `gap-4`, `gap-6`)
- **Tap Targets**: Enforced `min-h-[44px]` and `min-w-[44px]` on all interactive elements

---

## 📁 Project Structure

```
vikas-general-store/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
├── public/
│   └── v.png                     # Store brand logo
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── assets/
    │   └── v.png                 # Logo asset
    ├── components/
    │   ├── ui/
    │   │   ├── VBadge.jsx        # 1. Lime rounded badge (letter/icon)
    │   │   ├── Button.jsx        # 2. Primary (green), dark (ink+lime), ghost, loading
    │   │   ├── SearchBar.jsx     # 5. Rounded search with mic and instant clear
    │   │   ├── Loader.jsx        # 8a. Signature pulsing/spinning V-badge loader
    │   │   └── SkeletonCard.jsx  # 8b. Shimmering skeleton product card
    │   ├── layout/
    │   │   ├── Header.jsx        # 7. Logo (v.png), "15 MINS" lime pill, location & profile
    │   │   └── BottomNav.jsx     # 6. Mobile bottom nav with lime active pill & cart count
    │   └── product/
    │       ├── ProductCard.jsx   # 3. Image on pale-lime tint, discount, ADD -> - 1 + stepper
    │       ├── CategoryTile.jsx  # 4. VBadge-style category tile with icon & label
    │       └── QuantityStepper.jsx # Chunky - 1 + stepper control
    ├── context/
    │   └── CartContext.jsx       # State management with localStorage persistence
    ├── hooks/
    │   └── useCart.js            # Custom hook
    ├── data/
    │   ├── categories.js         # 8 Indian Kirana categories
    │   └── products.js           # 40 realistic grocery items in ₹ with units & MRP
    ├── lib/
    │   └── utils.js              # Formatting (₹ INR, discounts, cn)
    └── pages/
        ├── DesignPage.jsx        # Component library showcase at /design (with 375px toggle)
        ├── HomePage.jsx          # Blinkit/Zepto quick-commerce storefront
        ├── CategoriesPage.jsx    # Category browser
        ├── CartPage.jsx          # Basket review, bill breakdown, 15m checkout
        └── AccountPage.jsx       # Store info, timing, address & profile
```

---

## 🚀 Getting Started

### 1. Install dependencies (already installed)
```bash
cd vikas-general-store
npm install
```

### 2. Start Dev Server
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
```

---

## 🧭 Routes

- **`/design`**: The reusable component system showcase (VBadge, Button, ProductCard, CategoryTile, SearchBar, BottomNav, Header, Loader, SkeletonCard) with an interactive 375px mobile frame toggle.
- **`/`**: The full Vikas General Store quick-commerce homepage with instant category filtering, real-time search, interactive steppers, and floating checkout bar.
- **`/categories`**: Browse products by category.
- **`/cart`**: View basket, savings breakdown, and place order.
- **`/account`**: Store contact, timings (6 AM - 11 PM), and customer profile.

