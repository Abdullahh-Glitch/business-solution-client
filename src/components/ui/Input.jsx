import { forwardRef } from 'react';

const Input = forwardRef(
  (
    {
      type = 'text',
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      error = false,
      className = '',
      ...props
    },
    ref
  ) => {
    return (
      <div className="relative w-full">

        {LeftIcon && (
          <LeftIcon
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
          />
        )}

        <input
          ref={ref}
          type={type}
          className={`
            h-10 w-full rounded-lg border
            bg-surface px-3 text-sm text-primary
            placeholder:text-muted
            outline-none transition-all duration-200

            focus:border-accent
            focus:ring-2 focus:ring-accent/15

            disabled:cursor-not-allowed
            disabled:bg-surface-secondary
            disabled:opacity-60

            ${LeftIcon ? 'pl-10' : ''}
            ${RightIcon ? 'pr-10' : ''}

            ${
              error
                ? 'border-danger focus:border-danger focus:ring-danger/15'
                : 'border-border'
            }

            ${className}
          `}
          {...props}
        />

        {RightIcon && (
          <RightIcon
            size={17}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
          />
        )}

      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;