import SeoMeta from '@/shared/seo/SeoMeta';
import { AudienceSection } from './components/AudienceSection';
import { CtaSection } from './components/CtaSection';
import { DataSourcesSection } from './components/DataSourcesSection';
import { FeaturesSection } from './components/FeaturesSection';
import { MissionSection } from './components/MissionSection';
import { ProcessSection } from './components/ProcessSection';
import { useAboutContent } from './hooks/useAboutContent';

export default function About() {
  const { seo, hero, sections, mission, cta, features, processSteps, dataSources, audience } = useAboutContent();

  return (
    <div className="pb-8 sm:pb-16 relative overflow-hidden flex flex-col items-center">
      <SeoMeta title={seo.title || ''} description={seo.desc || ''} />
      
      {/* Decorative blurred backgrounds */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] sm:w-[800px] sm:h-[500px] bg-accent/10 blur-[120px] sm:blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-[40%] right-[-10%] w-[400px] h-[400px] sm:w-[500px] sm:h-[500px] bg-accent/5 blur-[120px] sm:blur-[150px] rounded-full pointer-events-none -z-10" />

      {/* Hero Section */}
      <section className="w-full pt-6 sm:pt-16 pb-10 sm:pb-16 px-1 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto animate-slideUp">
        <h1 className="ui-heading-1 !text-[clamp(1.75rem,8.5vw,2.5rem)] sm:!text-5xl lg:!text-6xl !mb-5">
          {hero.title}
        </h1>
        <p className="ui-text-muted !text-lg sm:!text-xl max-w-2xl mx-auto">
          {hero.subtitle}
        </p>
      </section>

      <div className="w-full max-w-7xl sm:px-6 lg:px-8 space-y-14 sm:space-y-20 relative z-10">
        <MissionSection title={sections.mission} mission={mission} />
        <FeaturesSection title={sections.features} features={features} />
        <ProcessSection title={sections.process} steps={processSteps} />
        <DataSourcesSection title={sections.data} sources={dataSources} />
        <AudienceSection title={sections.audience} audience={audience} />
        <CtaSection cta={cta} />
      </div>
    </div>
  );
}
