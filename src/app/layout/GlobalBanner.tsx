import { useGlobalBanner } from './hooks/useGlobalBanner';

const BANNER_COLORS: Record<string, string> = {
  info: 'bg-blue-700',
  success: 'bg-emerald-700',
  warning: 'bg-amber-700',
  error: 'bg-red-700'
};

export default function GlobalBanner() {
  const { banner } = useGlobalBanner();

  if (!banner) return null;

  const currentBg = BANNER_COLORS[banner.type] || BANNER_COLORS.info;

  return (
    <div className={`w-full py-2.5 px-4 text-center font-semibold text-sm text-white shadow-md relative z-[1001] animate-fadeIn flex items-center justify-center ${currentBg}`}>
      <span className="tracking-wide">{banner.message}</span>
    </div>
  );
}
