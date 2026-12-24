export interface DistrictComment {
  id: string;
  district_id: string;
  user_id: string;
  content: string;
  rating: number | null;
  is_hidden: boolean | null;
  created_at: string | null;
  full_name?: string | null;
  avatar_url?: string | null;
}
