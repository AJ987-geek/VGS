import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { StoreSettingsProvider } from './context/StoreSettingsContext';
import { CatalogProvider } from './context/CatalogContext';

import HomePage from './pages/HomePage';
const DesignPage = lazy(() => import('./pages/DesignPage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const CategoryPage = lazy(() => import('./pages/CategoryPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));

export default function App() {
  return (
    <StoreSettingsProvider>
      <CatalogProvider>
        <CartProvider>
          <BrowserRouter>
            <Suspense fallback={<p role="status" className="p-4 text-sm text-muted">Loading page…</p>}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/design" element={<DesignPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/category/:id" element={<CategoryPage />} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/account" element={<AccountPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </CartProvider>
      </CatalogProvider>
    </StoreSettingsProvider>
  );
}
