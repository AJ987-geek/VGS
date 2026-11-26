import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { I18nProvider } from './i18n';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { StoreStatusProvider } from './context/StoreStatusContext';
import ToastContainer from './components/ui/ToastContainer';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AdminLayout from './components/layout/AdminLayout';

import LoginPage from './pages/LoginPage';
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ItemFormPage = lazy(() => import('./pages/ItemFormPage'));
const BulkUploadPage = lazy(() => import('./pages/BulkUploadPage'));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'));
const BannersPage = lazy(() => import('./pages/BannersPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

export default function App() {
  return (
    <I18nProvider>
      <ToastProvider>
        <AuthProvider>
          <StoreStatusProvider>
            <BrowserRouter>
              <Suspense fallback={<p role="status" className="p-4 text-sm text-muted">Loading page…</p>}>
                <Routes>
                  <Route path="/login" element={<LoginPage />} />

                  <Route element={<ProtectedRoute />}>
                    <Route element={<AdminLayout />}>
                      <Route path="/" element={<Navigate to="/products" replace />} />
                      <Route path="/products" element={<ProductsPage />} />
                      <Route path="/products/new" element={<ItemFormPage />} />
                      <Route path="/products/bulk" element={<BulkUploadPage />} />
                      <Route path="/products/:id" element={<ItemFormPage />} />
                      <Route path="/categories" element={<CategoriesPage />} />
                      <Route path="/banners" element={<BannersPage />} />
                      <Route path="/settings" element={<SettingsPage />} />
                    </Route>
                  </Route>

                  <Route path="*" element={<Navigate to="/products" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
            <ToastContainer />
          </StoreStatusProvider>
        </AuthProvider>
      </ToastProvider>
    </I18nProvider>
  );
}
