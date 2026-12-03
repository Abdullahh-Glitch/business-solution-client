
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Package,
  Plus,
  Check,
  LoaderCircle,
  AlertCircle,
  X,
} from 'lucide-react';

import useProducts from '../../products/hooks/useProducts';
import { getProductCategories } from '../../products/api/productsApi';

const ProductDrawer = ({ open, onClose, onAdd, selectedItems = [] }) => {
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [page, setPage] = useState(1);
  const [loadedProducts, setLoadedProducts] = useState([]);

  const {
    data: productResponse,
    isLoading,
    isFetching,
    isError,
    isPlaceholderData,
  } = useProducts({
    page,
    limit: 8,
    search,
    categoryId,
    type: 'regular',
  });

  const { data: categoryResponse } = useQuery({
    queryKey: ['products', 'categories'],
    queryFn: getProductCategories,
    staleTime: 5 * 60 * 1000,
    enabled: open,
  });

  const categories = Array.isArray(categoryResponse)
    ? categoryResponse
    : categoryResponse?.data || [];

  useEffect(() => {
    if (!productResponse || isPlaceholderData) return;

    const newProducts = productResponse.data || [];

    setLoadedProducts((previous) => {
      if (page === 1) return newProducts;

      const existingIds = new Set(previous.map((item) => item.id));

      return [
        ...previous,
        ...newProducts.filter((item) => !existingIds.has(item.id)),
      ];
    });
  }, [productResponse, page, isPlaceholderData]);

  const resetAndSearch = (value) => {
    setSearch(value);
    setPage(1);
    setLoadedProducts([]);
  };

  const resetAndFilter = (value) => {
    setCategoryId(value);
    setPage(1);
    setLoadedProducts([]);
  };

  const pagination = productResponse?.pagination;
  const hasMore = pagination
    ? page < pagination.totalPages
    : false;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close product drawer"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[520px] flex-col border-l border-border bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-primary">
              Product Catalogue
            </h2>
            <p className="mt-1 text-xs text-secondary">
              Select products to add to this purchase
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 text-secondary hover:bg-surface-secondary"
          >
            <X size={19} />
          </button>
        </div>

        {/* Search and filters */}
        <div className="shrink-0 space-y-3 border-b border-border p-4">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => resetAndSearch(event.target.value)}
              placeholder="Search name, SKU or category..."
              className="h-10 w-full rounded-lg border border-border bg-background pl-10 pr-3 text-sm text-primary outline-none placeholder:text-muted focus:border-accent"
            />
          </div>

          <select
            value={categoryId}
            onChange={(event) => resetAndFilter(event.target.value)}
            className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-primary outline-none focus:border-accent"
          >
            <option value="">All Categories</option>

            {categories.map((category) => {
              const id = category.id ?? category.categoryId;
              const name = category.name ?? category.categoryName;

              return (
                <option key={id} value={id}>
                  {name}
                </option>
              );
            })}
          </select>

          <div className="flex items-center justify-between text-xs text-secondary">
            <span>
              {pagination?.total ?? 0} products found
            </span>

            <span>
              {selectedItems.length} added to invoice
            </span>
          </div>
        </div>

        {/* Product list */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {isLoading && loadedProducts.length === 0 ? (
            <div className="flex h-40 items-center justify-center gap-2 text-sm text-secondary">
              <LoaderCircle size={19} className="animate-spin" />
              Loading products...
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <AlertCircle size={25} className="mb-2 text-danger" />
              <p className="text-sm font-medium text-primary">
                Unable to load products
              </p>
              <p className="mt-1 text-xs text-secondary">
                Please try again.
              </p>
            </div>
          ) : loadedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Package size={30} className="mb-3 text-muted" />
              <p className="text-sm font-medium text-primary">
                No products found
              </p>
              <p className="mt-1 text-xs text-secondary">
                Try another search or category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {loadedProducts.map((product) => {
                const isAdded = selectedItems.includes(product.id);

                return (
                  <div
                    key={product.id}
                    className="flex min-w-0 flex-col rounded-xl border border-border bg-background p-3 transition hover:border-accent/50"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-secondary">
                        <Package size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold text-primary">
                          {product.name}
                        </h3>

                        <p className="mt-0.5 truncate text-xs text-secondary">
                          {product.sku || 'No SKU'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-secondary">Category</span>
                        <span className="truncate text-primary">
                          {product.categoryName || 'Uncategorized'}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2">
                        <span className="text-secondary">Unit</span>
                        <span className="text-primary">
                          {product.unit || '—'}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2">
                        <span className="text-secondary">Current Stock</span>
                        <span className="font-medium tabular-nums text-primary">
                          {Number(product.currentStock || 0)} {product.unit || ''}
                        </span>
                      </div>

                      <div className="flex justify-between gap-2">
                        <span className="text-secondary">Last Purchase</span>
                        <span className="font-semibold tabular-nums text-primary">
                          Rs. {Number(product.lastPurchasePrice || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isAdded}
                      onClick={() => onAdd(product)}
                      className={`mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg text-xs font-semibold transition ${
                        isAdded
                          ? 'cursor-default bg-surface-secondary text-secondary'
                          : 'bg-accent text-white hover:opacity-90'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check size={15} />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus size={15} />
                          Add to Invoice
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {isFetching && !isLoading && (
            <div className="flex items-center justify-center gap-2 py-4 text-xs text-secondary">
              <LoaderCircle size={15} className="animate-spin" />
              Loading...
            </div>
          )}

          {hasMore && (
            <button
              type="button"
              disabled={isFetching}
              onClick={() => setPage((previous) => previous + 1)}
              className="mt-4 h-10 w-full rounded-lg border border-border text-sm font-medium text-secondary transition hover:bg-surface-secondary disabled:opacity-50"
            >
              Load More Products
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-border p-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 w-full rounded-lg bg-accent text-sm font-semibold text-white transition hover:opacity-90"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
};

export default ProductDrawer;
