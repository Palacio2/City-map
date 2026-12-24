import { useTranslation } from 'react-i18next';
import { FaStar } from 'react-icons/fa';
import type { DistrictComment } from '../types';
import { useFormat } from '@/shared/hooks/useFormat';
import { CommentAvatar } from './CommentAvatar';

export const CommentItem = ({ comment }: { readonly comment: DistrictComment }) => {
  const { t } = useTranslation('db');
  const { formatDate } = useFormat();

  return (
    <article className="p-4 sm:p-5 bg-surface border border-borderClient rounded-2xl flex flex-col gap-3">
      <div className="flex justify-between items-center gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <CommentAvatar url={comment.avatar_url} name={comment.full_name || t('comments.default_user')} />
          <div className="flex flex-col min-w-0">
            <span className="font-semibold text-textMain text-sm truncate">{comment.full_name || t('comments.default_user')}</span>
            <span className="text-xs text-textSecondary">{formatDate(comment.created_at, { year: 'numeric', month: 'long', day: 'numeric' }, '—')}</span>
          </div>
        </div>
        <div className="flex gap-0.5 shrink-0" role="img" aria-label={`${comment.rating || 5} / 5`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <FaStar key={star} className={`text-sm ${star <= (comment.rating || 5) ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700'}`} />
          ))}
        </div>
      </div>
      <p className="text-sm text-textMain leading-relaxed m-0 whitespace-pre-wrap break-words">{comment.content}</p>
    </article>
  );
};
