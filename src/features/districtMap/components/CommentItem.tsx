import { useTranslation } from 'react-i18next';
import { FaStar } from 'react-icons/fa';
import type { DistrictComment } from '@/features/stats/api/commentsApi';
import { useFormat } from '@/shared/hooks/useFormat';
import { CommentAvatar } from './CommentAvatar';

export const CommentItem = ({ comment }: { readonly comment: DistrictComment }) => {
  const { t } = useTranslation('db');
  const { formatDate } = useFormat();

  return (
    <div className="py-4 border-b border-borderClient last:border-0 flex flex-col gap-2">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
          <CommentAvatar url={comment.avatar_url} className="bg-body border-borderClient text-textMuted" />
          <div className="flex flex-col">
            <span className="font-semibold text-textMain text-sm">{comment.full_name || t('comments.default_user')}</span>
            <span className="text-[11px] text-textSecondary">{formatDate(comment.created_at, { year: 'numeric', month: 'long', day: 'numeric' }, '—')}</span>
          </div>
        </div>
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((star) => (
            <FaStar key={star} className={`text-[12px] ${star <= (comment.rating || 5) ? 'text-yellow-400' : 'text-slate-200 dark:text-slate-700'}`} />
          ))}
        </div>
      </div>
      <p className="text-sm text-textMain leading-relaxed m-0 mt-1 whitespace-pre-wrap sm:pl-12">{comment.content}</p>
    </div>
  );
};
