import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaChevronDown, FaShieldAlt } from 'react-icons/fa';

export const SecurityTips = ({ tips }: { readonly tips: readonly string[] }) => {
  const { t } = useTranslation('db');
  const [isTipsOpen, setIsTipsOpen] = useState(false);

  return (
    <div className="mt-4 bg-black/5 dark:bg-black/20 rounded-xl border border-transparent overflow-hidden transition-colors hover:border-primary/20">
      <button 
        type="button" 
        className={`flex items-center justify-between p-5 cursor-pointer w-full bg-transparent border-b border-transparent text-textMain transition-all hover:bg-black/5 ${isTipsOpen ? 'border-border' : ''}`} 
        aria-expanded={isTipsOpen}
        onClick={() => setIsTipsOpen(!isTipsOpen)}
      >
        <span className="flex items-center gap-2.5 font-semibold font-sans text-[0.9rem]">
          <FaShieldAlt className="text-success text-lg"/>
          {t('profile.password_page.tips_title')}
        </span>
        <FaChevronDown className={`text-textSecondary transition-transform duration-[400ms] ${isTipsOpen ? 'rotate-180 text-primary' : ''}`} />
      </button>
      
      <div className={`grid transition-all duration-[400ms] ${isTipsOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
          <div className={`p-5 pt-2 transition-all duration-300 delay-100 ${isTipsOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}>
            <ul className="m-0 pl-0 list-none flex flex-col gap-3">
              {tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2.5 text-[0.9rem] text-textSecondary leading-relaxed">
                  <span className="text-primary font-bold mt-0.5">•</span>{tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
