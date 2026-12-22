import { useState, useCallback, useMemo, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { calculateInvestment, INITIAL_CALCULATOR_VALUES, type CalculatorValues, type Currency } from '../utils/investment';

export function useInvestmentCalculator() {
  const { t } = useTranslation('db');
  const currencies = useMemo<Currency[]>(() => [
    { code: 'USD', symbol: '$', label: t('stats.calculator.currencies.usd') },
    { code: 'EUR', symbol: '€', label: t('stats.calculator.currencies.eur') },
    { code: 'PLN', symbol: 'zł', label: t('stats.calculator.currencies.pln') },
    { code: 'UAH', symbol: '₴', label: t('stats.calculator.currencies.uah') },
    { code: 'GBP', symbol: '£', label: t('stats.calculator.currencies.gbp') }
  ], [t]);
  const [values, setValues] = useState<CalculatorValues>(INITIAL_CALCULATOR_VALUES);
  const [currencyCode, setCurrencyCode] = useState('USD');
  const currency = currencies.find(item => item.code === currencyCode) ?? currencies[0];
  const results = useMemo(() => calculateInvestment(values), [values]);
  const handleChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (Object.hasOwn(INITIAL_CALCULATOR_VALUES, name)) setValues(prev => ({ ...prev, [name]: value }));
  }, []);
  const handleCurrencyChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
    if (currencies.some(item => item.code === e.target.value)) setCurrencyCode(e.target.value);
  }, [currencies]);
  const handleReset = useCallback(() => setValues({ ...INITIAL_CALCULATOR_VALUES }), []);
  return { values, currency, results, handleChange, handleCurrencyChange, handleReset, currencies };
}
