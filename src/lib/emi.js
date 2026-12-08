/**
 * EMI (Equated Monthly Instalment) maths and input validation.
 *
 * Formula: E = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *   P = principal (loan amount)
 *   r = monthly interest rate (annual rate / 12 / 100)
 *   n = tenure in months
 *
 * With a 0% rate the formula divides by zero, so the EMI is simply P / n.
 */

export const LIMITS = {
  amount: { min: 1000, max: 100000000 }, // Rs 1 thousand to Rs 10 crore
  rate: { min: 0, max: 36 }, // % per annum
  tenureYears: { min: 1, max: 30 },
  tenureMonths: { min: 1, max: 360 },
};

export function calculateEmi(principal, annualRate, months) {
  const r = annualRate / 12 / 100;

  let emi;
  if (r === 0) {
    emi = principal / months;
  } else {
    const factor = Math.pow(1 + r, months);
    emi = (principal * r * factor) / (factor - 1);
  }

  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;

  return {
    emi: round2(emi),
    totalPayment: round2(totalPayment),
    totalInterest: round2(totalInterest),
  };
}

export function tenureToMonths(tenure, unit) {
  return unit === 'years' ? tenure * 12 : tenure;
}

/**
 * Validates the raw (string) form values.
 * Returns an object keyed by field; each value is an error message or null.
 */
export function validateInputs({ amount, rate, tenure, tenureUnit }) {
  const errors = { amount: null, rate: null, tenure: null };

  const amountNum = Number(amount);
  if (amount === '' || amount === null || amount === undefined) {
    errors.amount = 'Loan amount is required.';
  } else if (Number.isNaN(amountNum)) {
    errors.amount = 'Enter a valid number.';
  } else if (amountNum < LIMITS.amount.min) {
    errors.amount = `Amount must be at least ${LIMITS.amount.min.toLocaleString('en-IN')}.`;
  } else if (amountNum > LIMITS.amount.max) {
    errors.amount = `Amount must be at most ${LIMITS.amount.max.toLocaleString('en-IN')}.`;
  }

  const rateNum = Number(rate);
  if (rate === '' || rate === null || rate === undefined) {
    errors.rate = 'Interest rate is required.';
  } else if (Number.isNaN(rateNum)) {
    errors.rate = 'Enter a valid number.';
  } else if (rateNum < LIMITS.rate.min) {
    errors.rate = 'Rate cannot be negative.';
  } else if (rateNum > LIMITS.rate.max) {
    errors.rate = `Rate must be ${LIMITS.rate.max}% or less.`;
  }

  const tenureNum = Number(tenure);
  const limits = tenureUnit === 'years' ? LIMITS.tenureYears : LIMITS.tenureMonths;
  if (tenure === '' || tenure === null || tenure === undefined) {
    errors.tenure = 'Tenure is required.';
  } else if (Number.isNaN(tenureNum) || !Number.isInteger(tenureNum)) {
    errors.tenure = 'Enter a whole number.';
  } else if (tenureNum < limits.min) {
    errors.tenure = `Tenure must be at least ${limits.min} ${tenureUnit === 'years' ? 'year' : 'month'}.`;
  } else if (tenureNum > limits.max) {
    errors.tenure = `Tenure must be at most ${limits.max} ${tenureUnit}.`;
  }

  return errors;
}

export function hasErrors(errors) {
  return Object.values(errors).some((e) => e !== null);
}

export function formatINR(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value);
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
