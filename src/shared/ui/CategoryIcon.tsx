import {
  FaShieldAlt,
  FaGraduationCap,
  FaPlusSquare,
  FaShoppingCart,
  FaBus,
  FaChild,
  FaLeaf,
  FaCoins,
  FaCity,
  FaFutbol,
  FaTheaterMasks,
  FaVolumeMute
} from 'react-icons/fa';
import type { IconType } from 'react-icons';

// The first matching entry wins: 'econ' has to come before 'eco'.
const ICON_RULES: ReadonlyArray<readonly [Icon: IconType, keywords: readonly string[]]> = [
  [FaShieldAlt, ['safe', 'secur', 'crime', 'безпек']],
  [FaGraduationCap, ['edu', 'school', 'освіт']],
  [FaPlusSquare, ['health', 'med', 'медиц']],
  [FaShoppingCart, ['shop', 'market', 'com', 'магаз', 'торг']],
  [FaChild, ['kids']],
  [FaVolumeMute, ['quiet']],
  [FaBus, ['trans', 'bus', 'транспорт']],
  [FaCoins, ['econ', 'price', 'цін', 'економ']],
  [FaLeaf, ['eco', 'nature', 'green', 'екол']],
  [FaTheaterMasks, ['cult', 'leisure']],
  [FaFutbol, ['sport']],
  [FaCity, ['life', 'general']],
];

interface CategoryIconProps {
  readonly categoryKey: string;
  readonly fallbackIcon?: string;
}

export const CategoryIcon = ({ categoryKey, fallbackIcon }: CategoryIconProps) => {
  const normalized = categoryKey.toLowerCase();
  const Icon = ICON_RULES.find(([, keywords]) => keywords.some(keyword => normalized.includes(keyword)))?.[0];
  if (Icon) return <Icon />;
  return fallbackIcon ? <span className="text-xs leading-none">{fallbackIcon}</span> : <FaShieldAlt />;
};
