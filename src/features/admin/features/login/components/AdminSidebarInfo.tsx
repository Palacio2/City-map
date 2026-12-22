import { useTranslation } from 'react-i18next';
import { FaShieldAlt } from 'react-icons/fa';
import SystemStatusPanel from './SystemStatusPanel';
import TipsCard from './TipsCard';
import UpdatesCard from './UpdatesCard';

interface AdminSidebarInfoProps {
  onCloseMobile?: () => void;
}

export default function AdminSidebarInfo({ onCloseMobile }: AdminSidebarInfoProps) {
  const { t } = useTranslation('db');

  return (
    <div className="w-full h-full p-5 sm:p-6 lg:p-8 flex flex-col justify-between bg-[#faf7f2] dark:bg-[#1f1a17] z-20 overflow-y-auto relative scrollbar-thin">
      <svg className="absolute inset-0 w-full h-full stroke-[#c25e26]/15 fill-none pointer-events-none z-0" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="spatial-grid-sidebar" width="120" height="120" patternUnits="userSpaceOnUse">
            <path d="M0 60 L60 0 L120 60 L60 120 Z" strokeWidth="1" />
            <circle cx="60" cy="60" r="3" className="fill-[#c25e26]/20" />
            <circle cx="0" cy="60" r="2" className="fill-[#c25e26]/20" />
            <circle cx="120" cy="60" r="2" className="fill-[#c25e26]/20" />
          </pattern>
        </defs>
        <rect width="100%" fill="url(#spatial-grid-sidebar)" height="100%" />
      </svg>

      <div className="relative z-10 space-y-4">
        {/* Заголовок */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white dark:bg-[#2b2420] border border-[#e2d9cd] dark:border-[#423932] shadow-xs flex items-center justify-center text-[#c25e26]">
              <FaShieldAlt className="text-lg sm:text-xl" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[#2a2421] dark:text-[#faf7f2] tracking-tight m-0 leading-tight">
                {t('admin_panel.sidebar.title')}
              </h2>
              <p className="text-[10px] sm:text-[11px] font-semibold text-[#8c827a] tracking-normal mt-0.5">
                {t('admin_panel.sidebar.subtitle')}
              </p>
            </div>
          </div>
          {onCloseMobile && (
            <button
              type="button"
              aria-label={t('common.close')}
              onClick={onCloseMobile}
              className="md:hidden p-2 rounded-xl bg-[#faf7f2] dark:bg-[#2b2420] border border-[#e8e0d5] text-[#8c827a] hover:text-[#c25e26]"
            >
              ✕
            </button>
          )}
        </div>

        <SystemStatusPanel />
        <TipsCard />
        <UpdatesCard />

        {/* Useful Links */}
        <div className="bg-white/70 dark:bg-[#2b2420]/60 backdrop-blur-xs border border-[#e8e0d5] dark:border-[#3d332c] rounded-2xl p-3 shadow-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#8a7f76] mb-1">
            {t('admin_panel.links.header')}
          </p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-[#c25e26]">
            <a href="#status" className="hover:underline">{t('admin_panel.links.status')}</a>
            <a href="#docs" className="hover:underline">{t('admin_panel.links.security')}</a>
            <a href="#api" className="hover:underline">{t('admin_panel.links.api')}</a>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-4 pt-3 border-t border-[#e8e0d5] dark:border-[#38312c] text-[10px] text-[#9c9187] text-center sm:text-left">
        © {new Date().getFullYear()} Kvartals Inc. {t('admin_panel.footer.rights')}
      </div>
    </div>
  );
}
