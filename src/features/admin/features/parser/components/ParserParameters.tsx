import { useTranslation } from 'react-i18next';
import { FaPlay } from 'react-icons/fa';
import { Button } from '@/features/admin/core/ui/Button';
import { useParserContext } from '../context/useParserContext';
import { useParserParameters } from '../hooks/useParserParameters';
import { CustomCheckbox } from './CustomCheckbox';
import PropertyUrlList from './PropertyUrlList';

export default function ParserParameters() {
    const { selectedDistricts, handleStartParser, isStartDisabled } = useParserContext();
    const { t } = useTranslation('db');
    const {
        visibleSources, scrapers, toggleScraper, allMetrics, showMetrics, selectedMetrics, toggleMetric,
        showPropertyUrls, propertyUrls, setPropertyUrl, getConfig
    } = useParserParameters();

    const sourceLabels: Record<string, string> = {
        osm: t('admin_parser.sources.osm'),
        waqi: t('admin_parser.sources.waqi'),
        api: t('admin_parser.sources.api'),
        gus: t('admin_parser.sources.gus'),
        otodom: "Otodom.pl",
        scraper: t('admin_parser.sources.scraper'),
        olx: "OLX / DOM.RIA",
        derzhstat: t('admin_parser.sources.derzhstat')
    };

    return (
        <div className="flex flex-col gap-4 p-4 bg-surface rounded-b-2xl">
            <div className="flex flex-col gap-2">
                <h4 className="m-0 text-xs font-bold text-textMain uppercase tracking-wider">
                    {t('admin_parser.metrics_modal.sources_title')}
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {visibleSources.map(source => (
                        <CustomCheckbox
                            key={source}
                            checked={!!scrapers[source]}
                            onChange={() => toggleScraper(source)}
                            label={sourceLabels[source] || source.toUpperCase()}
                        />
                    ))}
                </div>
            </div>

            {showMetrics && (
                <div className="flex flex-col gap-2">
                    <h4 className="m-0 text-xs font-bold text-textMain uppercase tracking-wider">
                        {t('admin_parser.metrics_modal.metrics_title')}
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-40 overflow-y-auto pr-1 scrollbar-thin">
                        {allMetrics.map(m => (
                            <CustomCheckbox
                                key={m.key}
                                checked={selectedMetrics.includes(m.key)}
                                onChange={() => toggleMetric(m.key)}
                                label={m.label}
                            />
                        ))}
                    </div>
                </div>
            )}

            {showPropertyUrls && <PropertyUrlList districts={selectedDistricts} urls={propertyUrls} onChange={setPropertyUrl} />}

            <div className="flex justify-end gap-2 pt-3 border-t border-[#d6ccbf] dark:border-[#4a3f37] mt-1">
                <Button variant="success" size="sm" onClick={() => handleStartParser(getConfig())} disabled={isStartDisabled}>
                    <FaPlay className="text-xs" /> {t('admin_parser.metrics_modal.start')}
                </Button>
            </div>
        </div>
    );
}
