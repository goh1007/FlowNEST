import test from 'node:test';
import assert from 'node:assert/strict';
import {validateFile,fileToPortable,portableToFile,previewKind,scopedFileKey} from './fileStorage.js';

test('local file keys are isolated by account',()=>{
  assert.equal(scopedFileKey('account-a','document'),'account-a:document');
  assert.notEqual(scopedFileKey('account-a','document'),scopedFileKey('account-b','document'));
});

test('local files choose an in-app preview when supported',()=>{
  assert.equal(previewKind('paper.pdf','application/pdf'),'pdf');
  assert.equal(previewKind('diagram.PNG',''),'image');
  assert.equal(previewKind('draft.docx',''),'docx');
  assert.equal(previewKind('notes.md',''),'text');
  assert.equal(previewKind('slides.pptx',''),'unsupported');
});

test('accepts a small PDF and rejects oversized or unsupported files',()=>{
  assert.equal(validateFile(new File(['pdf'],'paper.pdf',{type:'application/pdf'})),null);
  assert.match(validateFile(new File(['x'],'program.exe')),/not supported/);
  assert.match(validateFile({name:'large.pdf',size:26*1024*1024}),/25 MB/);
});

test('local file survives backup encoding and decoding',async()=>{
  const original=new File([Uint8Array.from([0,1,127,255])],'diagram.jpg',{type:'image/jpeg'});
  const portable=await fileToPortable('file-1',original);
  const restored=portableToFile(portable);
  assert.equal(portable.id,'file-1');
  assert.equal(restored.name,original.name);
  assert.equal(restored.type,original.type);
  assert.deepEqual(new Uint8Array(await restored.arrayBuffer()),new Uint8Array(await original.arrayBuffer()));
});
