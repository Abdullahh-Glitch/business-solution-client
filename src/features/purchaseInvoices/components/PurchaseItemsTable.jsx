
import { PackagePlus, Plus, Trash2 } from 'lucide-react';

const numberInputClass =
  'h-9 w-full rounded-md border border-border bg-background px-2 text-right text-sm text-primary outline-none focus:border-accent';

const PurchaseItemsTable = ({
  items,
  onAddProducts,
  onUpdateItem,
  onRemoveItem,
}) => {
  const update = (item, field, value) => {
    onUpdateItem(item.productId, field, value);
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-primary">
            Purchase Items
          </h2>
          <p className="mt-0.5 text-xs text-secondary">
            {items.length} {items.length === 1 ? 'item' : 'items'} added
          </p>
        </div>

        <button
          type="button"
          onClick={onAddProducts}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-xs font-medium text-secondary transition hover:bg-surface-secondary"
        >
          <Plus size={15} />
          Add Item
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full min-w-[1050px] border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-surface-secondary">
            <tr className="text-xs font-medium text-secondary">
              <th className="w-12 px-3 py-3">#</th>
              <th className="min-w-[190px] px-3 py-3">Product</th>
              <th className="w-24 px-3 py-3 text-right">Boxes</th>
              <th className="w-24 px-3 py-3 text-right">Pieces</th>
              <th className="w-28 px-3 py-3 text-right">Pieces / Box</th>
              <th className="w-28 px-3 py-3 text-right">Total Qty</th>
              <th className="w-32 px-3 py-3 text-right">Rate / Box</th>
              <th className="w-36 px-3 py-3 text-right">Total</th>
              <th className="w-12 px-3 py-3"></th>
            </tr>
          </thead>

          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-16 text-center">
                  <div className="mx-auto flex max-w-xs flex-col items-center">
                    <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-surface-secondary text-muted">
                      <PackagePlus size={23} />
                    </div>

                    <p className="text-sm font-medium text-primary">
                      No products added yet
                    </p>

                    <p className="mt-1 text-xs text-secondary">
                      Select products to start your purchase invoice.
                    </p>

                    <button
                      type="button"
                      onClick={onAddProducts}
                      className="mt-4 text-sm font-semibold text-accent hover:underline"
                    >
                      + Add your first product
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item, index) => {
                const boxes = Number(item.boxes) || 0;
                const pieces = Number(item.pieces) || 0;
                const piecesPerBox = Math.max(
                  1,
                  Number(item.totalPieces) || 1
                );
                const rate = Number(item.rate) || 0;

                const quantity = boxes * piecesPerBox + pieces;

                const total =
                  boxes * rate + (rate / piecesPerBox) * pieces;

                return (
                  <tr
                    key={item.productId}
                    className="border-t border-border transition hover:bg-surface-secondary/40"
                  >
                    <td className="px-3 py-3 text-sm text-secondary">
                      {index + 1}
                    </td>

                    <td className="px-3 py-3">
                      <p className="max-w-[210px] truncate text-sm font-semibold text-primary">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-secondary">
                        {item.sku || 'No SKU'} · {item.unit || 'Unit'}
                      </p>
                    </td>

                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min="0"
                        value={item.boxes}
                        onChange={(event) =>
                          update(item, 'boxes', event.target.value)
                        }
                        className={numberInputClass}
                      />
                    </td>

                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min="0"
                        value={item.pieces}
                        onChange={(event) =>
                          update(item, 'pieces', event.target.value)
                        }
                        className={numberInputClass}
                      />
                    </td>

                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min="1"
                        value={item.totalPieces}
                        onChange={(event) =>
                          update(item, 'totalPieces', event.target.value)
                        }
                        className={numberInputClass}
                      />
                    </td>

                    <td className="px-3 py-3 text-right text-sm font-medium tabular-nums text-primary">
                      {quantity}
                    </td>

                    <td className="px-3 py-3">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.rate}
                        onChange={(event) =>
                          update(item, 'rate', event.target.value)
                        }
                        className={numberInputClass}
                      />
                    </td>

                    <td className="px-3 py-3 text-right text-sm font-semibold tabular-nums text-primary">
                      Rs. {total.toFixed(2)}
                    </td>

                    <td className="px-3 py-3">
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId)}
                        title="Remove product"
                        className="rounded-md p-2 text-secondary transition hover:bg-danger/10 hover:text-danger"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default PurchaseItemsTable;
