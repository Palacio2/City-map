import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FaArrowLeft } from 'react-icons/fa';
import { useDialog } from '@/shared/hooks/useDialog';

interface SheetModalProps {
  readonly isClosing: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly heading: string;
  readonly description: string;
  readonly children: ReactNode;
}

export const SheetModal = ({ isClosing, onClose, title, heading, description, children }: SheetModalProps) => {
  const { t } = useTranslation('db');
  const titleId = useId();
  const dialogRef = useDialog<HTMLDivElement>(!isClosing, onClose);

  return (
    <div className={`fixed inset-0 z-[1100] w-full flex flex-col sm:justify-center items-center ${isClosing ? 'animate-fade-out-custom' : 'animate-fadeIn'}`}>
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs z-0 cursor-pointer"
        aria-hidden="true"
        onClick={onClose}
      />

      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className={`w-full sm:max-w-[700px] mt-auto sm:mt-0 bg-surface rounded-t-3xl sm:rounded-[2rem] px-5 py-6 sm:p-10 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.3)] sm:shadow-card border-t sm:border border-border relative flex flex-col max-h-[95dvh] sm:max-h-[90dvh] overflow-y-auto custom-scrollbar z-10 ${isClosing ? 'animate-slide-down-sheet' : 'animate-slide-up-sheet'}`}>
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

        <div className="flex items-center gap-4 mb-8 relative z-10 px-2 sm:px-0">
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.back')}
            className="flex items-center justify-center w-11 h-11 shrink-0 rounded-full bg-surface shadow-xs border border-border text-textSecondary hover:text-textMain hover:bg-hover transition-all cursor-pointer"
          >
            <FaArrowLeft />
          </button>
          <div id={titleId} className="text-2xl sm:text-3xl font-bold font-sans text-textMain m-0 tracking-tight truncate">
            {title}
          </div>
        </div>

        <div className="relative z-10 mb-6 text-left px-2 sm:px-0">
          <h2 className="text-lg font-bold font-sans text-textMain mb-1">
            {heading}
          </h2>
          <p className="text-textSecondary text-[0.9rem]">
            {description}
          </p>
        </div>

        {children}
      </div>
    </div>
  );
};
