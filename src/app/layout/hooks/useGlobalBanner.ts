import { useQuery } from '@tanstack/react-query';
import { fetchGlobalBanner } from '../api/globalBannerApi';

const CHECK_EVERY_MS = 10 * 60 * 1000;

/** Announcements are rare, so they are checked from time to time instead of holding a connection for every visitor. */
export const useGlobalBanner = () => {
  const { data: banner } = useQuery({
    queryKey: ['globalBanner'],
    queryFn: fetchGlobalBanner,
    staleTime: CHECK_EVERY_MS / 2,
    refetchInterval: CHECK_EVERY_MS,
    refetchOnWindowFocus: true,
  });

  return { banner };
};
