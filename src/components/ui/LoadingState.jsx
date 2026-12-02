import { LoaderCircle } from 'lucide-react';

const LoadingState = ({
  message = 'Loading...',
  size = 'default',
}) => {
  return (
    <div
      className={`
        flex flex-col items-center justify-center gap-3
        text-secondary
        ${size === 'large' ? 'min-h-64' : 'min-h-40'}
      `}
    >
      <LoaderCircle
        size={24}
        className="animate-spin text-accent"
      />

      <p className="text-sm">{message}</p>
    </div>
  );
};

export default LoadingState;