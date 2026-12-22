import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/context/AuthContext';
import { getSignedAvatarUrl } from '@/features/profile/api/storageApi';
import { addComment, fetchComments } from '@/features/stats/api/commentsApi';
import type { DistrictComment } from '@/features/stats/api/commentsApi';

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

  const avatarPath = session?.user?.user_metadata?.avatar_url;
  const { data: ownAvatar } = useQuery({
    queryKey: ['comment-avatar', session?.user.id, avatarPath],
    queryFn: () => getSignedAvatarUrl(avatarPath),
    enabled: typeof avatarPath === 'string' && !!avatarPath,
    staleTime: AVATAR_REFRESH_MS,
    refetchInterval: AVATAR_REFRESH_MS,
    retry: false,
  });

  const { data: comments, isPending, refetch } = useQuery({
    queryKey: getCommentsKey(districtId),
    queryFn: () => fetchComments(districtId),
    enabled: !!districtId,
    staleTime: 0,
    gcTime: COMMENTS_REFRESH_MS,
    refetchInterval: COMMENTS_REFRESH_MS,
    refetchIntervalInBackground: true,
  });

  const submission = useMutation({
    mutationFn: (comment: { districtId: string; content: string; rating: number }) =>
      addComment(comment.districtId, comment.content, comment.rating),
    // Fail at once when offline instead of leaving the form in the saving state.
    networkMode: 'always',
    onSuccess: (added, comment) => {
      const queryKey = getCommentsKey(comment.districtId);
      queryClient.setQueryData<DistrictComment[]>(queryKey, previous => previous && [added, ...previous]);
      // The inserted row has no author name or avatar; the list endpoint adds them.
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: (err) => alert(err.message || t('comments.add_error')),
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
    comments: comments ?? [],
    isLoading: isPending,
    loadFailed: !isPending && !comments,
    refetch,
    content,
    setContent,
    rating,
    setRating,
    isSubmitting: submission.isPending,
    handleSubmit,
  };
};
