import { type ChangeEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { getSignedAvatarUrl, uploadAvatarFile, removeAvatarFile, updateUserAvatarUrl } from '../api/storageApi';
import { AVATAR_EXTENSIONS, AVATAR_MAX_BYTES } from '../config/avatar';
import { mapSupabaseError } from '@/shared/utils/errorHandler';

export const useAvatarUpload = (uid: string | null, filePath: string | null) => {
  const { t } = useTranslation('db');
  const queryClient = useQueryClient();

  const { data: signedUrl, isLoading: isLoadingUrl } = useQuery({
    queryKey: ['avatar', filePath],
    queryFn: () => filePath ? getSignedAvatarUrl(filePath) : null,
    enabled: !!filePath,
    staleTime: 1000 * 60 * 60,
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!uid) throw new Error('UID is missing');
      const extension = AVATAR_EXTENSIONS[file.type];
      if (!extension || file.size > AVATAR_MAX_BYTES) throw new Error('Unsupported avatar file');
      const newFilePath = `${uid}/${Date.now()}.${extension}`;

      await uploadAvatarFile(newFilePath, file);
      try {
        await updateUserAvatarUrl(newFilePath);
      } catch (error) {
        await removeAvatarFile(newFilePath).catch(() => undefined);
        throw error;
      }
      if (filePath && filePath !== newFilePath) await removeAvatarFile(filePath).catch(() => undefined);
    },
    // The profile holds the avatar path, so the new picture appears only after it is read again.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userProfile'] }),
  });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) uploadMutation.mutate(file);
    event.target.value = '';
  };

  return {
    signedUrl,
    isProcessing: uploadMutation.isPending || isLoadingUrl,
    error: uploadMutation.error ? mapSupabaseError(uploadMutation.error, t, t('profile.edit_page.errors.avatar_load_error')) : null,
    handleFileChange
  };
};
