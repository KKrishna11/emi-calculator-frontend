import { describe, it, expect } from 'vitest';
import { calculateEmi, validateInputs, hasErrors, tenureToMonths } from './emi.js';

describe('calculateEmi', () => {
  it('computes the standard EMI for 10L at 10% over 10 years', () => {
    // Known reference value: Rs 13,215.07 per month
    const { emi, totalInterest, totalPayment } = calculateEmi(1000000, 10, 120);
    expect(emi).toBeCloseTo(13215.07, 1);
    expect(totalPayment).toBeCloseTo(1585808, -2);
    expect(totalInterest).toBeCloseTo(585808, -2);
  });

  it('handles a 0% interest rate as a straight division', () => {
    const { emi, totalInterest } = calculateEmi(120000, 0, 12);
    expect(emi).toBe(10000);
    expect(totalInterest).toBe(0);
  });

  it('total payment equals principal plus interest', () => {
    const { totalPayment, totalInterest } = calculateEmi(500000, 8.5, 60);
    expect(totalPayment).toBeCloseTo(500000 + totalInterest, 1);
  });

  it('EMI rises when the rate rises', () => {
    const low = calculateEmi(500000, 8, 60).emi;
    const high = calculateEmi(500000, 12, 60).emi;
    expect(high).toBeGreaterThan(low);
  });
});

describe('tenureToMonths', () => {
  it('converts years to months', () => {
    expect(tenureToMonths(5, 'years')).toBe(60);
  });
  it('passes months through', () => {
    expect(tenureToMonths(18, 'months')).toBe(18);
  });
});

describe('validateInputs', () => {
  const valid = { amount: '500000', rate: '9.5', tenure: '5', tenureUnit: 'years' };

  it('accepts valid inputs', () => {
    expect(hasErrors(validateInputs(valid))).toBe(false);
  });

  it('requires every field', () => {
    const errors = validateInputs({ amount: '', rate: '', tenure: '', tenureUnit: 'years' });
    expect(errors.amount).toBeTruthy();
    expect(errors.rate).toBeTruthy();
    expect(errors.tenure).toBeTruthy();
  });

  it('rejects a zero or negative amount', () => {
    expect(validateInputs({ ...valid, amount: '0' }).amount).toBeTruthy();
    expect(validateInputs({ ...valid, amount: '-5000' }).amount).toBeTruthy();
  });

  it('rejects a negative or implausibly high rate', () => {
    expect(validateInputs({ ...valid, rate: '-1' }).rate).toBeTruthy();
    expect(validateInputs({ ...valid, rate: '80' }).rate).toBeTruthy();
  });

  it('rejects a non-integer tenure', () => {
    expect(validateInputs({ ...valid, tenure: '2.5' }).tenure).toBeTruthy();
  });

  it('applies different limits for years and months', () => {
    expect(validateInputs({ ...valid, tenure: '40', tenureUnit: 'years' }).tenure).toBeTruthy();
    expect(validateInputs({ ...valid, tenure: '40', tenureUnit: 'months' }).tenure).toBeNull();
  });
});
