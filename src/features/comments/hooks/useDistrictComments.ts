import { useState } from 'react';
import type { FormEvent } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { accountAvatar } from '@/shared/utils/accountProfile';
import { mapSupabaseError } from '@/shared/utils/errorHandler';
import { useAuth } from '@/features/auth/context/useAuth';
import { getSignedAvatarUrl } from '@/features/profile/api/storageApi';
import { addComment, fetchComments, type CommentsPage } from '../api/commentsApi';

const DEFAULT_RATING = 5;
// Signed avatar links in the response live for five minutes.
const COMMENTS_REFRESH_MS = 240_000;
const AVATAR_REFRESH_MS = 50 * 60 * 1000;

const getCommentsKey = (districtId: string) => ['district-comments', districtId];

export const useDistrictComments = (districtId: string) => {
  const { t } = useTranslation('db');
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(DEFAULT_RATING);

  const avatarPath = accountAvatar(session?.user.user_metadata);
  const { data: ownAvatar } = useQuery({
    queryKey: ['comment-avatar', session?.user.id, avatarPath],
    queryFn: () => getSignedAvatarUrl(avatarPath),
    enabled: !!avatarPath,
    staleTime: AVATAR_REFRESH_MS,
    refetchInterval: AVATAR_REFRESH_MS,
    retry: false,
  });

  const { data, isPending, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: getCommentsKey(districtId),
    queryFn: ({ pageParam }) => fetchComments(districtId, pageParam),
    initialPageParam: 0,
    getNextPageParam: (page, pages) => page.hasMore ? pages.reduce((count, { data }) => count + data.length, 0) : undefined,
    enabled: !!districtId,
    staleTime: 0,
    gcTime: COMMENTS_REFRESH_MS,
    refetchInterval: COMMENTS_REFRESH_MS,
    refetchIntervalInBackground: true,
  });

  // A comment written meanwhile moves the pages by one and would appear twice.
  const comments = [...new Map(data?.pages.flatMap(page => page.data).map(comment => [comment.id, comment])).values()];

  const submission = useMutation({
    mutationFn: (comment: { districtId: string; content: string; rating: number }) =>
      addComment(comment.districtId, comment.content, comment.rating),
    // Fail at once when offline instead of leaving the form in the saving state.
    networkMode: 'always',
    onSuccess: (added, comment) => {
      const queryKey = getCommentsKey(comment.districtId);
      queryClient.setQueryData<InfiniteData<CommentsPage, number>>(queryKey, previous => previous && {
        ...previous, pages: previous.pages.map((page, index) => index ? page : { ...page, data: [added, ...page.data] }),
      });
      // The inserted row has no author name or avatar; the list endpoint adds them.
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (err) => alert(mapSupabaseError(err, t, t('comments.add_error'))),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = content.trim();
    if (!text || !session || submission.isPending) return;
    submission.mutate({ districtId, content: text, rating }, {
      onSuccess: () => {
        setContent('');
        setRating(DEFAULT_RATING);
      },
    });
  };

  return {
    user: session?.user ?? null,
    ownAvatar,
    comments,
    hasMore: hasNextPage,
    loadMore: fetchNextPage,
    loadingMore: isFetchingNextPage,
    isLoading: isPending,
    loadFailed: !isPending && !data,
    refetch,
    content,
    setContent,
    rating,
    setRating,
    isSubmitting: submission.isPending,
    handleSubmit,
  };
};
