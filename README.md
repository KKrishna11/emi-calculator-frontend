# Loan EMI Calculator

A small, dependency-light React app that calculates the Equated Monthly
Instalment (EMI) for a loan, along with the total interest payable over the
loan tenure.

Built as the frontend stage-2 task for Credit Samadhaan.

## Features

- Inputs for **loan amount**, **annual interest rate** and **tenure**
  (switchable between years and months)
- **Inline validation** with clear error messages (required fields, numeric
  checks, sensible min/max limits, whole-number tenure)
- Live results as you type:
  - **Monthly EMI**
  - **Total interest** over the tenure
  - **Total payment** (principal + interest)
  - A visual principal-vs-interest split bar
- Amounts formatted in **INR** (`en-IN` locale)
- Accessible markup: labelled fields, `aria-invalid` / `aria-describedby`
  error wiring, `aria-live` results region
- Unit tests for the EMI maths and validation (Vitest)

## The maths

```
E = P * r * (1 + r)^n / ((1 + r)^n - 1)
```

- `P` = principal (loan amount)
- `r` = monthly interest rate = annual rate / 12 / 100
- `n` = tenure in months

Edge case: at a 0% rate the formula divides by zero, so the EMI is computed
as a straight `P / n`.

All calculation and validation logic lives in `src/lib/emi.js`, pure
functions kept separate from the UI so they are trivial to test.

## Tech stack

- React 18 + Vite
- No UI or form libraries: the component is hand-rolled to keep the thinking
  visible
- Vitest for unit tests

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm test         # run the unit tests
npm run build    # production build in dist/
```

## Project structure

```
src/
  lib/emi.js            EMI formula, tenure conversion, validation, INR formatting
  lib/emi.test.js       unit tests for the above
  components/
    EmiCalculator.jsx   the calculator UI
  App.jsx               app shell
  main.jsx              entry point
  styles.css            styles
```

## Validation rules

| Field   | Rule                                                        |
| ------- | ----------------------------------------------------------- |
| Amount  | Required, numeric, Rs 1,000 to Rs 10,00,00,000              |
| Rate    | Required, numeric, 0 to 36 % per annum (0% is allowed)      |
| Tenure  | Required, whole number, 1-30 years or 1-360 months          |

Errors appear once a field has been touched; results update only while all
inputs are valid.
