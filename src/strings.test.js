import test from 'node:test';
import assert from 'node:assert/strict';
import {t} from './strings.js';

test('interface strings switch between English and Chinese without changing unknown user text',()=>{
  assert.equal(t('en','settings'),'Settings');
  assert.equal(t('zh','settings'),'设置');
  assert.equal(t('zh','account'),'账户');
  assert.equal(t('zh','unknown-user-text'),'unknown-user-text');
});
