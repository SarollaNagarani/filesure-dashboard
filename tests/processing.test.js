import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { processFilings } from '../src/processing/index.js';
import { normalizeDate, toLakhs } from '../src/processing/normalize.js';

const text = readFileSync(new URL('../public/filings.json', import.meta.url), 'utf8');
const data = JSON.parse(text);
const result = processFilings(data);
const year = (label) => result.years.find((item) => item.financialYear === label);

test('converts units to lakhs', () => {
  assert.equal(toLakhs(1840000, 'rupees'), 18.4);
  assert.equal(toLakhs(6.38, 'crores'), 638);
  assert.equal(toLakhs(5, 'millions'), null);
});

test('reads both date formats and rejects impossible dates', () => {
  assert.equal(normalizeDate('29/10/2019').date, '2019-10-29');
  assert.equal(normalizeDate('2021-02-30').date, null);
  assert.equal(normalizeDate('03/04/2021').ambiguous, true);
});

test('removes only the duplicate S1081', () => {
  assert.equal(result.totalRecords, 19);
  assert.equal(result.filings.length, 18);
  assert.deepEqual(result.duplicates.map((f) => f.id), ['S1081']);
});

test('uses revised accounts and keeps the original', () => {
  assert.equal(year('2021-22').primary.id, 'S1171');
  assert.equal(year('2021-22').superseded[0].id, 'S1166');
});

test('reports the missing year and keeps reported values', () => {
  assert.deepEqual(result.missingYears, ['2020-21']);
  assert.equal(year('2023-24').primary.revenueLakhs, 8.91);
});

test('does not change the input', () => {
  assert.deepEqual(data, JSON.parse(text));
});

test('survives bad input', () => {
  assert.ok(processFilings(null).error);
  assert.ok(processFilings({}).error);
  assert.equal(processFilings({ filings: [] }).years.length, 0);
  const messy = processFilings({ filings: [null, {}, { id: 'X', form: 'Accounts' }] });
  assert.equal(messy.rejected.length, 1);
  assert.equal(messy.filings.length, 2);
});

test('keeps both records when one ID has different content', () => {
  const base = { id: 'X', form: 'Accounts', filed: '2020-01-01', unit: 'lakhs', profit: 1 };
  const out = processFilings({ filings: [{ ...base, revenue: 1 }, { ...base, revenue: 2 }] });
  assert.equal(out.filings.length, 2);
  assert.equal(out.duplicates.length, 0);
});