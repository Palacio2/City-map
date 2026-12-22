import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchGlobalBanner, subscribeToGlobalBanner } from '../api/globalBannerApi';

export const useGlobalBanner = () => {
  const queryClient = useQueryClient();

  const { data: banner } = useQuery({
    queryKey: ['globalBanner'],
    queryFn: fetchGlobalBanner,
    staleTime: Infinity,
  });

  useEffect(() => subscribeToGlobalBanner(() => {
    void queryClient.invalidateQueries({ queryKey: ['globalBanner'] });
  }), [queryClient]);

  return { banner };
};
