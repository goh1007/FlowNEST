import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {translateLiteral,formatDeleteStepMessage} from './uiTranslation.js';

test('system messages follow the chosen language without changing user names',()=>{
  const messages=['Welcome to FlowNEST','Email or password is incorrect.','No focus sessions linked to this task yet.','Local file not found. It may not have been included in the imported backup.'];
  for(const message of messages){
    assert.equal(translateLiteral(message,'en'),message);
    assert.notEqual(translateLiteral(message,'zh'),message);
  }
  const step='My thesis step';
  assert.match(formatDeleteStepMessage('en',step,'My task'),/^Move “My thesis step” and its notes and resources to Trash\?/);
  assert.match(formatDeleteStepMessage('zh',step,'My task'),/^将“My thesis step”及其笔记和资料移入回收站？/);
});

test('static interface labels in components have Chinese translations',()=>{
  for(const file of readdirSync('src').filter(name=>name.endsWith('.jsx'))){
    const source=readFileSync('src/'+file,'utf8');
    for(const match of source.matchAll(/>([A-Za-z][A-Za-z0-9 !?.,:;()’'-]{2,})</g)){
      const label=match[1].trim();
      if(label.startsWith('FlowNEST'))continue;
      assert.notEqual(translateLiteral(label,'zh'),label,`${file}: ${label}`);
    }
    for(const match of source.matchAll(/(?:placeholder|aria-label|title)="([^"{}]+)"/g)){
      const label=match[1].trim();
      if(!/[A-Za-z]/.test(label)||label.startsWith('https'))continue;
      assert.notEqual(translateLiteral(label,'zh'),label,`${file}: ${label}`);
    }
  }
});

test('task due dates use app-owned localized text inputs instead of OS-localized controls',()=>{
  const source=readFileSync('src/main.jsx','utf8');
  assert.match(source,/<LocalizedDateField name="dueDate" language=\{language\}/);
  assert.match(source,/<LocalizedDateField name="reminderTime" language=\{language\}[^>]*dateTime/);
  assert.doesNotMatch(source,/type="(?:date|datetime-local)"/);
});
