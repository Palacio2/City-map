import { FaCheckCircle, FaDatabase } from 'react-icons/fa';
import type { DataSource } from '../types';

interface DataSourcesSectionProps {
  readonly title: string;
  readonly sources: DataSource[];
}

export function DataSourcesSection({ title, sources }: DataSourcesSectionProps) {
  return (
    <section>
      <div className="flex flex-col items-center gap-3 mb-8 sm:mb-10 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-accent/10 text-accent mb-2">
           <FaDatabase className="text-xl" />
        </div>
        <h2 className="ui-heading-2 !mb-0">{title}</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {sources.map((source, i) => (
          <div key={i} className="ui-glass-panel p-6 sm:p-8 flex flex-col h-full">
            <h3 className="ui-heading-2 !text-xl !mb-5 pb-4 border-b border-borderClient">
              {source.title}
            </h3>
            <ul className="space-y-3 sm:space-y-4 grow">
              {source.items.map((item, j) => (
                <li key={j} className="flex items-start gap-3">
                  <FaCheckCircle className="text-accent mt-1 shrink-0 text-lg" />
                  <span className="ui-text-body !mb-0">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
