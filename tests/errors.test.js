import { test } from 'node:test';
import assert from 'node:assert/strict';
import { processFilings } from '../src/processing/index.js';

test('ignores badly formed fields instead of crashing', () => {
  const result = processFilings({
    filings: [{ id: 'A', form: 'Incorporation', filed: '2020-01-01', directors: 'not a list' }],
  });
  assert.equal(result.filings[0].issues.length, 1);
  assert.equal(result.filings[0].original.directors, 'not a list');
  assert.match(result.timeline[0].text, /not listed/);
});

test('flags an unknown unit without guessing', () => {
  const result = processFilings({
    filings: [{ id: 'B', form: 'Accounts', filed: '2021-10-01', financial_year: '2020-21',
      unit: 'millions', revenue: 5, profit: 1 }],
  });
  assert.equal(result.trends[0].revenue, null);
  assert.ok(result.findings.some((item) => item.title === 'Check filing B'));
});