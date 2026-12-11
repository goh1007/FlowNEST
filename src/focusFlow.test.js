import test from 'node:test';
import assert from 'node:assert/strict';
import {shouldOfferBreak,startBreak,pauseBreak,resumeBreak,breakRemaining} from './focusFlow.js';

test('rest is offered only after more than ten active minutes',()=>{
  assert.equal(shouldOfferBreak({duration:600000}),false);
  assert.equal(shouldOfferBreak({duration:600001}),true);
});

test('five-minute rest pauses without losing remaining time',()=>{
  const started=startBreak(1000);
  const paused=pauseBreak(started,61000);
  assert.equal(breakRemaining(paused,200000),240000);
  const resumed=resumeBreak(paused,200000);
  assert.equal(breakRemaining(resumed,260000),180000);
});
