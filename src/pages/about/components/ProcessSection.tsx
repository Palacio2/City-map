import { FaMapMarkedAlt } from 'react-icons/fa';
import type { TextSection } from '../types';

interface ProcessSectionProps {
  readonly title: string;
  readonly steps: TextSection[];
}

export function ProcessSection({ title, steps }: ProcessSectionProps) {
  return (
    <section className="ui-glass-panel p-6 sm:p-10 md:p-14">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-10 sm:mb-12">
        <div className="w-12 h-12 rounded-2xl bg-surface border border-borderClient flex items-center justify-center text-accent shadow-xs shrink-0">
          <FaMapMarkedAlt className="text-xl" />
        </div>
        <h2 className="ui-heading-2 !mb-0">{title}</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 relative">
        <div className="hidden lg:block absolute top-6 left-[10%] right-[10%] h-0.5 bg-borderClient" />
        {steps.map((step, i) => (
          <div key={i} className="reveal relative z-10 flex flex-col items-center text-center group">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-main border-4 border-surface shadow-md flex items-center justify-center font-heading font-black text-lg sm:text-xl text-accent mb-4 sm:mb-6 group-hover:scale-110 group-hover:border-accent/30 transition-all shrink-0">
              {i + 1}
            </div>
            <h3 className="ui-heading-2 !text-lg sm:!text-xl !mb-2 sm:!mb-3">{step.title}</h3>
            <p className="ui-text-body text-sm sm:text-base !mb-0">{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
