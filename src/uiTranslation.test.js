import test from 'node:test';
import assert from 'node:assert/strict';
import {translateLiteral,formatDeleteStepMessage} from './uiTranslation.js';

test('translates interface labels while leaving unknown authored text intact',()=>{
  assert.equal(translateLiteral('Projects','zh'),'项目');
  assert.equal(translateLiteral('  Add note  ','zh'),'  添加笔记  ');
  assert.equal(translateLiteral('My thesis idea','zh'),'My thesis idea');
  assert.equal(translateLiteral('Projects','en'),'Projects');
  assert.equal(formatDeleteStepMessage('zh','step1','task1'),'将“step1”及其笔记和资料移入回收站？专注记录仍保留在历史中。');
  assert.equal(formatDeleteStepMessage('en','step1','task1'),'Move “step1” and its notes and resources to Trash? Focus sessions will remain in history.');
  assert.equal(translateLiteral('Welcome to FlowNEST','zh'),'欢迎使用 FlowNEST');
  assert.equal(translateLiteral('Email or password is incorrect.','zh'),'邮箱或密码不正确。');
  assert.equal(translateLiteral('My thesis idea','zh'),'My thesis idea');
});
