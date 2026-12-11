import React,{useState} from 'react';
import {saveLocalFile,validateFile} from './fileStorage';
import {getLocaleLanguage} from './locale';
import {translateLiteral} from './uiTranslation';

export default function AddResourceForm({stepId,onSave,onCancel}){
  const language=getLocaleLanguage();
  const [mode,setMode]=useState('file');
  const [file,setFile]=useState(null);
  const [title,setTitle]=useState('');
  const [note,setNote]=useState('');
  const [url,setUrl]=useState('');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(event){
    event.preventDefault();
    if(busy)return;
    setBusy(true);
    setError('');
    try{
      const id=crypto.randomUUID();
      if(mode==='file'){
        if(!file)throw new Error('Choose a file.');
        const problem=validateFile(file);
        if(problem)throw new Error(problem);
        await saveLocalFile(file,id);
        onSave({id,title:title.trim()||file.name,note:note.trim(),fileId:id,filename:file.name,step:stepId||null});
      }else{
        const parsed=new URL(url.trim());
        if(!['http:','https:'].includes(parsed.protocol))throw new Error('Enter a valid HTTP or HTTPS link.');
        if(!title.trim())throw new Error('Enter a resource name.');
        onSave({id,title:title.trim(),note:note.trim(),url:parsed.href,step:stepId||null});
      }
    }catch(cause){const message=cause instanceof TypeError?'Enter a valid web link.':cause.message||'Could not save the resource.';const translated=translateLiteral(message,language);setError(language==='zh'&&translated===message?'无法保存资料。':translated)}
    finally{setBusy(false)}
  }
  return <form onSubmit={submit}>
    <div className="resource-tabs" role="tablist" aria-label="Resource type"><button type="button" role="tab" aria-selected={mode==='file'} className={mode==='file'?'active':''} onClick={()=>{setMode('file');setError('')}}>Local file</button><button type="button" role="tab" aria-selected={mode==='link'} className={mode==='link'?'active':''} onClick={()=>{setMode('link');setError('')}}>Web link</button></div>
    {mode==='file'?<><label>Choose a file<span className="file-picker"><span className="file-picker-button">{file?file.name:language==='zh'?'选择文件':'Choose file'}</span>{!file?<span className="file-picker-empty">{language==='zh'?'未选择任何文件':'No file selected'}</span>:null}<input aria-label={language==='zh'?'选择文件':'Choose file'} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.txt,.md,.rtf,.csv,.xlsx,.pptx" required onChange={event=>{const chosen=event.target.files?.[0]||null;if(chosen&&(!title||title===file?.name))setTitle(chosen.name);setFile(chosen);setError(chosen?validateFile(chosen):'')}}/></span></label><p className="empty-hint">Supports common documents, images, and spreadsheets up to 25 MB per file. Files stay on this device.</p></>:<label>Web or cloud file URL<input type="url" value={url} onChange={event=>setUrl(event.target.value)} required placeholder="https://…"/></label>}
    <label>Resource name<input value={title} onChange={event=>setTitle(event.target.value)} required maxLength="160" placeholder={mode==='file'?'Use file name by default':'Enter a resource name'}/></label>
    <label>Usage note (optional)<textarea value={note} onChange={event=>setNote(event.target.value)} rows={3} maxLength="1000" placeholder="For example: Review the method on page 3 when writing the literature review."/></label>
    {error?<p className="resource-error" role="alert">{error}</p>:null}
    <div className="dialog-actions"><button type="button" className="outline-button" onClick={onCancel}>Cancel</button><button className="green-button" disabled={busy}>{busy?'Saving…':'Add'}</button></div>
  </form>;
}
