import test from 'node:test';
import assert from 'node:assert/strict';
import {registerLocalAccount,signInLocalAccount,getCurrentAccount,setCurrentAccount,getWorkspace,saveWorkspace,updateLocalAccount} from './accountStore.js';

function storage(){const values=new Map();return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)}}

test('registers locally, remembers sign-in, and rejects invalid or duplicate email',async()=>{
  const store=storage();
  await assert.rejects(registerLocalAccount('wrong','123456',store),/email/i);
  const first=await registerLocalAccount('Alice@Example.com','secret123',store);
  assert.equal(first.email,'alice@example.com');
  assert.equal(first.nickname,'Alice');
  assert.equal(getCurrentAccount(store)?.id,first.id);
  await assert.rejects(registerLocalAccount('alice@example.com','another12',store),/already/i);
  await assert.rejects(signInLocalAccount('alice@example.com','wrong',store),/incorrect/i);
  setCurrentAccount(null,store);
  assert.equal(getCurrentAccount(store),null);
  assert.equal((await signInLocalAccount('alice@example.com','secret123',store)).id,first.id);
});

test('first account receives legacy workspace once; later account starts empty',async()=>{
  const store=storage();
  store.setItem('flownest.v1',JSON.stringify({projects:[{id:'p'}],tasks:[],sessions:[],active:null}));
  const first=await registerLocalAccount('first@example.com','secret123',store);
  assert.equal(getWorkspace(first.id,store).projects[0].id,'p');
  const second=await registerLocalAccount('second@example.com','secret123',store);
  assert.equal(getWorkspace(second.id,store),null);
  saveWorkspace(second.id,{projects:[{id:'other'}],tasks:[],sessions:[]},store);
  assert.equal(getWorkspace(first.id,store).projects[0].id,'p');
  assert.equal(getWorkspace(second.id,store).projects[0].id,'other');
  updateLocalAccount(first.id,{email:'renamed@example.com',nickname:'New name'},store);
  assert.equal(getWorkspace(first.id,store).projects[0].id,'p');
});

test('later account cannot claim legacy data introduced after the first registration',async()=>{
  const store=storage();
  const first=await registerLocalAccount('first@example.com','secret123',store);
  store.setItem('flownest.v1',JSON.stringify({projects:[{id:'late'}],tasks:[],sessions:[]}));
  const second=await registerLocalAccount('second@example.com','secret123',store);
  assert.equal(getWorkspace(first.id,store),null);
  assert.equal(getWorkspace(second.id,store),null);
});
