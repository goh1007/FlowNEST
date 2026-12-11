import test from 'node:test';
import assert from 'node:assert/strict';
import {formatDateInput,formatDateTimeInput,parseDateInput,parseDateTimeInput} from './dateInput.js';
import {formatDueDate} from './locale.js';

test('date entry uses the selected interface language and stores ISO dates',()=>{
  assert.equal(formatDateInput('2026-11-30','en'),'11/30/2026');
  assert.equal(formatDateInput('2026-11-30','zh'),'2026/11/30');
  assert.equal(parseDateInput('11/30/2026','en'),'2026-11-30');
  assert.equal(parseDateInput('2026/11/30','zh'),'2026-11-30');
  assert.equal(parseDateInput('02/30/2026','en'),null);
});

test('date and time entry round-trip in both languages',()=>{
  assert.equal(formatDateTimeInput('2026-11-30T09:05','en'),'11/30/2026 09:05');
  assert.equal(formatDateTimeInput('2026-11-30T09:05','zh'),'2026/11/30 09:05');
  assert.equal(parseDateTimeInput('11/30/2026 09:05','en'),'2026-11-30T09:05');
  assert.equal(parseDateTimeInput('2026/11/30 09:05','zh'),'2026-11-30T09:05');
  assert.equal(parseDateTimeInput('2026/11/30 25:05','zh'),null);
});

test('task due dates are displayed using the interface locale',()=>{
  assert.equal(formatDueDate('2026-11-30','en'),'Nov 30');
  assert.equal(formatDueDate('2026-11-30','zh'),'11月30日');
});
