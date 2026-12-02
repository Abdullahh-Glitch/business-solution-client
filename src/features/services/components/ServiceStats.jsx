
import { Scissors, CheckCircle, XCircle } from 'lucide-react';

const ServiceStats = ({ stats = {} }) => {
  const {
    totalServices = 0,
    activeServices = 0,
    inactiveServices = 0,
  } = stats;

  const statCards = [
    {
      label: 'Total Services',
      value: totalServices,
      icon: Scissors,
      iconClass: 'bg-accent-soft text-accent',
    },
    {
      label: 'Active Services',
      value: activeServices,
      icon: CheckCircle,
      iconClass: 'bg-success/10 text-success',
    },
    {
      label: 'Inactive Services',
      value: inactiveServices,
      icon: XCircle,
      iconClass: 'bg-danger/10 text-danger',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

export default ServiceStats;
