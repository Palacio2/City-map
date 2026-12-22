import type { IconType } from 'react-icons';
import {
  FaChartLine, FaCity, FaDatabase, FaHeart, FaLightbulb, FaMobile, FaShieldAlt, FaUsers
} from 'react-icons/fa';

/** Icons in the order of the translated lists `about.features` and `about.audience`. */
export const FEATURE_ICONS: IconType[] = [FaHeart, FaMobile, FaShieldAlt, FaCity, FaChartLine, FaDatabase];
export const FEATURE_FALLBACK_ICON: IconType = FaLightbulb;
export const AUDIENCE_ICONS: IconType[] = [FaUsers, FaChartLine, FaLightbulb, FaCity];
export const AUDIENCE_FALLBACK_ICON: IconType = FaUsers;
