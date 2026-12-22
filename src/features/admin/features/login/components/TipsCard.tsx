import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaMapMarkerAlt, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { ADMIN_TIPS } from '../config/loginConfig';

export default function TipsCard() {
  const { t } = useTranslation('db');
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  const handleNextTip = () => setCurrentTipIndex((prev) => (prev + 1) % ADMIN_TIPS.length);
  const handlePrevTip = () => setCurrentTipIndex((prev) => (prev - 1 + ADMIN_TIPS.length) % ADMIN_TIPS.length);

  return (
    <div className="bg-white/90 dark:bg-[#2b2420]/80 backdrop-blur-xs border border-[#e8e0d5] dark:border-[#3d332c] rounded-2xl p-3.5 sm:p-4 shadow-xs">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#8a7f76]">
          {t('admin_panel.tips.header')} ({currentTipIndex + 1}/{ADMIN_TIPS.length})
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevTip}
            className="w-6 h-6 rounded-lg bg-[#faf7f2] dark:bg-[#1f1a17] hover:bg-[#ebdcd0] dark:hover:bg-[#38312c] border border-[#e2d9cd] dark:border-[#423932] text-[#61574f] dark:text-[#b8ada2] flex items-center justify-center text-[10px] transition-colors cursor-pointer"
          >
            <FaChevronLeft />
          </button>
          <button
            type="button"
            onClick={handleNextTip}
            className="w-6 h-6 rounded-lg bg-[#faf7f2] dark:bg-[#1f1a17] hover:bg-[#ebdcd0] dark:hover:bg-[#38312c] border border-[#e2d9cd] dark:border-[#423932] text-[#61574f] dark:text-[#b8ada2] flex items-center justify-center text-[10px] transition-colors cursor-pointer"
          >
            <FaChevronRight />
          </button>
        </div>
      </div>

      <div className="min-h-[54px]">
        <p className="text-xs font-bold text-[#2a2421] dark:text-[#faf7f2] mb-1">
          {t(ADMIN_TIPS[currentTipIndex].title)}
        </p>
        <ul className="space-y-1 text-xs text-[#524942] dark:text-[#b8ada2] font-medium">
          {ADMIN_TIPS[currentTipIndex].items.map((tip, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <FaMapMarkerAlt className="text-[#c25e26] text-[10px] mt-0.5 shrink-0" />
              <span className="leading-tight">{t(tip)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
