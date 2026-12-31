import { FaStar, FaBriefcase } from 'react-icons/fa';
import type { PlanName } from '@shared/planRules';
import type { PlanConfig } from '../types';

const REALTOR_TOOLS = ['compare_4_districts', 'roi_calculator', 'white_label_pdf', 'popular_districts_monitor', 'ai_assistant'] as const;

export const subscriptionPlans: Record<PlanName, PlanConfig> = {
  free: {
    name: 'free',
    icon: FaStar,
    features: ['unlimited_districts', 'full_filter_access', 'full_district_info', 'save_favorites', 'personal_stats', 'pdf_download'],
    disabledFeatures: [...REALTOR_TOOLS],
  },
  realtor: {
    name: 'realtor',
    icon: FaBriefcase,
    features: ['all_free_features', ...REALTOR_TOOLS],
    disabledFeatures: [],
  },
};
