import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { FaUndo } from 'react-icons/fa';
import { useInvestmentCalculator } from '../../hooks/useInvestmentCalculator';
import { calculatorConstraints, calculatorError, type CalculatorField } from '../../utils/investment';
import CalculatorResults from './CalculatorResults';

export default function InvestmentCalculator() {
  const { t } = useTranslation('db');
  const { values, currency, results, handleChange, handleCurrencyChange, handleReset, currencies } = useInvestmentCalculator();
  const inputId = useId();

  const errorOf = (field: string) => {
    const error = calculatorError(values, field as CalculatorField);
    return error && t(`stats.calculator.errors.${error.reason}`, { limit: error.limit });
  };

  const inputFields = [
    { name: 'propertyPrice', label: t('stats.calculator.property_price'), suffix: `(${currency.symbol})` },
    { name: 'downPayment', label: t('stats.calculator.down_payment'), suffix: `(${currency.symbol})` },
    { name: 'interestRate', label: t('stats.calculator.interest_rate'), suffix: '(%)' },
    { name: 'loanTerm', label: t('stats.calculator.loan_term'), suffix: `(${t('stats.calculator.years')})` },
    { name: 'rentalIncome', label: t('stats.calculator.rental_income'), suffix: `(${currency.symbol}/${t('stats.calculator.per_month')})` },
    { name: 'expenses', label: t('stats.calculator.expenses'), suffix: `(${currency.symbol}/${t('stats.calculator.per_month')})`, placeholder: t('stats.calculator.placeholders.expenses') }
  ];

  return (
    <div className="flex flex-col md:flex-row md:items-stretch gap-6">
      
      <div className="flex-1 flex flex-col gap-5">
        <div className="flex justify-between items-center pb-4 border-b border-borderClient dark:border-white/10">
          <h3 className="font-heading text-lg text-textMain m-0 font-bold uppercase tracking-wide">
            {t('stats.calculator.parameters')}
          </h3>
          <div className="flex items-center gap-3">
            <select 
              className="bg-body dark:bg-white/5 border border-borderClient dark:border-white/10 text-textMain text-sm rounded-lg px-3 py-1.5 cursor-pointer outline-hidden transition-colors hover:border-accent dark:hover:border-accent focus:border-accent"
              value={currency.code}
              onChange={handleCurrencyChange}
            >
              {currencies.map(c => (
                <option key={c.code} value={c.code}>{c.code}</option>
              ))}
            </select>
            <button 
              className="bg-transparent border border-borderClient dark:border-white/10 text-textSecondary w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-all hover:text-accent hover:border-accent dark:hover:border-accent hover:bg-accent/5" 
              onClick={handleReset} 
              title={t('stats.calculator.reset')}
            >
              <FaUndo className="text-sm" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {inputFields.map(field => ({ ...field, error: errorOf(field.name) })).map((field) => (
            <div key={field.name} className="flex flex-col gap-1.5">
              <label htmlFor={`${inputId}-${field.name}`} className="text-[0.65rem] sm:text-xs uppercase tracking-widest text-textSecondary font-semibold flex justify-between">
                <span>{field.label}</span>
                <span className="text-accent/70">{field.suffix}</span>
              </label>
              <input 
                type="number" 
                id={`${inputId}-${field.name}`}
                name={field.name}
                value={values[field.name as CalculatorField]}
                onChange={handleChange}
                required
                {...calculatorConstraints(values, field.name as CalculatorField)}
                aria-invalid={!!field.error}
                aria-describedby={field.error ? `${inputId}-${field.name}-error` : undefined}
                placeholder={field.placeholder}
                className="w-full bg-body dark:bg-white/5 border border-borderClient dark:border-white/10 text-textMain rounded-lg px-4 py-2.5 text-[0.95rem] font-medium transition-all outline-hidden hover:border-accent/50 dark:hover:border-accent focus:border-accent focus:ring-1 focus:ring-accent"
              />
              {field.error && <span id={`${inputId}-${field.name}-error`} className="text-xs text-danger" aria-live="polite">{field.error}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="hidden md:block w-px bg-borderClient dark:bg-white/10 self-stretch" />

      <CalculatorResults results={results} symbol={currency.symbol} />
    </div>
  );
}
