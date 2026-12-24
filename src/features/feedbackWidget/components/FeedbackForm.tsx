import { useTranslation } from 'react-i18next';
import { CustomSelect } from '@/shared/ui/CustomSelect';
import { ScreenshotField } from './ScreenshotField';
import type { useFeedbackWidget } from '../hooks/useFeedbackWidget';
import type { FeedbackType } from '../types';

interface FeedbackFormProps {
  readonly widget: ReturnType<typeof useFeedbackWidget>;
}

export function FeedbackForm({ widget }: FeedbackFormProps) {
  const { t } = useTranslation('db');
  const {
    errorMsg, formData, isCapturing, screenshotPreview, isPending,
    handleCapture, handleSubmit, removeScreenshot, updateType, updateMessage
  } = widget;

  return (
    <form onSubmit={handleSubmit} className="px-6 sm:px-8 pb-6 sm:pb-8 flex flex-col gap-5 relative z-10">
      {errorMsg && (
        <div className="bg-danger/10 text-danger border border-danger/20 p-4 rounded-2xl text-[13px] font-medium text-center animate-popIn">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-col gap-2 relative z-20">
        <label className="text-[12px] font-bold text-textMain uppercase tracking-widest ml-1 opacity-90">
          {t('feedback.fields.type_label')}
        </label>
        <CustomSelect
          value={formData.type}
          onChange={(val) => updateType(val as FeedbackType)}
          options={[
            { value: 'critical', label: t('feedback.types.critical') },
            { value: 'data_error', label: t('feedback.types.data_error') },
            { value: 'ui_bug', label: t('feedback.types.ui_bug') },
            { value: 'suggestion', label: t('feedback.types.suggestion') }
          ]}
          disabled={isPending}
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="feedback-message" className="text-[12px] font-bold text-textMain uppercase tracking-widest ml-1 opacity-90">
          {t('feedback.fields.description_label')}
        </label>
        <textarea
          id="feedback-message"
          placeholder={t('feedback.fields.description_placeholder')}
          value={formData.message}
          onChange={e => updateMessage(e.target.value)}
          className="w-full px-4 py-3.5 bg-body border-none rounded-2xl text-textMain text-[14px] transition-all ring-1 ring-borderClient focus:outline-hidden focus:ring-2 focus:ring-accent placeholder-textSecondary/50 resize-y min-h-[120px]"
          disabled={isPending}
        />
      </div>

      <ScreenshotField
        preview={screenshotPreview}
        isCapturing={isCapturing}
        isPending={isPending}
        onCapture={handleCapture}
        onRemove={removeScreenshot}
      />

      <button
        type="submit"
        disabled={isPending}
        className="w-full mt-3 py-4 text-onAccent font-bold font-heading text-[14px] uppercase tracking-widest rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 group bg-accent hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 disabled:bg-textSecondary disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:transform-none"
      >
        {isPending ? (
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          t('feedback.actions.submit')
        )}
      </button>
    </form>
  );
}
