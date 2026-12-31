# FileSure Company Dashboard

A React dashboard that turns raw company filings into a readable company story.

## Run

Needs Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev     # start the app
npm test        # run the tests
npm run build   # production build
```

## Features

- Company overview and latest figures
- Key insights
- Revenue, profit/loss and margin charts
- Company timeline
- Data quality findings
- Filing records with the original data
- Phone layout and error messages

## Structure

- `public/filings.json`: raw data
- `src/processing/`: validation, cleaning and calculations (no React)
- `src/components/`: screen components
- `tests/`: tests for the processing code

## Data decisions

- Money is converted to lakhs. Unknown units are not guessed.
- Exact duplicates are counted once.
- Revised accounts replace the original, which is kept.
- Missing years appear as gaps, not zero.
- A 10x revenue movement is flagged but not changed.
- `DD/MM/YYYY` dates are read as day/month/year.

## Limitations

- Shows one company from a static file.
- CIN is not in the source data.
- Tests cover data processing, not the screen components.