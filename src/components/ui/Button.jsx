import { LoaderCircle } from 'lucide-react';

const variants = {
  primary:
    'bg-accent text-white border border-transparent hover:bg-accent-hover',

  secondary:
    'bg-surface-secondary text-primary border border-border hover:bg-border',

  outline:
    'bg-transparent text-primary border border-border hover:bg-surface-secondary',

  ghost:
    'bg-transparent text-secondary border border-transparent hover:bg-surface-secondary hover:text-primary',

  danger:
    'bg-danger text-white border border-transparent hover:opacity-90',
};

const sizes = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-10 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2
        whitespace-nowrap rounded-lg font-medium
        transition-all duration-200
        focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-accent
        focus-visible:ring-offset-2
        focus-visible:ring-offset-background
        disabled:pointer-events-none disabled:opacity-50
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <LoaderCircle size={16} className="animate-spin" />
      ) : (
        LeftIcon && <LeftIcon size={16} />
      )}

      {children}

      {!loading && RightIcon && <RightIcon size={16} />}
    </button>
  );
};

export default Button;