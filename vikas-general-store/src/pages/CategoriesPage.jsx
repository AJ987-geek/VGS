import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import * as Icons from 'lucide-react';
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';
import { useCatalog } from '../context/CatalogContext';
import { cn } from '../lib/utils';

export default function CategoriesPage() {
  const navigate = useNavigate();
  const { categories: CATEGORIES, products: PRODUCTS } = useCatalog();

  const productCounts = useMemo(() => {
    const counts = {};
    PRODUCTS.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [PRODUCTS]);

  return (
    <div className="min-h-screen bg-bg text-ink pb-24 md:pb-8">
      <Header showSearchBar={false} />

      <main className="max-w-7xl mx-auto px-4 py-5">
        {/* Page Title */}
        <div className="mb-5">
          <h1 className="text-xl sm:text-2xl font-heading font-black text-ink leading-tight">
            All Categories
          </h1>
          <p className="text-xs text-muted mt-0.5">
            {CATEGORIES.length} kirana sections · {PRODUCTS.length} products
          </p>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {CATEGORIES.map((cat) => {
            const IconComponent = Icons[cat.icon] || Icons.ShoppingBag;
            const count = productCounts[cat.id] || 0;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate(`/category/${cat.id}`)}
                className="group bg-card rounded-card border border-ink/5 shadow-soft hover:shadow-md hover:border-ink/15 transition-all duration-200 p-4 text-left tap-ripple active:scale-[0.98] flex flex-col gap-3"
              >
                {/* Icon badge */}
                <div className="w-14 h-14 rounded-2xl bg-lime flex items-center justify-center border border-ink/10 shadow-xs group-hover:scale-105 transition-transform duration-200">
                  <IconComponent size={28} strokeWidth={2.5} className="text-ink" />
                </div>

                {/* Text */}
                <div className="flex-1">
                  <h3 className="text-sm font-heading font-black text-ink leading-snug mb-1 group-hover:text-ink">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-muted line-clamp-2 leading-tight">
                    {cat.description}
                  </p>
                </div>

                {/* Footer row */}
                <div className="flex items-center justify-between pt-1 border-t border-ink/5">
                  <span className="text-[11px] font-heading font-bold text-muted">
                    {count} items
                  </span>
                  <ChevronRight
                    size={16}
                    className="text-muted group-hover:text-ink group-hover:translate-x-0.5 transition-all"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
