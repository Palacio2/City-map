import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { FaPaperPlane, FaStar } from 'react-icons/fa';
import { CommentAvatar } from './CommentAvatar';

interface CommentFormProps {
  readonly authorName?: string;
  readonly avatarUrl?: string;
  readonly content: string;
  readonly rating: number;
  readonly isSubmitting: boolean;
  readonly onContentChange: (content: string) => void;
  readonly onRatingChange: (rating: number) => void;
  readonly onSubmit: (e: FormEvent) => void;
}

export const CommentForm = ({
  authorName,
  avatarUrl,
  content,
  rating,
  isSubmitting,
  onContentChange,
  onRatingChange,
  onSubmit
}: CommentFormProps) => {
  const { t } = useTranslation('db');

  return (
    <form onSubmit={onSubmit} className="bg-surface border border-borderClient p-4 sm:p-5 rounded-2xl flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <CommentAvatar url={avatarUrl} name={authorName} />
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-semibold text-textMain truncate">{authorName || t('comments.your_review')}</span>
          <span className="text-xs text-textSecondary">{t('comments.share_experience')}</span>
        </div>
      </div>

      <div className="flex justify-between">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRatingChange(star)}
            aria-label={`${star} / 5`}
            aria-pressed={star === rating}
            className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl transition-colors hover:bg-hover ${star <= rating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
          >
            <FaStar />
          </button>
        ))}
      </div>

      <textarea
        maxLength={5000}
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        aria-label={t('comments.your_review')}
        placeholder={t('comments.placeholder')}
        className="w-full bg-body border border-borderClient rounded-xl px-4 py-3 text-base sm:text-sm text-textMain min-h-[120px] resize-none focus:outline-hidden focus:ring-2 focus:ring-accent/20 focus:border-accent transition-colors placeholder:text-textMuted custom-scrollbar"
        disabled={isSubmitting}
      />

      <button
        type="submit"
        disabled={!content.trim() || isSubmitting}
        className="w-full h-11 bg-accent text-onAccent rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors hover:bg-accent-hover disabled:bg-hover disabled:text-textMuted disabled:cursor-not-allowed"
      >
        <FaPaperPlane className="text-xs" />
        {isSubmitting ? t('common.saving') : t('comments.submit')}
      </button>
    </form>
  );
};
