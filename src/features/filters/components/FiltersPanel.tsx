import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { FaFilter, FaChevronDown, FaSpinner, FaTrash } from 'react-icons/fa';
import { useDialog } from '@/shared/hooks/useDialog';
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

  const panelRef = useDialog<HTMLElement>(isMobileOpen, () => setIsMobileOpen(false));

  return (
    <>
      {/* Mobile Filter Toggle Button */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[1040]">
        <button
          type="button"
          aria-expanded={isMobileOpen}
          onClick={() => setIsMobileOpen(true)}
          className="ui-button-primary shadow-2xl flex items-center gap-2 !rounded-full !px-6"
        >
          <FaFilter />
          <span>{t('filter.panel.title')}</span>
          {activeCount > 0 && (
            <span className="bg-accent text-onAccent text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[1050] lg:hidden animate-fadeIn"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Main Panel */}
      <aside ref={panelRef} role={isMobileOpen ? 'dialog' : undefined} aria-modal={isMobileOpen || undefined} aria-label={t('filter.panel.title')} className={`
        ui-glass-panel flex flex-col overflow-hidden
        transition-[transform,visibility] duration-300 ease-in-out

        /* Mobile: Bottom Sheet */
        fixed bottom-0 left-0 right-0 z-[1060] rounded-t-3xl rounded-b-none border-b-0 h-[85vh]
        ${isMobileOpen ? 'translate-y-0' : 'translate-y-full invisible'}

        /* Desktop: Sticky Sidebar */
        lg:sticky lg:top-[calc(var(--header-height)+20px)] lg:w-[340px] lg:h-[calc(100vh-var(--header-height)-40px)]
        lg:translate-y-0 lg:visible lg:rounded-2xl lg:border-b
      `}>
        <div className="w-full p-5 flex justify-between items-center bg-surface border-b border-borderClient/30 shrink-0 z-10 sticky top-0 shadow-xs">
          <div className="flex items-center gap-3">
            <FaFilter className="text-accent" />
            <h2 className="m-0 text-lg uppercase tracking-widest font-bold font-heading">{t('filter.panel.title')}</h2>
          </div>
          <button
            type="button"
            className="lg:hidden bg-body rounded-full w-8 h-8 flex items-center justify-center border border-borderClient text-textSecondary"
            onClick={() => setIsMobileOpen(false)}
            aria-label={t('district.actions.close')}
          >
            <FaChevronDown />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto [scrollbar-gutter:stable] custom-scrollbar py-2 flex flex-col min-h-0 bg-body">
          {isLoading && (
            <div className="flex justify-center items-center py-10 text-accent">
              <FaSpinner className="animate-spin text-2xl" />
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

        <div className="shrink-0 p-4 border-t border-borderClient bg-surface flex gap-3 z-10 shadow-[0_-4px_15px_-5px_rgba(0,0,0,0.05)]">
          <button
            type="button"
            className="flex items-center justify-center w-full h-[52px] shrink-0 gap-2 text-onAccent bg-danger hover:brightness-110 rounded-xl transition-all shadow-md cursor-pointer"
            onClick={clearFilters}
            title={t('filter.panel.clear')}
            aria-label={t('filter.panel.clear')}
          >
            <FaTrash className="text-lg" />
            <span className="inline-block whitespace-nowrap text-[0.85rem] font-bold uppercase tracking-widest font-body">
              {t('filter.panel.clear')}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
});

FiltersPanel.displayName = 'FiltersPanel';
export default FiltersPanel;
