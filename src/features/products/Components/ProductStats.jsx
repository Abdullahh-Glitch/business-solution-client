import { Package, AlertTriangle, XCircle, Wrench } from 'lucide-react';

const ProductStats = ({ stats = {} }) => {
  const {
    totalProducts = 0,
    lowStockProducts = 0,
    outOfStockProducts = 0,
    serviceProducts = 0,
  } = stats;

  const statCards = [
    {
      label: 'Total Products',
      value: totalProducts,
      icon: Package,
      iconClass: 'bg-accent-soft text-accent',
    },
    {
      label: 'Low Stock',
      value: lowStockProducts,
      icon: AlertTriangle,
      iconClass: 'bg-warning/10 text-warning',
    },
    {
      label: 'Out of Stock',
      value: outOfStockProducts,
      icon: XCircle,
      iconClass: 'bg-danger/10 text-danger',
    },
    {
      label: 'Service Products',
      value: serviceProducts,
      icon: Wrench,
      iconClass: 'bg-success/10 text-success',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statCards.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-xl border border-border bg-surface p-4 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-secondary">{stat.label}</p>

              <div
                className={`flex size-9 items-center justify-center rounded-lg ${stat.iconClass}`}
              >
                <Icon size={18} />
              </div>
            </div>

            <p className="mt-3 text-2xl font-semibold tracking-tight text-primary">
              {Number(stat.value).toLocaleString('en-PK')}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default ProductStats;