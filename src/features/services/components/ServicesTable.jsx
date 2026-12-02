
import { Pencil, Scissors } from 'lucide-react';

import DataTable from '../../../components/ui/DataTable';
import Badge from '../../../components/ui/Badge';

const formatCurrency = (value) =>
  `Rs ${Number(value || 0).toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDuration = (value) => {
  const minutes = Number(value || 0);

  if (minutes === 0) return '—';

  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return remainingMinutes
    ? `${hours} hr ${remainingMinutes} min`
    : `${hours} hr`;
};

const ServicesTable = ({
  services = [],
  loading = false,
  onEdit,
}) => {
  const columns = [
    {
      key: 'service',
      header: 'Service',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Scissors size={17} />
          </div>

          <div className="min-w-0">
            <p className="truncate font-medium text-primary">
              {row.name}
            </p>

            <p className="mt-0.5 max-w-xs truncate text-xs text-secondary">
              {row.description || 'No description'}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'duration',
      header: 'Duration',
      render: (row) => (
        <span className="text-secondary">
          {formatDuration(row.durationMinutes)}
        </span>
      ),
    },
    {
      key: 'products',
      header: 'Products',
      render: (row) => (
        <span className="text-secondary">
          {Number(row.productsCount || 0)}
        </span>
      ),
    },
    {
      key: 'price',
      header: 'Price',
      render: (row) => (
        <span className="font-medium text-primary">
          {formatCurrency(row.price)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.inActive ? 'neutral' : 'success'}>
          {row.inActive ? 'Inactive' : 'Active'}
        </Badge>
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
      data={services}
      loading={loading}
      rowKey="id"
      emptyTitle="No services found"
      emptyDescription="Services matching your selection will appear here."
    />
  );
};

export default ServicesTable;
