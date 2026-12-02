
import { useMemo, useState } from 'react';
import { Plus, Trash2, Package } from 'lucide-react';

import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const ServiceProductsSelector = ({
  products = [],
  selectedProducts = [],
  onAdd,
  onRemove,
  onFieldChange,
  loading = false,
}) => {
  const [selectedProductId, setSelectedProductId] = useState('');

  const availableProducts = useMemo(() => {
    const selectedIds = selectedProducts.map(
      (item) => Number(item.productId)
    );

    return products.filter(
      (product) => !selectedIds.includes(Number(product.id))
    );
  }, [products, selectedProducts]);

  const handleAdd = () => {
    if (!selectedProductId) return;

    onAdd?.(Number(selectedProductId));
    setSelectedProductId('');
  };

  return (
    <section className="space-y-4">
      <div className="border-b border-border pb-2">
        <h3 className="text-sm font-semibold text-primary">
          Products Used
        </h3>
        <p className="mt-1 text-xs text-secondary">
          Add the products required to perform this service.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="flex-1">
          <Select
            value={selectedProductId}
            onChange={(event) => setSelectedProductId(event.target.value)}
            disabled={loading || availableProducts.length === 0}
            placeholder={
              loading
                ? 'Loading products...'
                : availableProducts.length === 0
                  ? 'No more products available'
                  : 'Select a service product'
            }
          >
            {availableProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
                {product.usesPerUnit
                  ? ` (${product.usesPerUnit} uses per unit)`
                  : ''}
              </option>
            ))}
          </Select>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!selectedProductId || loading}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-white transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          Add Product
        </button>
      </div>

      {selectedProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface-secondary/30 px-4 py-8 text-center">
          <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-surface-secondary text-secondary">
            <Package size={19} />
          </div>

          <p className="text-sm font-medium text-primary">
            No products added
          </p>

          <p className="mt-1 text-xs text-secondary">
            This section is optional. Add products if this service uses them.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {selectedProducts.map((item) => {
            const product = products.find(
              (product) => Number(product.id) === Number(item.productId)
            );

            return (
              <div
                key={item.productId}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-primary">
                      {product?.name || `Product #${item.productId}`}
                    </p>

                    {product?.usesPerUnit > 0 && (
                      <p className="mt-1 text-xs text-secondary">
                        {product.usesPerUnit} uses per complete unit
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove?.(item.productId)}
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-danger/10 hover:text-danger"
                    aria-label="Remove product"
                    title="Remove product"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-secondary">
                      Quantity Required (Complete Units)
                    </label>

                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={item.qtyRequired ?? ''}
                      onChange={(event) =>
                        onFieldChange?.(
                          item.productId,
                          'qtyRequired',
                          event.target.value
                        )
                      }
                      placeholder="e.g. 1"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-secondary">
                      Remaining Uses
                    </label>

                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={item.usesPerUnitOverride ?? ''}
                      onChange={(event) =>
                        onFieldChange?.(
                          item.productId,
                          'usesPerUnitOverride',
                          event.target.value
                        )
                      }
                      placeholder="e.g. 2"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ServiceProductsSelector;
