import { useTranslation } from 'react-i18next';
import type { FAQ_CATEGORIES } from '../config/categories';

interface FaqCategoryNavProps {
  readonly categories: typeof FAQ_CATEGORIES;
  readonly activeCategory: string;
  readonly onSelect: (id: string) => void;
}

export function FaqCategoryNav({ categories, activeCategory, onSelect }: FaqCategoryNavProps) {
  const { t } = useTranslation('db');

  return (
    <div className="sticky top-20 sm:top-32 flex lg:flex-col gap-2 sm:gap-3 overflow-x-auto pb-2 lg:pb-0 scrollbar-none [&::-webkit-scrollbar]:hidden snap-x -mx-4 px-4 sm:mx-0 sm:px-0">
      {categories.map((cat) => {
        const Icon = cat.icon;
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`flex items-center gap-2 sm:gap-4 px-4 sm:px-6 py-2.5 sm:py-5 rounded-full lg:rounded-[24px] font-bold text-[13px] sm:text-base transition-all duration-300 whitespace-nowrap lg:whitespace-normal snap-start shrink-0
              ${isActive
                ? 'bg-textMain text-surface shadow-md lg:shadow-[0_10px_30px_rgba(0,0,0,0.1)] scale-100'
                : 'bg-surface text-textSecondary border border-borderClient hover:border-accent hover:text-textMain hover:scale-[1.02]'
              }`}
          >
            <span className={`text-[15px] sm:text-xl ${isActive ? 'text-surface' : 'text-accent'}`}>
              <Icon />
            </span>
            {t(`faq.categories.${cat.id}`)}
          </button>
        );
      })}
    </div>
  );
}
