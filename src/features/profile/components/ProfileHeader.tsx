import { useTranslation } from 'react-i18next';
import { AvatarUpload } from './AvatarUpload';
import { DistrictMosaic } from '@/shared/ui/DistrictMosaic';
import type { ProfileHeaderProps } from '../types';
import { FaEnvelope, FaPhoneAlt } from 'react-icons/fa';

export const ProfileHeader = ({ profile }: ProfileHeaderProps) => {
  const { t } = useTranslation('db');

  return (
    <div className="bg-surface rounded-[2rem] shadow-xs border border-borderClient overflow-hidden flex flex-col items-center relative">
      {/* Banner / Cover area */}
      <div className="w-full h-28 sm:h-36 relative overflow-hidden">
        <DistrictMosaic seed={profile.id} className="absolute inset-0 w-full h-full bg-[#06402f] text-white/10 [--mosaic-lit:rgba(52,211,153,0.55)]" />
      </div>

      {/* Avatar (overlapping banner) */}
      <div className="relative -mt-14 sm:-mt-16 mb-4 z-10">
        <div className="relative rounded-full p-1.5 bg-surface shadow-md">
          <AvatarUpload uid={profile.id} url={profile.avatar_url} />
        </div>
      </div>

      {/* User Info */}
      <div className="flex flex-col items-center w-full px-6 pb-8 text-center relative z-10">
        <h1 className="text-2xl sm:text-3xl font-bold font-sans text-textMain m-0 tracking-tight mb-4">
          {profile.full_name || t('profile.labels.full_name')}
        </h1>
        
        <div className="flex flex-wrap items-center justify-center gap-3 text-textSecondary text-[0.9rem] font-medium">
          <div className="flex items-center gap-2 px-4 py-1.5 bg-body rounded-full border border-borderClient">
            <FaEnvelope className="text-textSecondary/60" />
            <span>{profile.email}</span>
          </div>
          {profile.phone && (
            <div className="flex items-center gap-2 px-4 py-1.5 bg-body rounded-full border border-borderClient">
              <FaPhoneAlt className="text-textSecondary/60" />
              <span>{profile.phone}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
