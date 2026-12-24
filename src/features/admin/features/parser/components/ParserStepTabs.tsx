import { useTranslation } from 'react-i18next';
import { FaCheck } from 'react-icons/fa';
import { PARSER_STEPS } from '../config/parserDefaults';

interface ParserStepTabsProps {
    activeStep: number;
    isStepDisabled: (step: number) => boolean;
    onSelect: (step: number) => void;
}

export default function ParserStepTabs({ activeStep, isStepDisabled, onSelect }: ParserStepTabsProps) {
    const { t } = useTranslation('db');

    const STEPS = [
        { id: PARSER_STEPS.location, label: t('admin_parser.tab.step1_title') },
        { id: PARSER_STEPS.districts, label: t('admin_parser.tab.step2_title') },
        { id: PARSER_STEPS.parameters, label: t('admin_parser.tab.step3_title') },
        { id: PARSER_STEPS.results, label: t('admin_parser.steps.parsing_and_results') },
    ];

    return (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
            {STEPS.map((step, index) => {
                const disabled = isStepDisabled(step.id);
                const active = activeStep === step.id;
                const completed = step.id < activeStep && !disabled;

                return (
                    <button
                        key={step.id}
                        type="button"
                        aria-current={active ? 'step' : undefined}
                        disabled={disabled}
                        onClick={() => onSelect(step.id)}
                        className={`flex items-center gap-2.5 p-2.5 sm:px-3.5 rounded-xl border text-left text-sm font-semibold leading-tight transition-colors ${
                            active
                                ? 'bg-surface border-primary text-primary'
                                : disabled
                                ? 'border-border text-textMuted opacity-50 cursor-not-allowed'
                                : 'bg-surface border-border text-textMuted hover:text-textMain hover:bg-hover'
                        }`}
                    >
                        <span aria-hidden="true" className={`w-7 h-7 rounded-full inline-flex items-center justify-center shrink-0 text-xs ${active ? 'bg-primary text-onAccent' : completed ? 'bg-primary/10 text-primary' : 'bg-main'}`}>
                            {completed ? <FaCheck /> : index + 1}
                        </span>
                        {step.label}
                    </button>
                );
            })}
        </div>
    );
}
