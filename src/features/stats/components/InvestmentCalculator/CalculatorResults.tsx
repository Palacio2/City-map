import { useTranslation } from 'react-i18next';
import { FaMoneyBillWave, FaPercentage, FaChartLine } from 'react-icons/fa';
import type { InvestmentResults } from '../../utils/investment';

interface CalculatorResultsProps {
  readonly results: InvestmentResults | null;
  readonly symbol: string;
}

export default function CalculatorResults({ results, symbol }: CalculatorResultsProps) {
  const { t } = useTranslation('db');

  return (
    <div className="flex-1 flex flex-col gap-5 bg-body dark:bg-transparent rounded-xl p-0 sm:p-2">
      <h3 className="font-heading text-lg text-textMain m-0 mb-2 font-bold uppercase tracking-wide text-center">
        {t('stats.calculator.results')}
      </h3>

      <div className="bg-gradient-to-br from-accent to-accent-hover rounded-xl p-5 text-onAccent flex flex-col items-center justify-center gap-1 shadow-md">
        <span className="text-xs uppercase tracking-widest opacity-90 font-semibold text-center">
          {t('stats.calculator.monthly_mortgage')}
        </span>
        <span className="font-heading text-3xl font-bold tracking-tight">
          {results ? `${symbol}${results.monthlyPayment.toFixed(0)}` : '—'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-2">
        <div className="bg-surface dark:bg-white/5 rounded-lg p-3 sm:p-4 flex flex-row sm:flex-col items-center sm:text-center text-left border border-borderClient dark:border-white/10 gap-3 sm:gap-2 transition-all hover:border-success/50">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-success/10 text-success flex items-center justify-center text-sm sm:text-base shrink-0">
            <FaMoneyBillWave />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[0.65rem] sm:text-[0.7rem] uppercase tracking-widest text-textSecondary font-semibold">
              {t('stats.calculator.monthly_cashflow')}
            </span>
            <span className={`text-[0.9rem] sm:text-base font-bold font-heading ${!results ? 'text-textMain' : results.cashFlow >= 0 ? 'text-success' : 'text-danger'}`}>
              {results ? `${results.cashFlow >= 0 ? '+' : ''}${symbol}${results.cashFlow.toFixed(0)}` : '—'}
            </span>
          </div>
        </div>

        <div className="bg-surface dark:bg-white/5 rounded-lg p-3 sm:p-4 flex flex-row sm:flex-col items-center sm:text-center text-left border border-borderClient dark:border-white/10 gap-3 sm:gap-2 transition-all hover:border-warning/50">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-warning/10 text-warning flex items-center justify-center text-sm sm:text-base shrink-0">
            <FaPercentage />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[0.65rem] sm:text-[0.7rem] uppercase tracking-widest text-textSecondary font-semibold">
              {t('stats.calculator.cap_rate')}
            </span>
            <span className="text-[0.9rem] sm:text-base font-bold text-textMain font-heading">
              {results ? `${results.capRate.toFixed(2)}%` : '—'}
            </span>
          </div>
        </div>

        <div className="bg-surface dark:bg-white/5 rounded-lg p-3 sm:p-4 flex flex-row sm:flex-col items-center sm:text-center text-left border border-borderClient dark:border-white/10 gap-3 sm:gap-2 transition-all hover:border-accent/50">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-accent/10 text-accent flex items-center justify-center text-sm sm:text-base shrink-0">
            <FaChartLine />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[0.65rem] sm:text-[0.7rem] uppercase tracking-widest text-textSecondary font-semibold">
              {t('stats.calculator.cash_on_cash')}
            </span>
            <span className="text-[0.9rem] sm:text-base font-bold text-textMain font-heading">
              {results?.cashOnCash != null ? `${results.cashOnCash.toFixed(2)}%` : '—'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-auto text-[0.85rem] text-textSecondary text-center bg-surface dark:bg-white/5 p-3 rounded-md border border-borderClient dark:border-white/10">
        <span>
          {t('stats.calculator.total_interest')}: <b className="text-textMain">{results ? `${symbol}${results.totalInterest.toFixed(0)}` : '—'}</b>
        </span>
      </div>
    </div>
  );
}
