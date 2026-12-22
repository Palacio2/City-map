import { FaStar } from 'react-icons/fa';

export default function FormattedRating({ value }: { value: number | null }) {
  if (value === null) return <>{'-'}</>;
  return (
    <span className="flex items-center justify-center gap-1 font-bold text-accent">
      {value.toFixed(1)} <FaStar className="text-xs" />
    </span>
  );
}
