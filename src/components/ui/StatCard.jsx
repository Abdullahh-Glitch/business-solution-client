const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  trend,
  trendType = 'positive',
}) => {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-secondary">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-semibold tracking-tight text-primary">
            {value}
          </h3>
        </div>

        {Icon && (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
            <Icon size={19} />
          </div>
        )}
      </div>

      {(description || trend) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {trend && (
            <span
              className={
                trendType === 'positive'
                  ? 'font-medium text-success'
                  : trendType === 'negative'
                    ? 'font-medium text-danger'
                    : 'font-medium text-secondary'
              }
            >
              {trend}
            </span>
          )}

          {description && (
            <span className="text-secondary">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;