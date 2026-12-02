import { X } from 'lucide-react';

const Card = ({
  children,
  title,
  description,
  action,
  padding = true,
  className = '',
}) => {
  return (
    <section
      className={`
        rounded-xl border border-border
        bg-surface shadow-sm
        ${className}
      `}
    >
      {(title || description || action) && (
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            {title && (
              <h2 className="text-sm font-semibold text-primary">
                {title}
              </h2>
            )}

            {description && (
              <p className="mt-1 text-xs text-secondary">
                {description}
              </p>
            )}
          </div>

          {action}
        </div>
      )}

      <div className={padding ? 'p-5' : ''}>
        {children}
      </div>
    </section>
  );
};

export default Card;