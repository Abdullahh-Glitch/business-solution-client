import { forwardRef } from 'react';

const Textarea = forwardRef(
  (
    {
      error = false,
      rows = 4,
      className = '',
      ...props
    },
    ref
  ) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={`
          min-h-24 w-full resize-y rounded-lg
          border bg-surface px-3 py-2.5
          text-sm text-primary
          placeholder:text-muted
          outline-none transition-all duration-200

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
      />
    );
  }
);

Textarea.displayName = 'Textarea';

export default Textarea;