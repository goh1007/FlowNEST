import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRecoveryLayout,moveRecoveryModule,reorderRecoveryModule,toggleRecoveryModule} from './recoveryLayout.js';

test('Recovery starts with every module visible and keeps a valid saved order',()=>{
  const defaults=normalizeRecoveryLayout();
  assert.deepEqual(defaults.map(item=>item.id),['next','last','notes','resources']);
  assert.ok(defaults.every(item=>item.visible));
  const saved=normalizeRecoveryLayout([{id:'notes',visible:false},{id:'next',visible:true},{id:'unknown',visible:true}]);
  assert.deepEqual(saved.map(item=>item.id),['notes','next','last','resources']);
  assert.equal(saved[0].visible,false);
});

test('Recovery modules can be hidden and moved without removing their data',()=>{
  const initial=normalizeRecoveryLayout();
  const hidden=toggleRecoveryModule(initial,'notes');
  assert.equal(hidden.find(item=>item.id==='notes').visible,false);
  const moved=moveRecoveryModule(hidden,'notes',-1);
  assert.deepEqual(moved.map(item=>item.id),['next','notes','last','resources']);
  assert.equal(moved.find(item=>item.id==='notes').visible,false);
  assert.deepEqual(moveRecoveryModule(moved,'next',-1),moved);
});

test('legacy stop and next modules merge at the first saved position without losing visibility',()=>{
 const merged=normalizeRecoveryLayout([{id:'notes',visible:true},{id:'stop',visible:true},{id:'last',visible:true},{id:'next',visible:false}]);
 assert.deepEqual(merged.map(item=>item.id),['notes','next','last','resources']);
 assert.equal(merged.find(item=>item.id==='next').visible,true);
 assert.deepEqual(normalizeRecoveryLayout(merged),merged);
 const hidden=normalizeRecoveryLayout([{id:'next',visible:false},{id:'stop',visible:false}]);
 assert.equal(hidden[0].visible,false);
});

test('dragging a module inserts it at the target and preserves visibility and intervening order',()=>{
 const initial=toggleRecoveryModule(normalizeRecoveryLayout(),'notes');
 const moved=reorderRecoveryModule(initial,'next','resources');
 assert.deepEqual(moved.map(item=>item.id),['last','notes','resources','next']);
 assert.equal(moved.find(item=>item.id==='notes').visible,false);
 assert.deepEqual(reorderRecoveryModule(moved,'next','last').map(item=>item.id),['next','last','notes','resources']);
 assert.deepEqual(reorderRecoveryModule(initial,'missing','notes'),initial);
 assert.deepEqual(reorderRecoveryModule(initial,'notes','notes'),initial);
});
