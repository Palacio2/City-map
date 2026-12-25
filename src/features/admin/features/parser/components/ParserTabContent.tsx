import { FaCogs, FaGlobe, FaMapMarkedAlt, FaPlay } from 'react-icons/fa';
import { Button } from '@/features/admin/core/ui/Button';
import { PageHeader } from '@/features/admin/core/ui/PageHeader';
import { PARSER_STEPS } from '../config/parserDefaults';
import { useParserContext } from '../context/useParserContext';
import AutopilotPanel from './AutopilotPanel';
import DistrictResultsGrid from './DistrictResultsGrid';
import DistrictsManager from './DistrictsManager';
import ParserConsole from './ParserConsole';
import ParserParameters from './ParserParameters';
import ParserSettings from './ParserSettings';
import ParserStepTabs from './ParserStepTabs';

export default function ParserTabContent() {
    const { t, city, pbfFile, selectedDistricts, activeStep, setActiveStep, handleResetAll, processedParsedData } = useParserContext();

    const isStepDisabled = (step: number) => {
        if (step === PARSER_STEPS.location) return false;
        if (step === PARSER_STEPS.districts) return !city || !pbfFile;
        return selectedDistricts.length === 0;
    };

    return (
        <div className="flex flex-col gap-4 sm:gap-5 w-full animate-fadeIn">
            <PageHeader
                icon={FaCogs}
                title={t('admin_parser.tab.title')}
                subtitle={t('admin_parser.tab.subtitle')}
                actions={<Button variant="cancel" onClick={handleResetAll}>{t('admin_parser.tab.reset_all')}</Button>}
            />

            <AutopilotPanel />

            <ParserStepTabs activeStep={activeStep} isStepDisabled={isStepDisabled} onSelect={setActiveStep} />

            {/* Tab Content Area */}
            <div>
                {activeStep === PARSER_STEPS.location && (
                    <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-border shadow-xs">
                        <h3 className="m-0 text-base font-bold text-textMain mb-4 flex items-center gap-2">
                            <FaGlobe className="text-primary/70" /> {t('admin_parser.steps.location_selection')}
                        </h3>
                        <ParserSettings />
                        <div className="flex justify-end mt-6 pt-4 border-t border-border">
                            <Button variant="primary" onClick={() => setActiveStep(PARSER_STEPS.districts)} disabled={isStepDisabled(PARSER_STEPS.districts)}>
                                {t('admin_parser.tab.next_districts', 'Далі: Райони')}
                            </Button>
                        </div>
                    </div>
                )}

                {activeStep === PARSER_STEPS.districts && (
                    <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-border shadow-xs">
                        <h3 className="m-0 text-base font-bold text-textMain mb-4 flex items-center gap-2">
                            <FaMapMarkedAlt className="text-primary/70" /> {t('admin_parser.steps.districts_management')}
                        </h3>
                        <DistrictsManager />
                        <div className="flex justify-between mt-6 pt-4 border-t border-border">
                            <Button variant="cancel" onClick={() => setActiveStep(PARSER_STEPS.location)}>{t('common.back')}</Button>
                            <Button variant="primary" onClick={() => setActiveStep(PARSER_STEPS.parameters)} disabled={isStepDisabled(PARSER_STEPS.parameters)}>
                                {t('admin_parser.tab.next_parameters', 'Далі: Налаштування')}
                            </Button>
                        </div>
                    </div>
                )}

                {activeStep === PARSER_STEPS.parameters && (
                    <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-border shadow-xs">
                        <h3 className="m-0 text-base font-bold text-textMain mb-4 flex items-center gap-2">
                            <FaCogs className="text-primary/70" /> {t('admin_parser.steps.source_settings')}
                        </h3>
                        <ParserParameters />
                    </div>
                )}

                {activeStep === PARSER_STEPS.results && (
                    <div className="flex flex-col gap-6">
                        <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-border shadow-xs">
                            <h3 className="m-0 text-base font-bold text-textMain mb-4 flex items-center gap-2">
                                <FaPlay className="text-primary/70" /> {t('admin_parser.steps.execution')}
                            </h3>
                            <ParserConsole />
                        </div>

                        {processedParsedData.length > 0 && (
                            <DistrictResultsGrid />
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
