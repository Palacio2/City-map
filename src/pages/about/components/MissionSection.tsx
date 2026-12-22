import { FaRocket } from 'react-icons/fa';

interface MissionSectionProps {
  readonly title: string;
  readonly mission: Record<string, string>;
}

export function MissionSection({ title, mission }: MissionSectionProps) {
  return (
    <section className="ui-glass-panel p-6 sm:p-10 md:p-14 animate-slideUp" style={{ animationDelay: '0.1s' }}>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6 sm:mb-8">
        <div className="w-12 h-12 rounded-2xl bg-surface border border-borderClient flex items-center justify-center text-accent shadow-xs shrink-0">
          <FaRocket className="text-xl" />
        </div>
        <h2 className="ui-heading-2 !mb-0">{title}</h2>
      </div>
      <div className="grid md:grid-cols-2 gap-6 sm:gap-8 lg:gap-16">
        <p className="ui-text-muted font-medium text-textMain"><strong className="text-accent text-xl mr-1">Kvartal</strong> — {mission.text_1}</p>
        <p className="ui-text-body">{mission.text_2}</p>
      </div>
    </section>
  );
}
