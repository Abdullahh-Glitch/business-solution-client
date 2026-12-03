
import { useState } from 'react';
import { Building2, Search, UserRound, Loader2 } from 'lucide-react';

import useAccounts from '../../accounts/hooks/useAccounts';

const SupplierSection = ({ supplier, onSupplierChange }) => {
  const [isFocused, setIsFocused] = useState(false);

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useAccounts({
    categoryId: 2,
    search: supplier.search,
  });

  const suppliers =
    data?.pages.flatMap((page) => page.data || []) || [];

  const handleSelectSupplier = (account) => {
  onSupplierChange('search', account.name);
  onSupplierChange('id', account.id);
  onSupplierChange('name', account.name);
  onSupplierChange(
    'phone',
    account.phoneNo || account.mobileNo || ''
  );

  setIsFocused(false);
};

const handleSearchChange = (value) => {
  onSupplierChange('search', value);
  setIsFocused(true);
};

  return (
    <section className="shrink-0 rounded-xl border border-border bg-surface p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 size={17} className="text-accent" />
          <h2 className="text-sm font-semibold text-primary">
            Supplier Details
          </h2>
        </div>

        <span className="text-xs text-secondary">Required</span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

        {/* Supplier Search */}
        <div className="relative md:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-secondary">
            Search Supplier
          </label>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
  type="search"
  value={supplier.search}
  onFocus={() => setIsFocused(true)}
  onChange={(event) => handleSearchChange(event.target.value)}
  placeholder="Search by supplier name or phone..."
  className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-primary outline-none transition placeholder:text-muted focus:border-accent"
/>
          </div>

          {/* Search Results */}
          {isFocused && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-64 overflow-y-auto rounded-lg border border-border bg-surface shadow-xl">

              {isLoading && (
                <div className="flex items-center justify-center gap-2 p-4 text-sm text-secondary">
                  <Loader2 size={16} className="animate-spin" />
                  Searching suppliers...
                </div>
              )}

              {isError && !isLoading && (
                <p className="p-4 text-sm text-red-500">
                  Unable to load suppliers. Please try again.
                </p>
              )}

              {!isLoading && !isError && suppliers.length === 0 && (
                <p className="p-4 text-sm text-secondary">
                  No suppliers found.
                </p>
              )}

              {suppliers.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSelectSupplier(account)}
                  className="flex w-full items-center justify-between gap-3 border-b border-border px-3 py-3 text-left transition last:border-b-0 hover:bg-surface-secondary"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-primary">
                      {account.name}
                    </p>

                    <p className="mt-0.5 text-xs text-secondary">
                      {account.phoneNo || account.mobileNo || 'No phone number'}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs text-accent">
                    Select
                  </span>
                </button>
              ))}

              {hasNextPage && !isLoading && (
                <button
                  type="button"
                  disabled={isFetchingNextPage}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => fetchNextPage()}
                  className="flex w-full items-center justify-center gap-2 p-3 text-xs font-semibold text-accent hover:bg-surface-secondary disabled:opacity-50"
                >
                  {isFetchingNextPage && (
                    <Loader2 size={14} className="animate-spin" />
                  )}
                  {isFetchingNextPage ? 'Loading...' : 'Load more suppliers'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Supplier Name */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-secondary">
            Supplier Name
          </label>

          <div className="flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-3">
            <UserRound size={15} className="shrink-0 text-muted" />

            <span className="truncate text-sm text-primary">
              {supplier.name || 'No supplier selected'}
            </span>
          </div>
        </div>

        {/* Phone Number */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-secondary">
            Phone Number
          </label>

          <div className="flex h-10 items-center rounded-lg border border-border bg-background px-3">
            <span className="truncate text-sm text-secondary">
              {supplier.phone || '—'}
            </span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default SupplierSection;
