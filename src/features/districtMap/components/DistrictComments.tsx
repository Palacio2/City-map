import { useTranslation } from 'react-i18next';
import { FaUserCircle, FaStar } from 'react-icons/fa';
import { useDistrictComments } from '../hooks/useDistrictComments';
import { CommentForm } from './CommentForm';
import { CommentItem } from './CommentItem';
import { LoadError } from '@/shared/ui/LoadError';

export const DistrictComments = ({ districtId }: { readonly districtId: string }) => {
  const { t } = useTranslation('db');
  const {
    user,
    ownAvatar,
    comments,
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
    <div className="flex flex-col gap-6 mt-2 max-w-3xl mx-auto w-full pb-8">
      {user ? (
        <CommentForm
          authorName={user.user_metadata?.full_name || user.email}
          avatarUrl={ownAvatar}
          content={content}
          rating={rating}
          isSubmitting={isSubmitting}
          onContentChange={setContent}
          onRatingChange={setRating}
          onSubmit={handleSubmit}
        />
      ) : (
        <div className="bg-body border border-borderClient rounded-2xl p-6 text-sm flex flex-col items-center justify-center gap-3 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-warning/10 text-warning flex items-center justify-center">
            <FaUserCircle className="text-2xl" />
          </div>
          <span className="font-medium text-center text-textMain">{t('comments.auth_required')}</span>
        </div>
      )}

      <div className="flex flex-col gap-4 mt-2">
        {comments.length > 0 ? (
          <>
            <h3 className="text-lg font-heading font-semibold text-textMain mb-1">
              {t('comments.list_title', 'Відгуки мешканців')} <span className="text-textSecondary font-normal text-sm ml-1">({comments.length})</span>
            </h3>
            {comments.map(comment => <CommentItem key={comment.id} comment={comment} />)}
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
