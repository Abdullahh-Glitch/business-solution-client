import { cloneElement, isValidElement, useId } from 'react';

const FormField = ({
  label,
  error,
  required = false,
  hint,
  children,
  className = '',
}) => {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const field = isValidElement(children)
    ? cloneElement(children, {
        id,
        error: Boolean(error),
        required,
        'aria-invalid': Boolean(error),
        'aria-describedby': error
          ? errorId
          : hint
            ? hintId
            : undefined,
      })
    : children;

  return (
    <div className={`flex w-full flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-primary"
        >
          {label}
          {required && <span className="ml-1 text-danger">*</span>}
        </label>
      )}

      {field}

      {error ? (
        <p id={errorId} className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

export default FormField;