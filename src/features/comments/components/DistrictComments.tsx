import { useTranslation } from 'react-i18next';
import { FaUserCircle, FaStar } from 'react-icons/fa';
import { useDistrictComments } from '../hooks/useDistrictComments';
import { CommentForm } from './CommentForm';
import { CommentItem } from './CommentItem';
import { accountName } from '@/shared/utils/accountProfile';
import { LoadError } from '@/shared/ui/LoadError';

export const DistrictComments = ({ districtId }: { readonly districtId: string }) => {
  const { t } = useTranslation('db');
  const {
    user,
    ownAvatar,
    comments,
    hasMore,
    loadMore,
    loadingMore,
    isLoading,
    loadFailed,
    refetch,
    content,
    setContent,
    rating,
    setRating,
    isSubmitting,
    handleSubmit,
  } = useDistrictComments(districtId);

  if (isLoading) {
    return <div className="p-4 text-center text-textSecondary">{t('common.status.loading')}</div>;
  }

  if (loadFailed) return <LoadError onRetry={refetch} />;

  return (
    <div className="grid gap-6 md:grid-cols-[320px_minmax(0,1fr)] items-start w-full pb-4">
      <div>
      {user ? (
        <CommentForm
          authorName={accountName(user.user_metadata) || user.email}
          avatarUrl={ownAvatar}
          content={content}
          rating={rating}
          isSubmitting={isSubmitting}
          onContentChange={setContent}
          onRatingChange={setRating}
          onSubmit={handleSubmit}
        />
      ) : (
        <div className="bg-surface border border-borderClient rounded-2xl p-6 text-sm flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center">
            <FaUserCircle className="text-2xl" />
          </div>
          <span className="font-medium text-center text-textMain">{t('comments.auth_required')}</span>
        </div>
      )}
      </div>

      <div className="flex flex-col gap-3 min-w-0">
        {comments.length > 0 ? (
          <>
            <h3 className="text-lg font-heading font-semibold text-textMain m-0">
              {t('comments.list_title', 'Відгуки мешканців')} <span className="text-textSecondary font-normal text-sm ml-1">({comments.length}{hasMore ? '+' : ''})</span>
            </h3>
            {comments.map(comment => <CommentItem key={comment.id} comment={comment} />)}
            {hasMore && (
              <button
                type="button"
                onClick={() => loadMore()}
                disabled={loadingMore}
                className="self-center px-5 py-2.5 rounded-xl border border-borderClient text-sm font-medium text-textMain hover:bg-hover disabled:opacity-50 cursor-pointer"
              >
                {t('comments.load_more')}
              </button>
            )}
          </>
        ) : (
          <div className="text-center text-sm text-textSecondary py-12 bg-surface border border-dashed border-borderClient rounded-2xl flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 bg-body rounded-full flex items-center justify-center text-textMuted text-xl mb-1">
              <FaStar />
            </div>
            <span>{t('comments.empty')}</span>
          </div>
        )}
      </div>
    </div>
  );
};
