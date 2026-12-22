import type { DistrictComment } from '@/features/stats/api/commentsApi';

/** The admin endpoint joins the city of the commented district. */
export type AdminComment = DistrictComment & { districts?: { city_id: string } | null };

export type CommentAuthors = Record<string, { email: string; role: string }>;
