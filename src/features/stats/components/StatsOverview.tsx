import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaChartBar, FaMapMarkerAlt, FaHistory, FaBookmark, FaCalculator } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { FEATURES_CONFIG } from '@/shared/config/features';
import StatsCards from './StatsCards/StatsCards';
import { RequireSubscription } from '@/features/subscription/components/RequireSubscription';
import WeeklyChart from './WeeklyChart/WeeklyChart';
import PopularDistricts from './PopularDistricts/PopularDistricts';
import TrackedDistricts from './TrackedDistricts/TrackedDistricts';
import LastActivity from './LastActivity/LastActivity';
import InvestmentCalculator from './InvestmentCalculator/InvestmentCalculator';
import CollapsibleSection from './CollapsibleSection';
import type { StatsOverviewProps } from '../types';
import { useCollapsibleSections } from '@/shared/hooks/useCollapsibleSections';
import { STORAGE_KEYS } from '@/shared/config/constants';


export default function StatsOverview({ stats, weeklyActivity, trackedDistricts }: StatsOverviewProps) {
  const { t } = useTranslation('db');
  const navigate = useNavigate();
  const { isRealtor } = useSubscription();

  const { isOpen, toggle: toggleSection } = useCollapsibleSections(STORAGE_KEYS.STATS_SECTIONS, ['weekly_activity']);

  const handleNavigateToSearches = useCallback(() => navigate(ROUTES.home), [navigate]);
  const handleNavigateToSaved = useCallback(() => navigate(ROUTES.favorites), [navigate]);
  
  const handleNavigateToCompare = useCallback(() => {
    if (isRealtor) {
      navigate(ROUTES.comparison);
    } else if (FEATURES_CONFIG.ENABLE_SUBSCRIPTIONS_PAGE) {
      navigate(ROUTES.subscription);
    }
  }, [isRealtor, navigate]);

  return (
    <div className="max-w-[1200px] mx-auto w-full flex flex-col gap-6 md:gap-8 animate-fadeIn">
      <div className="w-full">
        <StatsCards 
          stats={stats} 
          onSearchesClick={handleNavigateToSearches}
          onSavedClick={handleNavigateToSaved}
          onCompareClick={handleNavigateToCompare}
          showCompare={isRealtor}
        />
      </div>

      <RequireSubscription allowedPlans={['realtor']} showLockFallback={true}>
        <CollapsibleSection 
          id="investment_calculator"
          title={t('stats.sections.investment_calculator')}
          icon={FaCalculator}
          isOpen={isOpen('investment_calculator')}
          onToggle={toggleSection}
        >
          <InvestmentCalculator />
        </CollapsibleSection>
      </RequireSubscription>

      <RequireSubscription allowedPlans={['realtor']} showLockFallback={true}>
        <CollapsibleSection 
          id="saved_districts"
          title={t('stats.sections.saved_districts')} 
          icon={FaBookmark}
          isOpen={isOpen('saved_districts')}
          onToggle={toggleSection}
        >
          <TrackedDistricts districts={trackedDistricts || []} />
        </CollapsibleSection>
      </RequireSubscription>

      <CollapsibleSection 
        id="weekly_activity"
        title={t('stats.sections.weekly_activity')} 
        icon={FaChartBar}
        isOpen={isOpen('weekly_activity')}
        onToggle={toggleSection}
      >
        <WeeklyChart data={weeklyActivity || []} />
      </CollapsibleSection>

      <RequireSubscription allowedPlans={['realtor']} showLockFallback={true}>
        <CollapsibleSection 
          id="popular_districts"
          title={t('stats.sections.popular_districts')} 
          icon={FaMapMarkerAlt}
          isOpen={isOpen('popular_districts')}
          onToggle={toggleSection}
        >
          <PopularDistricts /> 
        </CollapsibleSection>
      </RequireSubscription>

      <CollapsibleSection 
        id="last_activity"
        title={t('stats.sections.last_activity')} 
        icon={FaHistory}
        isOpen={isOpen('last_activity')}
        onToggle={toggleSection}
      >
        <LastActivity 
          lastActive={stats?.lastActive} 
          favoriteDistrict={stats?.favoriteDistrict} 
        />
      </CollapsibleSection>
    </div>
  );
}
