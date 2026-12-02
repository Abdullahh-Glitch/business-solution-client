
import { Pencil, Package } from 'lucide-react';

import DataTable from '../../../components/ui/DataTable';
import Badge from '../../../components/ui/Badge';

const formatCurrency = (value) =>
  `Rs ${Number(value || 0).toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const ProductsTable = ({
  products = [],
  loading = false,
  onEdit,
}) => {
  const columns = [
    {
      key: 'product',
      header: 'Product',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface-secondary text-secondary">
            <Package size={17} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-medium text-primary">
              {row.name}
            </p>
            <p className="mt-0.5 text-xs text-secondary">
              {row.sku || 'No SKU'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => (
        <span className="text-secondary">
          {row.categoryName || '—'}
        </span>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row) => (
        <Badge variant={row.isServiceProduct ? 'info' : 'neutral'}>
          {row.isServiceProduct ? 'Service Product' : 'Regular'}
        </Badge>
      ),
    },
    {
      key: 'stock',
      header: 'Stock',
      render: (row) => {
        const stock = Number(row.currentStock || 0);
        const minimum = Number(row.minStock || 0);

        const stockVariant =
          stock <= 0
            ? 'danger'
            : stock <= minimum
              ? 'warning'
              : 'success';

        return (
          <div className="flex flex-col items-start gap-1">
            <Badge variant={stockVariant}>
              {stock <= 0
                ? 'Out of Stock'
                : stock <= minimum
                  ? 'Low Stock'
                  : 'In Stock'}
            </Badge>

            <span className="text-xs text-secondary">
              {stock} {row.unit || 'units'}
            </span>
          </div>
        );
      },
    },
    {
      key: 'salesPrice',
      header: 'Sales Price',
      render: (row) => (
        <span className="font-medium text-primary">
          {formatCurrency(row.salesPrice)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      cellClassName: 'text-right',
      render: (row) => (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onEdit?.(row);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-medium text-secondary transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent"
        >
          <Pencil size={14} />
          Edit
        </button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={products}
      loading={loading}
      rowKey="id"
      emptyTitle="No products found"
      emptyDescription="Products matching your selection will appear here."
    />
  );
};

export default ProductsTable;
