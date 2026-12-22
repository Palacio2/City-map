import type { IconType } from 'react-icons';
import { FaCreditCard, FaDatabase, FaLayerGroup, FaUser } from 'react-icons/fa';

export const FAQ_CATEGORIES: ReadonlyArray<{ id: string; icon: IconType }> = [
  { id: 'general', icon: FaLayerGroup },
  { id: 'subscription', icon: FaCreditCard },
  { id: 'data', icon: FaDatabase },
  { id: 'account', icon: FaUser }
];
