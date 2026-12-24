export const INITIAL_CALCULATOR_VALUES = {
  propertyPrice: '100000', downPayment: '20000', interestRate: '5',
  loanTerm: '30', rentalIncome: '1000', expenses: '0'
};
export type CalculatorValues = typeof INITIAL_CALCULATOR_VALUES;
export type CalculatorField = keyof CalculatorValues;
export interface Currency { code: string; symbol: string; label: string }

export function calculatorConstraints(values: CalculatorValues, field: CalculatorField) {
  const price = Number(values.propertyPrice);
  if (field === 'propertyPrice') return { min: 0.01, max: 1e12, step: 'any' };
  if (field === 'downPayment') return { min: 0, max: Number.isFinite(price) && price >= 0 ? price : 1e12, step: 'any' };
  if (field === 'interestRate') return { min: 0, max: 100, step: 'any' };
  if (field === 'loanTerm') return { min: price > Number(values.downPayment) ? 1 : 0, max: 100, step: '1' };
  return { min: 0, max: 1e12, step: 'any' };
}

export interface CalculatorError { reason: 'required' | 'min' | 'max' | 'integer'; limit: number }

export function calculatorError(values: CalculatorValues, field: CalculatorField): CalculatorError | null {
  const value = Number(values[field]);
  const { min, max, step } = calculatorConstraints(values, field);
  if (!values[field].trim() || !Number.isFinite(value)) return { reason: 'required', limit: 0 };
  if (value < min) return { reason: 'min', limit: min };
  if (value > max) return { reason: 'max', limit: max };
  return step === '1' && !Number.isInteger(value) ? { reason: 'integer', limit: 0 } : null;
}

export function calculateInvestment(values: CalculatorValues) {
  if ((Object.keys(INITIAL_CALCULATOR_VALUES) as CalculatorField[]).some(field => calculatorError(values, field))) return null;
  const propertyPrice = Number(values.propertyPrice);
  const downPayment = Number(values.downPayment);
  const principal = propertyPrice - downPayment;
  const monthlyRate = Number(values.interestRate) / 1200;
  const payments = Number(values.loanTerm) * 12;
  // Stable for tiny rates, without the overflow of a positive power.
  const monthlyPayment = principal === 0 ? 0 : monthlyRate === 0 ? principal / payments
    : principal * monthlyRate / -Math.expm1(-payments * Math.log1p(monthlyRate));
  const totalPayment = monthlyPayment * payments;
  const monthlyNOI = Number(values.rentalIncome) - Number(values.expenses);
  const cashFlow = monthlyNOI - monthlyPayment;
  const results = {
    monthlyPayment, cashFlow, totalPayment,
    capRate: monthlyNOI * 12 / propertyPrice * 100,
    grossYield: Number(values.rentalIncome) * 12 / propertyPrice * 100,
    totalInterest: Math.max(0, totalPayment - principal),
    cashOnCash: downPayment === 0 ? null : cashFlow * 12 / downPayment * 100
  };
  return Object.values(results).every(value => value === null || Number.isFinite(value)) ? results : null;
}

export type InvestmentResults = NonNullable<ReturnType<typeof calculateInvestment>>;
