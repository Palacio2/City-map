import { useTranslation } from 'react-i18next';
import { FaCheck } from 'react-icons/fa';
import type { PaidPlan } from '@shared/planRules';
import { subscriptionPlans } from '@/features/subscription/config/subscriptionPlans';

interface PlanChoiceProps {
  readonly plan: PaidPlan;
  readonly isChosen: boolean;
  readonly onChoose: () => void;
}

/** A future plan with everything it opens; the list is the one the plans page uses. */
export const PlanChoice = ({ plan, isChosen, onChoose }: PlanChoiceProps) => {
  const { t } = useTranslation('db');
  const nameId = `early-plan-${plan}`;

  return (
    <label className="flex items-start gap-3 p-4 rounded-2xl border border-borderClient text-textMain cursor-pointer transition-colors hover:border-accent/50 has-checked:border-accent has-checked:bg-accent/10">
      <input type="radio" name="early-plan" className="mt-1 w-4 h-4 shrink-0 accent-accent" aria-labelledby={nameId} aria-describedby={`${nameId}-content`}
        checked={isChosen} onChange={onChoose} />
      <span className="flex-1 min-w-0">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span id={nameId} className="font-bold">{t(`subscription.plans.${plan}.name`)}</span>
          <span className="text-sm text-textSecondary">{t(`early_access.term.${plan}`)}</span>
        </span>
        <span id={`${nameId}-content`} className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5 mt-2.5 text-sm leading-snug">
          {subscriptionPlans[plan].features.map(feature => (
            <span key={feature} className="flex items-start gap-2">
              <FaCheck className="text-success text-xs mt-1 shrink-0" />
              <span>{t(`subscription.features.${feature}`)}</span>
            </span>
          ))}
        </span>
      </span>
    </label>
  );
};
