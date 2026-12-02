import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

const Select = forwardRef(
  (
    {
      options = [],
      placeholder = 'Select an option',
      error = false,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div className="relative w-full">

        <select
          ref={ref}
          defaultValue=""
          className={`
            h-10 w-full appearance-none rounded-lg
            border bg-surface px-3 pr-10
            text-sm text-primary outline-none
            transition-all duration-200

            focus:border-accent
            focus:ring-2 focus:ring-accent/15

            disabled:cursor-not-allowed
            disabled:bg-surface-secondary
            disabled:opacity-60

            ${
              error
                ? 'border-danger focus:border-danger focus:ring-danger/15'
                : 'border-border'
            }

            ${className}
          `}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>

          {children ||
            options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
        </select>

        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
        />

      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;