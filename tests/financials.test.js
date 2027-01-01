import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { processFilings } from '../src/processing/index.js';

const file = new URL('../public/filings.json', import.meta.url);
const result = processFilings(JSON.parse(readFileSync(file, 'utf8')));
const row = (year) => result.trends.find((item) => item.year === year);

test('calculates margin and growth', () => {
  assert.equal(row('2016-17').margin, -16.8);
  assert.equal(row('2017-18').revenueChange, 423.9);
  assert.equal(row('2022-23').revenueChange, 54.5);
});

test('does not compare across the missing year', () => {
  assert.equal(row('2021-22').revenueChange, null);
});

test('flags the suspicious year and the one after it', () => {
  assert.equal(row('2023-24').flag, 'suspect');
  assert.equal(row('2024-25').flag, 'after-suspect');
});

test('finds the loan date problem', () => {
  assert.ok(result.findings.some((f) => f.title === 'Loan dates out of order'));
});

test('builds insights and a dated timeline', () => {
  assert.ok(result.insights.includes('Moved from profit to loss in 2019-20.'));
  assert.equal(result.timeline.length, 18);
  assert.equal(result.timeline[0].type, 'Incorporation');
});