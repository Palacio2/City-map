import { FaLightbulb } from 'react-icons/fa';
import type { FeatureItem } from '../types';

interface FeaturesSectionProps {
  readonly title: string;
  readonly features: FeatureItem[];
}

export function FeaturesSection({ title, features }: FeaturesSectionProps) {
  return (
    <section>
      <div className="flex flex-col items-center gap-3 mb-8 sm:mb-10 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 text-accent mb-2">
           <FaLightbulb className="text-xl" />
        </div>
        <h2 className="ui-heading-2 !mb-0">{title}</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
        {features.map((feature, i) => {
          const Icon = feature.icon;
          return (
            <div key={i} className="ui-glass-panel p-6 sm:p-8 hover:-translate-y-2 transition-all duration-300 group flex flex-col h-full">
              <div className="w-14 h-14 rounded-2xl bg-surface border border-borderClient flex items-center justify-center text-accent mb-5 sm:mb-6 shadow-xs group-hover:border-accent group-hover:bg-accent/5 transition-colors shrink-0">
                <Icon className="text-2xl" />
              </div>
              <h3 className="ui-heading-2 !text-xl !mb-3">{feature.title}</h3>
              <p className="ui-text-body grow !mb-0">{feature.text}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
