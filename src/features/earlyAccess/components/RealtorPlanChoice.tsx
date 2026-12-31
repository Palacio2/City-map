import { useTranslation } from 'react-i18next';
import { FaCheck } from 'react-icons/fa';
import { subscriptionPlans } from '@/features/subscription/config/subscriptionPlans';
import { usePlanPrice } from '@/features/subscription/hooks/usePlanPrice';

interface RealtorPlanChoiceProps {
  readonly isChosen: boolean;
  readonly onChange: (isChosen: boolean) => void;
}

/** The future realtor plan with everything it opens; the list is the one the plans page uses. */
export const RealtorPlanChoice = ({ isChosen, onChange }: RealtorPlanChoiceProps) => {
  const { t } = useTranslation('db');
  const prices = [usePlanPrice('month'), usePlanPrice('year')].filter(Boolean).join(' · ');
  const nameId = 'early-plan-realtor';

  return (
    <label className="flex items-start gap-3 p-4 rounded-2xl border border-borderClient text-textMain cursor-pointer transition-colors hover:border-accent/50 has-checked:border-accent has-checked:bg-accent/10">
      <input type="checkbox" className="mt-1 w-4 h-4 shrink-0 accent-accent" aria-labelledby={nameId} aria-describedby={`${nameId}-content`}
        checked={isChosen} onChange={event => onChange(event.target.checked)} />
      <span className="flex-1 min-w-0">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span id={nameId} className="font-bold">{t('subscription.plans.realtor.name')}</span>
          {prices && <span className="text-sm text-textSecondary">{prices}</span>}
        </span>
        <span id={`${nameId}-content`} className="grid sm:grid-cols-2 gap-x-4 gap-y-1.5 mt-2.5 text-sm leading-snug">
          {subscriptionPlans.realtor.features.map(feature => (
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
