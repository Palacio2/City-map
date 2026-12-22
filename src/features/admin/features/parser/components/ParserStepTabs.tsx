import { useTranslation } from 'react-i18next';
import { FaCogs, FaGlobe, FaMapMarkedAlt, FaPlay, FaCheckCircle } from 'react-icons/fa';
import { PARSER_STEPS } from '../config/parserDefaults';

interface ParserStepTabsProps {
    activeStep: number;
    isStepDisabled: (step: number) => boolean;
    onSelect: (step: number) => void;
}

export default function ParserStepTabs({ activeStep, isStepDisabled, onSelect }: ParserStepTabsProps) {
    const { t } = useTranslation('db');

    const STEPS = [
        { id: PARSER_STEPS.location, label: t('admin_parser.tab.step1_title'), icon: <FaGlobe /> },
        { id: PARSER_STEPS.districts, label: t('admin_parser.tab.step2_title'), icon: <FaMapMarkedAlt /> },
        { id: PARSER_STEPS.parameters, label: t('admin_parser.tab.step3_title'), icon: <FaCogs /> },
        { id: PARSER_STEPS.results, label: t('admin_parser.steps.parsing_and_results'), icon: <FaPlay /> },
    ];

    return (
        <div className="flex overflow-x-auto scrollbar-hide pb-2 gap-2 border-b border-[#d6ccbf] dark:border-[#4a3f37]">
            {STEPS.map(step => {
                const disabled = isStepDisabled(step.id);
                const active = activeStep === step.id;
                const completed = step.id < activeStep && !disabled;

                return (
                    <button
                        key={step.id}
                        disabled={disabled}
                        onClick={() => onSelect(step.id)}
                        className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-sm font-semibold transition-all whitespace-nowrap relative ${
                            active
                                ? 'bg-surface text-primary border-t border-l border-r border-[#d6ccbf] dark:border-[#4a3f37] shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]'
                                : disabled
                                ? 'text-textMuted/50 cursor-not-allowed opacity-50'
                                : 'text-textMuted hover:text-textMain hover:bg-surface/50 border-t border-l border-r border-transparent'
                        }`}
                        style={{ marginBottom: active ? '-1px' : '0' }}
                    >
                        {completed && !active ? <FaCheckCircle className="text-success text-xs" /> : <span className={active ? 'text-primary' : ''}>{step.icon}</span>}
                        {step.label}
                        {active && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-surface z-10" style={{ marginBottom: '-1px' }}></div>}
                    </button>
                );
            })}
        </div>
    );
}
