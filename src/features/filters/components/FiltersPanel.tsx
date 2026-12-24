import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { FaFilter, FaChevronDown, FaTrash } from 'react-icons/fa';
import { useDialog } from '@/shared/hooks/useDialog';
import { useScrollingDown } from '@/shared/hooks/useScrollingDown';
import { FREE_LIMITS } from '@shared/planRules';
import { useFiltersPanel } from '../hooks/useFiltersPanel';
import type { FiltersPanelProps } from '../types';
import FiltersUpgradeBanner from './FiltersUpgradeBanner';
import GenericCategoryFilter from './GenericCategoryFilter';

const FiltersPanel = memo((props: FiltersPanelProps) => {
  const { t } = useTranslation('db');
  const {
    isFree,
    isRealtor,
    isLoading,
    activeCount,
    isLimitReached,
    visibleCategories,
    isMobileOpen,
    setIsMobileOpen,
    updateFilters,
    clearFilters,
  } = useFiltersPanel(props);

  const isScrollingDown = useScrollingDown();
  const panelRef = useDialog<HTMLElement>(isMobileOpen, () => setIsMobileOpen(false));

  return (
    <>
      {/* Mobile Filter Toggle Button */}
      <div className={`lg:hidden fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-[1040] transition-transform duration-300 focus-within:translate-y-0 ${isScrollingDown ? 'translate-y-24' : ''}`}>
        <button
          type="button"
          aria-expanded={isMobileOpen}
          onClick={() => setIsMobileOpen(true)}
          className="ui-button-primary shadow-2xl flex items-center gap-2 !rounded-full !px-6 !py-3"
        >
          <FaFilter />
          <span>{t('filter.panel.title')}</span>
          {activeCount > 0 && (
            <span className="bg-onAccent text-accent text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-xs z-[1050] lg:hidden transition-[opacity,visibility] duration-300 ${isMobileOpen ? 'opacity-100' : 'opacity-0 invisible'}`}
        onClick={() => setIsMobileOpen(false)}
      />

      {/* Main Panel */}
      <aside ref={panelRef} role={isMobileOpen ? 'dialog' : undefined} aria-modal={isMobileOpen || undefined} aria-label={t('filter.panel.title')} className={`
        ui-glass-panel flex flex-col overflow-hidden
        transition-[transform,visibility] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]

        /* Mobile: Bottom Sheet */
        fixed bottom-0 left-0 right-0 z-[1060] rounded-t-3xl rounded-b-none border-b-0 h-[85dvh]
        ${isMobileOpen ? 'translate-y-0' : 'translate-y-full invisible'}

        /* Desktop: Sticky Sidebar */
        lg:sticky lg:top-[calc(var(--header-height)+20px)] lg:w-[340px] lg:h-[calc(100vh-var(--header-height)-40px)]
        lg:translate-y-0 lg:visible lg:rounded-2xl lg:border-b
      `}>
        <div className="w-full px-5 py-3.5 lg:p-5 flex justify-between items-center bg-surface border-b border-borderClient/30 shrink-0 z-10 sticky top-0 shadow-xs">
          <div className="flex items-center gap-3">
            <FaFilter className="text-accent" />
            <h2 className="m-0 text-lg font-bold font-heading">{t('filter.panel.title')}</h2>
          </div>
          <button
            type="button"
            className="lg:hidden bg-body rounded-full w-10 h-10 flex items-center justify-center border border-borderClient text-textSecondary"
            onClick={() => setIsMobileOpen(false)}
            aria-label={t('district.actions.close')}
          >
            <FaChevronDown />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto [scrollbar-gutter:stable] custom-scrollbar py-2 flex flex-col min-h-0 bg-body">
          {isLoading && (
            <div role="status" className="animate-pulse">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="flex items-center gap-3 h-[57px] px-4 border-b border-borderClient/50">
                  <div className="w-8 h-8 rounded-lg bg-hover" />
                  <div className="h-4 w-1/2 rounded bg-hover" />
                </div>
              ))}
            </div>
          )}

          {visibleCategories.map(category => (
            <GenericCategoryFilter
              key={category.key}
              categoryConfig={category}
              values={props.selectedFilters[category.key] || {}}
              onChange={updateFilters}
              isFree={isFree}
              isRealtor={isRealtor}
            />
          ))}

          {isFree && <FiltersUpgradeBanner />}
        </div>

        <div role="status" className={isLimitReached ? 'shrink-0 px-4 py-3 bg-warning/10 text-warning text-sm font-medium' : undefined}>
          {isLimitReached && t('filter.panel.limit_reached', { count: FREE_LIMITS.filters })}
        </div>

        <div className="shrink-0 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-borderClient bg-surface flex gap-3 z-10 shadow-[0_-4px_15px_-5px_rgba(0,0,0,0.05)]">
          <button
            type="button"
            className="flex-1 flex items-center justify-center h-12 gap-2 bg-transparent border border-borderClient text-textSecondary hover:not-disabled:border-danger hover:not-disabled:text-danger rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-default"
            onClick={clearFilters}
            disabled={activeCount === 0}
            title={t('filter.panel.clear')}
            aria-label={t('filter.panel.clear')}
          >
            <FaTrash className="text-sm" />
            <span className="inline-block whitespace-nowrap text-sm font-semibold">
              {t('filter.panel.clear')}
            </span>
          </button>
          {props.resultCount !== undefined && (
            <button type="button" className="ui-button-primary lg:hidden flex-1 h-12 !px-4 !py-0 text-sm" onClick={() => setIsMobileOpen(false)}>
              {t('filter.panel.show_results', { count: props.resultCount })}
            </button>
          )}
        </div>
      </aside>
    </>
  );
});

FiltersPanel.displayName = 'FiltersPanel';
export default FiltersPanel;
