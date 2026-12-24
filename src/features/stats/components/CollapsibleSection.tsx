import React, { useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';
import type { CollapsibleSectionProps } from '../types';

const CollapsibleSection = React.memo(({ id, title, icon: Icon, children, isOpen, onToggle }: CollapsibleSectionProps) => {
  // A section never opened loads nothing; one that was opened stays for the closing animation.
  const [wasOpened, setWasOpened] = useState(isOpen);
  if (isOpen && !wasOpened) setWasOpened(true);

  return (
    <div className={`w-full bg-surface rounded-2xl shadow-xs border overflow-hidden transition-all duration-300 dark:bg-white/5 ${isOpen ? 'shadow-md border-accent dark:border-accent dark:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)]' : 'border-borderClient dark:border-white/10'}`}>
      <button 
        className="w-full flex items-center justify-between p-5 md:p-6 bg-surface dark:bg-transparent border-none cursor-pointer transition-colors hover:bg-hover dark:hover:bg-white/5 text-left" 
        onClick={() => onToggle(id)}
        aria-expanded={isOpen}
      >
        <div className={`flex items-center gap-3 md:gap-4 text-base md:text-[1.1rem] font-semibold font-heading uppercase tracking-wide transition-colors ${isOpen ? 'text-accent' : 'text-textMain'}`}>
          {Icon && <Icon className={`text-xl transition-transform duration-300 ${isOpen ? 'text-accent scale-110' : 'text-accent'}`} />}
          <span>{title}</span>
        </div>
        <FaChevronDown className={`text-textSecondary text-sm transition-all duration-400 ease-[cubic-bezier(0.68,-0.55,0.27,1.55)] ${isOpen ? 'rotate-180 text-accent' : ''}`} />
      </button>
      
      <div 
        className={`grid transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isOpen ? 'grid-rows-[1fr] opacity-100 visible border-t border-borderClient dark:border-white/10' : 'grid-rows-[0fr] opacity-0 invisible border-t-transparent'}`}
        aria-hidden={!isOpen}
      >
        <div className="overflow-hidden">
          <div className={`p-4 md:p-8 transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isOpen ? 'translate-y-0' : '-translate-y-2'}`}>
            {wasOpened && children}
          </div>
        </div>
      </div>
    </div>
  );
});

CollapsibleSection.displayName = 'CollapsibleSection';

export default CollapsibleSection;
