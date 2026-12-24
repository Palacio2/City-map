import { useTranslation } from 'react-i18next';
import { HiCamera, HiTrash } from 'react-icons/hi';

interface ScreenshotFieldProps {
  readonly preview: string | null;
  readonly isCapturing: boolean;
  readonly isPending: boolean;
  readonly onCapture: () => void;
  readonly onRemove: () => void;
}

export function ScreenshotField({ preview, isCapturing, isPending, onCapture, onRemove }: ScreenshotFieldProps) {
  const { t } = useTranslation('db');

  return (
    <div className="w-full mt-1">
      {!preview ? (
        <button
          type="button"
          onClick={onCapture}
          disabled={isCapturing || isPending}
          className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-body text-textMain text-[14px] font-bold ring-1 ring-borderClient hover:ring-accent hover:text-accent transition-all disabled:opacity-50 group"
        >
          <HiCamera className="text-xl text-textSecondary group-hover:text-accent transition-colors" />
          {isCapturing ? t('feedback.actions.capturing') : t('feedback.actions.capture')}
        </button>
      ) : (
        <div className="relative w-full h-[140px] rounded-2xl overflow-hidden border border-borderClient shadow-xs group">
          <img src={preview} alt={t('feedback.alt.screenshot')} className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
          <button
            type="button"
            onClick={onRemove}
            disabled={isPending}
            className="absolute top-2 right-2 bg-surface/90 backdrop-blur-md text-danger border border-borderClient w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-all hover:bg-danger hover:text-onAccent active:scale-95 disabled:opacity-50"
            title={t('feedback.actions.remove')}
          >
            <HiTrash size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
