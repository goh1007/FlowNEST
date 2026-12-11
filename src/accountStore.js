const ACCOUNTS='flownest.localAccounts.v1';
const CURRENT='flownest.currentAccount.v1';
const MIGRATED='flownest.legacyClaimed.v1';
const workspaceKey=id=>`flownest.workspace.${id}`;
export const workspaceStorageKey=workspaceKey;
const read=(store,key,fallback)=>{try{return JSON.parse(store.getItem(key))??fallback}catch{return fallback}};
const bytesToHex=bytes=>Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
const normalizeEmail=email=>String(email||'').trim().toLowerCase();

async function verifier(password,salt){
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:Uint8Array.from(salt.match(/../g),byte=>parseInt(byte,16)),iterations:120000,hash:'SHA-256'},key,256);
  return bytesToHex(new Uint8Array(bits));
}

export function getCurrentAccount(store=localStorage){
  const id=store.getItem(CURRENT);
  return read(store,ACCOUNTS,[]).find(account=>account.id===id)??null;
}

export function setCurrentAccount(id,store=localStorage){
  if(id)store.setItem(CURRENT,id);else store.removeItem(CURRENT);
}

export async function registerLocalAccount(rawEmail,password,store=localStorage){
  const email=normalizeEmail(rawEmail);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Enter a valid email address.');
  if(String(password||'').length<6)throw new Error('Password must have at least 6 characters.');
  const accounts=read(store,ACCOUNTS,[]);
  if(accounts.some(account=>account.email===email))throw new Error('An account with this email already exists.');
  const salt=bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
  const account={id:crypto.randomUUID(),email,nickname:String(rawEmail).trim().split('@')[0],salt,verifier:await verifier(password,salt)};
  store.setItem(ACCOUNTS,JSON.stringify([...accounts,account]));
  if(!store.getItem(MIGRATED)){
    const legacy=store.getItem('flownest.v1');
    if(legacy)store.setItem(workspaceKey(account.id),legacy);
    store.setItem(MIGRATED,account.id);
  }
  setCurrentAccount(account.id,store);
  return {id:account.id,email:account.email,nickname:account.nickname};
}

export async function signInLocalAccount(rawEmail,password,store=localStorage){
  const email=normalizeEmail(rawEmail);
  const account=read(store,ACCOUNTS,[]).find(item=>item.email===email);
  if(!account||await verifier(password,account.salt)!==account.verifier)throw new Error('Email or password is incorrect.');
  setCurrentAccount(account.id,store);
  return {id:account.id,email:account.email,nickname:account.nickname};
}

export function updateLocalAccount(id,changes,store=localStorage){
  const accounts=read(store,ACCOUNTS,[]);
  const old=accounts.find(account=>account.id===id);
  if(!old)throw new Error('Account not found.');
  const email=normalizeEmail(changes.email??old.email);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Enter a valid email address.');
  if(accounts.some(account=>account.id!==id&&account.email===email))throw new Error('An account with this email already exists.');
  const nickname=String(changes.nickname??old.nickname).trim();
  if(!nickname)throw new Error('Nickname is required.');
  store.setItem(ACCOUNTS,JSON.stringify(accounts.map(account=>account.id===id?{...account,email,nickname}:account)));
  return {id,email,nickname};
}

export function getWorkspace(id,store=localStorage){return id?read(store,workspaceKey(id),null):null}
export function saveWorkspace(id,data,store=localStorage){if(!id)throw new Error('Sign in first.');store.setItem(workspaceKey(id),JSON.stringify(data))}
export function isLegacyOwner(id,store=localStorage){return store.getItem(MIGRATED)===id}
