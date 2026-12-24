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
    <form onSubmit={onSubmit} className="bg-surface border border-borderClient p-4 sm:p-5 rounded-2xl shadow-xs flex flex-col gap-4 transition-all focus-within:border-accent/40 focus-within:shadow-md">

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
           <CommentAvatar url={avatarUrl} className="bg-accent/10 text-accent border-accent/20" />
           <div className="flex flex-col">
             <span className="text-sm font-semibold text-textMain">{authorName || t('comments.your_review', 'Ваш відгук')}</span>
             <span className="text-xs text-textSecondary">{t('comments.share_experience', 'Поділіться досвідом')}</span>
           </div>
        </div>

        <div className="flex items-center gap-1 bg-body px-2 py-1.5 rounded-lg border border-borderClient self-start sm:self-auto">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onRatingChange(star)}
              aria-label={`${star} / 5`}
              aria-pressed={star === rating}
              className={`text-xl sm:text-lg focus:outline-hidden transition-transform hover:scale-110 ${star <= rating ? 'text-yellow-400 drop-shadow-xs' : 'text-slate-200 dark:text-slate-700'}`}
            >
              <FaStar />
            </button>
          ))}
        </div>
      </div>

      <textarea
        maxLength={5000}
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        placeholder={t('comments.placeholder')}
        className="w-full bg-body border border-borderClient rounded-xl px-4 py-3 text-sm text-textMain min-h-[100px] resize-none focus:outline-hidden focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all placeholder:text-textMuted custom-scrollbar"
        disabled={isSubmitting}
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={!content.trim() || isSubmitting}
          className="bg-accent text-onAccent px-6 py-2.5 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all hover:bg-accent/90 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md hover:-translate-y-0.5 disabled:hover:translate-y-0 disabled:hover:shadow-none"
        >
          <FaPaperPlane className="text-xs" />
          {isSubmitting ? t('common.saving') : t('comments.submit', 'Залишити відгук')}
        </button>
      </div>
    </form>
  );
};
