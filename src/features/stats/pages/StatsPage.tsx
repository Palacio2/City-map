import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaArrowLeft } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import Loader from '@/shared/ui/Loader';
import StatsOverview from '../components/StatsOverview';
import { useStatsData } from '../hooks/useStatsData';

export default function StatsPage() {
  const { t } = useTranslation('db');
  const { isPremium, isRealtor } = useSubscription();
  
  const { 
    stats, 
    weeklyActivity, 
    trackedDistricts, 
    loading, 
    error, 
    reload 
  } = useStatsData(isPremium, isRealtor);

  if (!isPremium) {
    return <Navigate to={ROUTES.subscription} replace />;
  }

  if (error) {
    return (
      <div className="min-h-[100dvh] bg-body text-textMain py-8 px-4 md:px-8 font-body">
        <div className="max-w-[1200px] mx-auto mb-12 flex flex-col gap-4 animate-fadeIn">
          <Link to={ROUTES.profile} className="inline-flex items-center gap-2 text-textSecondary font-heading font-semibold text-[0.85rem] tracking-widest uppercase transition-all w-fit hover:text-accent hover:-translate-x-1 decoration-none">
            <FaArrowLeft /> {t('stats.actions.back_to_profile')}
          </Link>
          <div className="bg-danger/5 border border-danger p-8 rounded-xl text-center max-w-[500px] mx-auto text-textMain animate-fadeIn mt-8">
            <h3 className="text-xl font-bold mb-2">{t('stats.status.error_load')}</h3>
            <p className="text-textSecondary mb-6">{error}</p>
            <button onClick={() => reload()} className="px-6 py-3 bg-accent text-onAccent border-none rounded-lg cursor-pointer font-semibold font-heading uppercase tracking-widest transition-all hover:bg-accent-hover hover:-translate-y-0.5 hover:shadow-md">
              {t('stats.actions.retry')} 
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] py-10 px-4 sm:px-8 max-w-[1440px] mx-auto w-full animate-fadeIn">
      <header className="mb-10 flex flex-col gap-6">
        <Link to={ROUTES.profile} className="inline-flex items-center gap-2 text-textSecondary font-heading font-semibold text-[0.85rem] tracking-widest uppercase transition-all w-fit hover:text-accent hover:-translate-x-1 decoration-none">
          <FaArrowLeft /> {t('stats.actions.back_to_profile')}
        </Link>
        <div className="text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-textMain m-0 tracking-tight">
              {t('stats.page_title')}
            </h1>
            <p className="text-textSecondary mt-2 m-0 text-base max-w-[600px]">
              {t('stats.page_subtitle')}
            </p>
          </div>
        </div>
      </header>

      {loading ? (
        <Loader fullScreen text={t('stats.status.loading')} />
      ) : (
        <StatsOverview 
          stats={stats} 
          weeklyActivity={weeklyActivity} 
          trackedDistricts={trackedDistricts || []} 
        />
      )}
    </div>
  );
}
