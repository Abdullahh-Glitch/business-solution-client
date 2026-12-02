import { Inbox } from 'lucide-react';

const EmptyState = ({
  title = 'No records found',
  description = 'There is nothing to display here yet.',
  icon: Icon = Inbox,
  action,
}) => {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center px-5 py-10 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl bg-surface-secondary text-secondary">
        <Icon size={22} />
      </div>

      <h3 className="mt-4 text-sm font-semibold text-primary">
        {title}
      </h3>

      <p className="mt-1 max-w-sm text-xs leading-5 text-secondary">
        {description}
      </p>

      {action && (
        <div className="mt-4">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;