import { Link } from 'react-router-dom';
import { FaChevronRight } from 'react-icons/fa';
import type { QuickActionProps } from '../types';

const CARD_CLASS = "flex items-center w-full justify-between p-4 bg-surface rounded-2xl shadow-xs transition-all duration-200 ease-in-out hover:bg-hover hover:scale-[1.01] active:scale-[0.98] group cursor-pointer border border-borderClient text-left";

export const QuickAction = ({ icon: Icon, label, ...target }: QuickActionProps) => {
  const content = (
    <>
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-accent/10 text-accent">
          <Icon className="text-[1.1rem]" />
        </div>
        <div className="font-bold font-sans text-textMain text-[1rem]">
          {label}
        </div>
      </div>
      <FaChevronRight className="text-textSecondary/40 text-[0.85rem]" />
    </>
  );

  return 'to' in target
    ? <Link to={target.to} className={CARD_CLASS}>{content}</Link>
    : <button type="button" onClick={target.onClick} className={CARD_CLASS}>{content}</button>;
};
