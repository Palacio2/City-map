import { FaUsers } from 'react-icons/fa';
import type { FeatureItem } from '../types';

interface AudienceSectionProps {
  readonly title: string;
  readonly audience: FeatureItem[];
}

export function AudienceSection({ title, audience }: AudienceSectionProps) {
  return (
    <section>
      <div className="flex flex-col items-center gap-3 mb-8 sm:mb-10 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 text-accent mb-2">
           <FaUsers className="text-xl" />
        </div>
        <h2 className="ui-heading-2 !mb-0">{title}</h2>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        {audience.map((group, i) => {
          const Icon = group.icon;
          return (
            <div key={i} className="flex flex-col sm:flex-row gap-5 sm:gap-6 ui-glass-panel p-6 sm:p-8 hover:border-accent/40 transition-colors">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-surface border border-borderClient flex items-center justify-center text-accent shrink-0 shadow-xs">
                <Icon className="text-2xl sm:text-3xl" />
              </div>
              <div>
                <h3 className="ui-heading-2 !text-xl !mb-2">{group.title}</h3>
                <p className="ui-text-body !mb-0">{group.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
