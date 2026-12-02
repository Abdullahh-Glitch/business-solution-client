const variants = {
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
  warning: 'bg-warning/10 text-warning',
  info: 'bg-accent-soft text-accent',
  neutral: 'bg-surface-secondary text-secondary',
};

const Badge = ({
  children,
  variant = 'neutral',
  dot = false,
  className = '',
}) => {
  return (
    <span
      className={`
        inline-flex w-fit items-center gap-1.5
        rounded-full px-2.5 py-1
        text-xs font-medium
        ${variants[variant] || variants.neutral}
        ${className}
      `}
    >
      {dot && (
        <span className="size-1.5 rounded-full bg-current" />
      )}

      {children}
    </span>
  );
};

export default Badge;