export interface LoaderProps {
  readonly size?: 'small' | 'medium' | 'large';
  readonly fullScreen?: boolean;
  readonly text?: string | null;
  readonly className?: string;
}

export default function Loader({
  size = 'large',
  fullScreen = false,
  text = null,
  className = ''
}: LoaderProps) {
  const containerBase = fullScreen
    ? "w-full flex-1 min-h-[calc(100dvh-var(--header-height))] flex flex-col items-center justify-center gap-5 animate-fadeIn [animation-delay:200ms]"
    : "flex flex-col items-center justify-center gap-4 p-8 w-full h-full";

  const dimensions = {
    small: 'w-5 h-5',
    medium: 'w-12 h-12',
    large: 'w-14 h-14',
  }[size] || 'w-12 h-12';

  const borderWidth = size === 'small' ? 'border-2' : 'border-[3px]';
  const inset = size === 'small' ? 'inset-0.5' : size === 'large' ? 'inset-1.5' : 'inset-1';

  return (
    <div role="status" className={`${containerBase} ${className}`}>
      <div className={`relative ${dimensions}`}>
        <div
          className={`absolute inset-0 rounded-full border-transparent border-t-accent border-r-accent/30 ${borderWidth} animate-[spin_1s_cubic-bezier(0.68,-0.55,0.265,1.55)_infinite]`}
        />
        <div
          className={`absolute ${inset} rounded-full border-transparent border-b-accent border-l-accent/40 ${borderWidth} animate-[spin_1.2s_linear_infinite_reverse]`}
        />
      </div>
      {text && (
        <span className="text-sm font-medium text-textSecondary">
          {text}
        </span>
      )}
    </div>
  );
}