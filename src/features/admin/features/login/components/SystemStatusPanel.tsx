import { useTranslation } from 'react-i18next';
import { FaServer, FaDatabase } from 'react-icons/fa';
import { useSystemStatus } from '../hooks/useSystemStatus';

export default function SystemStatusPanel() {
  const { t } = useTranslation('db');
  const { dbStatus, apiStatus, stats } = useSystemStatus();

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <div className={`flex items-center gap-2 p-2 rounded-xl border text-[11px] ${dbStatus.online ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
          <FaDatabase className={`text-xs ${dbStatus.online ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`} />
          <div className="flex flex-col">
            <span className={`font-semibold leading-none ${dbStatus.online ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'}`}>{t('admin_panel.status.database')}</span>
            <span className={`text-[9px] font-mono ${dbStatus.online ? 'text-emerald-600/80' : 'text-red-600/80'}`}>{dbStatus.online ? `${t('admin_panel.status.online')} (${dbStatus.latency}ms)` : t('admin_panel.status.offline')}</span>
          </div>
        </div>
        <div className={`flex items-center gap-2 p-2 rounded-xl border text-[11px] ${apiStatus.online ? 'bg-blue-500/10 border-blue-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
          <FaServer className={`text-xs ${apiStatus.online ? 'text-blue-600 dark:text-blue-400' : 'text-red-600 dark:text-red-400'}`} />
          <div className="flex flex-col">
            <span className={`font-semibold leading-none ${apiStatus.online ? 'text-blue-800 dark:text-blue-300' : 'text-red-800 dark:text-red-300'}`}>{t('admin_panel.status.api_gateway')}</span>
            <span className={`text-[9px] font-mono ${apiStatus.online ? 'text-blue-600/80' : 'text-red-600/80'}`}>{apiStatus.online ? `${t('admin_panel.status.healthy')} (${apiStatus.latency}ms)` : t('admin_panel.status.unreachable')}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/70 dark:bg-[#2b2420]/60 border border-[#e8e0d5] dark:border-[#3d332c] text-[10px] font-mono text-[#8c827a]">
        <span className="flex flex-col items-center">
          <span className="font-bold text-[#c25e26] text-sm">{stats.users}</span>
          <span className="opacity-80">{t('admin_panel.stats.users')}</span>
        </span>
        <div className="w-px h-6 bg-[#e8e0d5] dark:bg-[#3d332c]" />
        <span className="flex flex-col items-center">
          <span className="font-bold text-[#c25e26] text-sm">{stats.cities}</span>
          <span className="opacity-80">{t('admin_panel.stats.cities')}</span>
        </span>
        <div className="w-px h-6 bg-[#e8e0d5] dark:bg-[#3d332c]" />
        <span className="flex flex-col items-center">
          <span className="font-bold text-[#c25e26] text-sm">{stats.districts}</span>
          <span className="opacity-80">{t('admin_panel.stats.districts')}</span>
        </span>
      </div>
    </>
  );
}
