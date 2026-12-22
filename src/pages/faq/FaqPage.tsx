import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaQuestionCircle } from 'react-icons/fa';
import SeoMeta from '@/shared/seo/SeoMeta';
import { FaqCategoryNav } from './components/FaqCategoryNav';
import { FaqContactCta } from './components/FaqContactCta';
import { FaqQuestion } from './components/FaqQuestion';
import { useFaq } from './hooks/useFaq';

export default function FaqPage() {
  const { t } = useTranslation('db');
  const { categories, activeCategory, openIndex, questions, selectCategory, toggleQuestion } = useFaq();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen pt-20 sm:pt-32 pb-12 sm:pb-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-body">
      <SeoMeta
        title={t('faq.seo.title')}
        description={t('faq.seo.desc')}
      />

      <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] bg-accent/10 blur-[150px] rounded-full pointer-events-none -z-10 hidden sm:block" />
      <div className="absolute bottom-[10%] right-[-5%] w-[600px] h-[600px] bg-textMain/5 blur-[150px] rounded-full pointer-events-none -z-10 hidden sm:block" />

      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-16 animate-slide-up-fade">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-20 sm:h-20 rounded-full bg-surface border border-borderClient shadow-xs text-accent mb-4 sm:mb-8 relative group">
            <div className="absolute inset-0 bg-accent rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500 hidden sm:block" />
            <FaQuestionCircle className="text-xl sm:text-4xl relative z-10" />
          </div>
          <h1 className="font-heading font-bold text-[1.5rem] sm:text-[2.5rem] leading-tight mb-2 sm:mb-6 text-transparent bg-clip-text bg-gradient-to-br from-textMain to-textSecondary">
            {t('faq.title')}
          </h1>
          <p className="text-textSecondary text-[0.9rem] sm:text-xl leading-relaxed px-4">
            {t('faq.subtitle')}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-5 sm:gap-8 lg:gap-16">
          <aside className="lg:w-1/4 shrink-0 animate-slide-up-fade" style={{ animationDelay: '0.1s' }}>
            <FaqCategoryNav categories={categories} activeCategory={activeCategory} onSelect={selectCategory} />
          </aside>

          <div className="lg:w-3/4 flex flex-col gap-3 sm:gap-5 animate-slide-up-fade" style={{ animationDelay: '0.2s' }}>
            {questions.length > 0 ? (
              questions.map((item, index) => (
                <FaqQuestion key={index} item={item} isOpen={openIndex === index} onToggle={() => toggleQuestion(index)} />
              ))
            ) : (
              <div className="ui-glass-panel p-6 sm:p-12 text-center text-textSecondary font-medium text-[0.9rem] sm:text-lg border-dashed rounded-2xl sm:rounded-3xl">
                {t('faq.no_questions_found')}
              </div>
            )}

            <FaqContactCta />
          </div>
        </div>
      </div>
    </div>
  );
}
