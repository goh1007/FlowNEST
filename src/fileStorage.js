const DB_NAME='flownest-files-v1';
const MAX_BYTES=25*1024*1024;
const ALLOWED=/\.(pdf|doc|docx|jpg|jpeg|png|webp|txt|md|rtf|csv|xlsx|pptx)$/i;
let currentAccount=null;
let legacyOwner=false;
export const scopedFileKey=(accountId,id)=>`${accountId}:${id}`;
export function setFileAccount(accountId,ownsLegacy=false){currentAccount=accountId;legacyOwner=ownsLegacy}
function requireAccount(){if(!currentAccount)throw new Error('Sign in before accessing local files.');return currentAccount}

export function validateFile(file){
  if(file.size>MAX_BYTES)return 'Files must be 25 MB or smaller.';
  if(!ALLOWED.test(file.name||''))return 'This file type is not supported.';
  return null;
}

export function previewKind(name='',type=''){
  if(type==='application/pdf'||/\.pdf$/i.test(name))return 'pdf';
  if(type.startsWith('image/')||/\.(jpe?g|png|webp)$/i.test(name))return 'image';
  if(/\.docx$/i.test(name))return 'docx';
  if(type.startsWith('text/')||/\.(txt|md|csv)$/i.test(name))return 'text';
  return 'unsupported';
}

function openDatabase(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB_NAME,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('files',{keyPath:'id'});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}

async function fileOperation(mode,perform){
  const db=await openDatabase();
  return new Promise((resolve,reject)=>{
    const transaction=db.transaction('files',mode);
    const request=perform(transaction.objectStore('files'));
    let result;
    request.onsuccess=()=>{result=request.result};
    transaction.oncomplete=()=>{db.close();resolve(result)};
    transaction.onerror=()=>{db.close();reject(transaction.error)};
    transaction.onabort=()=>{db.close();reject(transaction.error)};
  });
}

export async function saveLocalFile(file,id=crypto.randomUUID()){
  const error=validateFile(file);
  if(error)throw new Error(error);
  await fileOperation('readwrite',store=>store.put({id:scopedFileKey(requireAccount(),id),name:file.name,type:file.type,file}));
  return id;
}

export async function getLocalFile(id){
  const owned=await fileOperation('readonly',store=>store.get(scopedFileKey(requireAccount(),id)));
  if(owned||!legacyOwner)return owned;
  const old=await fileOperation('readonly',store=>store.get(id));
  if(!old)return undefined;
  await fileOperation('readwrite',store=>store.put({...old,id:scopedFileKey(currentAccount,id)}));
  return old;
}
export async function deleteLocalFile(id){
  await fileOperation('readwrite',store=>store.delete(scopedFileKey(requireAccount(),id)));
  if(legacyOwner)await fileOperation('readwrite',store=>store.delete(id));
}
export async function claimLegacyFiles(ids){
  if(!legacyOwner)return;
  for(const id of ids)await getLocalFile(id);
}

export async function fileToPortable(id,file){
  const bytes=new Uint8Array(await file.arrayBuffer());
  const parts=[];
  for(let start=0;start<bytes.length;start+=32768)parts.push(String.fromCharCode(...bytes.subarray(start,start+32768)));
  return {id,name:file.name,type:file.type,data:btoa(parts.join(''))};
}

export function portableToFile(portable){
  const binary=atob(portable.data);
  const bytes=Uint8Array.from(binary,character=>character.charCodeAt(0));
  return new File([bytes],portable.name,{type:portable.type||''});
}
