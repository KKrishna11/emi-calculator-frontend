import { useMemo, useState } from 'react';
import {
  calculateEmi,
  tenureToMonths,
  validateInputs,
  hasErrors,
  formatINR,
} from '../lib/emi.js';

export default function EmiCalculator() {
  const [amount, setAmount] = useState('500000');
  const [rate, setRate] = useState('9.5');
  const [tenure, setTenure] = useState('5');
  const [tenureUnit, setTenureUnit] = useState('years');
  const [touched, setTouched] = useState({});

  const errors = validateInputs({ amount, rate, tenure, tenureUnit });
  const valid = !hasErrors(errors);

  const result = useMemo(() => {
    if (!valid) return null;
    const months = tenureToMonths(Number(tenure), tenureUnit);
    return calculateEmi(Number(amount), Number(rate), months);
  }, [amount, rate, tenure, tenureUnit, valid]);

  const markTouched = (field) =>
    setTouched((t) => (t[field] ? t : { ...t, [field]: true }));

  const showError = (field) => touched[field] && errors[field];

  const interestShare = result
    ? Math.round((result.totalInterest / result.totalPayment) * 100)
    : 0;

  return (
    <section className="calculator" aria-label="Loan EMI calculator">
      <h1>Loan EMI Calculator</h1>
      <p className="subtitle">
        Work out your monthly instalment and the total interest over the life of
        the loan.
      </p>

      <div className="field">
        <label htmlFor="amount">Loan amount</label>
        <div className="input-wrap">
          <span className="prefix" aria-hidden="true">₹</span>
          <input
            id="amount"
            type="number"
            inputMode="decimal"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => markTouched('amount')}
            aria-invalid={Boolean(showError('amount'))}
            aria-describedby={showError('amount') ? 'amount-error' : undefined}
          />
        </div>
        {showError('amount') && (
          <p className="error" id="amount-error" role="alert">{errors.amount}</p>
        )}
      </div>

      <div className="field">
        <label htmlFor="rate">Interest rate (% per year)</label>
        <div className="input-wrap">
          <input
            id="rate"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            onBlur={() => markTouched('rate')}
            aria-invalid={Boolean(showError('rate'))}
            aria-describedby={showError('rate') ? 'rate-error' : undefined}
          />
          <span className="suffix" aria-hidden="true">%</span>
        </div>
        {showError('rate') && (
          <p className="error" id="rate-error" role="alert">{errors.rate}</p>
        )}
      </div>

      <div className="field">
        <label htmlFor="tenure">Tenure</label>
        <div className="tenure-row">
          <input
            id="tenure"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            value={tenure}
            onChange={(e) => setTenure(e.target.value)}
            onBlur={() => markTouched('tenure')}
            aria-invalid={Boolean(showError('tenure'))}
            aria-describedby={showError('tenure') ? 'tenure-error' : undefined}
          />
          <div className="unit-toggle" role="group" aria-label="Tenure unit">
            <button
              type="button"
              className={tenureUnit === 'years' ? 'active' : ''}
              onClick={() => setTenureUnit('years')}
            >
              Years
            </button>
            <button
              type="button"
              className={tenureUnit === 'months' ? 'active' : ''}
              onClick={() => setTenureUnit('months')}
            >
              Months
            </button>
          </div>
        </div>
        {showError('tenure') && (
          <p className="error" id="tenure-error" role="alert">{errors.tenure}</p>
        )}
      </div>

      <div className="results" aria-live="polite">
        {result ? (
          <>
            <div className="emi-hero">
              <span className="emi-label">Monthly EMI</span>
              <span className="emi-value">{formatINR(result.emi)}</span>
            </div>
            <dl className="breakdown">
              <div>
                <dt>Total interest</dt>
                <dd>{formatINR(result.totalInterest)}</dd>
              </div>
              <div>
                <dt>Total payment</dt>
                <dd>{formatINR(result.totalPayment)}</dd>
              </div>
            </dl>
            <div
              className="split-bar"
              role="img"
              aria-label={`Principal is ${100 - interestShare}% and interest is ${interestShare}% of the total payment`}
            >
              <div
                className="split-interest"
                style={{ width: `${interestShare}%` }}
              />
            </div>
            <p className="split-legend">
              <span className="dot principal" /> Principal {100 - interestShare}%
              <span className="dot interest" /> Interest {interestShare}%
            </p>
          </>
        ) : (
          <p className="results-empty">
            Fill in all three fields correctly to see your EMI.
          </p>
        )}
      </div>
    </section>
  );
}
