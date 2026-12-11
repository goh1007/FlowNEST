import React,{useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {ArrowUpRight,Download,Eye,FileText,Link2,MoreHorizontal,X} from 'lucide-react';
import {getLocalFile,previewKind} from './fileStorage';
import {getLocaleLanguage} from './locale';
import {translateLiteral} from './uiTranslation';

const host=url=>{try{return new URL(url).hostname}catch{return url}};

export default function ResourceEntry({resource,stepTitle,onEdit,onDelete}){
  const language=getLocaleLanguage();
  const tr=(en,zh)=>language==='zh'?zh:en;
  const localError=(message,fallback)=>{const translated=translateLiteral(message||'',language);return language==='zh'&&translated===message?fallback:translated||fallback};
  const [error,setError]=useState('');
  const [preview,setPreview]=useState(null);
  const [loading,setLoading]=useState(false);
  const [menuOpen,setMenuOpen]=useState(false);
  const [editOpen,setEditOpen]=useState(false);
  const [confirmDelete,setConfirmDelete]=useState(false);
  const [title,setTitle]=useState(resource.title);
  const [note,setNote]=useState(resource.note||'');
  const [deleting,setDeleting]=useState(false);
  const rowRef=useRef(null);
  const description=resource.fileId?tr('Local file · ','本地文件 · ')+resource.filename:host(resource.url);
  const content=<><span className="resource-icon">{resource.fileId?<FileText size={16}/>:<Link2 size={16}/>}</span><span className="resource-copy" data-user-content><strong>{resource.title}</strong><small>{description}{stepTitle?' · '+stepTitle:''}</small>{resource.note?<span className="resource-note">{resource.note}</span>:null}</span>{resource.fileId?<Eye size={16}/>:<ArrowUpRight size={15}/>}</>;

  useEffect(()=>()=>{if(preview?.url)URL.revokeObjectURL(preview.url)},[preview]);
  useEffect(()=>{if(!menuOpen)return;const close=event=>{if(!rowRef.current?.contains(event.target))setMenuOpen(false)};document.addEventListener('pointerdown',close);return()=>document.removeEventListener('pointerdown',close)},[menuOpen]);

  async function openPreview(){
    setLoading(true);
    try{
      const stored=await getLocalFile(resource.fileId);
      if(!stored)throw new Error('Local file not found. It may not have been included in the imported backup.');
      const kind=previewKind(stored.name,stored.type||'');
      let value='';
      if(kind==='docx'){
        const mammoth=await import('mammoth/mammoth.browser.js');
        value=(await mammoth.extractRawText({arrayBuffer:await stored.file.arrayBuffer()})).value;
      }else if(kind==='text')value=await stored.file.text();
      const url=kind==='pdf'||kind==='image'?URL.createObjectURL(stored.file):null;
      setPreview({kind,url,value,file:stored.file,name:stored.name});
      setError('');
    }catch(cause){setError(localError(cause.message,tr('Could not read the file.','无法读取文件。')))}
    finally{setLoading(false)}
  }

  function downloadFile(){
    const url=URL.createObjectURL(preview.file);
    const link=document.createElement('a');
    link.href=url;
    link.download=preview.name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }

  function saveEdit(event){
    event.preventDefault();
    if(!title.trim())return;
    onEdit(resource.id,{title:title.trim(),note:note.trim()});
    setEditOpen(false);
  }

  async function deleteEntry(){
    setDeleting(true);
    try{await onDelete(resource.id);setConfirmDelete(false)}
    catch(cause){setError(localError(cause.message,tr('Could not delete the resource.','无法删除资料。')));setConfirmDelete(false)}
    finally{setDeleting(false)}
  }

  return <>
    <div className="resource-row" ref={rowRef}>
      {resource.fileId?<button className="resource-entry" onClick={openPreview} disabled={loading} title="Preview local file">{content}</button>:<a className="resource-entry" href={resource.url} target="_blank" rel="noreferrer">{content}</a>}
      {onEdit&&onDelete?<div className="resource-actions"><button className="resource-more" aria-label={tr(resource.title+' actions',resource.title+' 操作')} title="Edit note or remove resource" onClick={()=>setMenuOpen(value=>!value)}><MoreHorizontal size={18}/></button>{menuOpen?<div className="menu-pop resource-menu"><button onClick={()=>{setTitle(resource.title);setNote(resource.note||'');setEditOpen(true);setMenuOpen(false)}}>Edit name and note</button><button onClick={()=>{setConfirmDelete(true);setMenuOpen(false)}}>Delete resource</button></div>:null}</div>:null}
    </div>
    {error?<p className="resource-error" role="alert">{error}</p>:null}
    {editOpen?createPortal(<div className="overlay resource-dialog-overlay" onMouseDown={event=>{if(event.target===event.currentTarget)setEditOpen(false)}}><form className="dialog" role="dialog" aria-modal="true" aria-label={tr('Edit '+resource.title,'编辑 '+resource.title)} onSubmit={saveEdit}><div className="dialog-head"><h2>Edit resource</h2><button type="button" className="icon-action" aria-label="Close" onClick={()=>setEditOpen(false)}><X size={20}/></button></div><label>Resource name<input value={title} onChange={event=>setTitle(event.target.value)} required maxLength="160"/></label><label>Usage note (optional)<textarea value={note} onChange={event=>setNote(event.target.value)} rows={4} maxLength="1000" placeholder="For example: Review the method on page 3 when writing the literature review."/></label><div className="dialog-actions"><button type="button" className="outline-button" onClick={()=>setEditOpen(false)}>Cancel</button><button className="green-button">Save</button></div></form></div>,document.body):null}
    {confirmDelete?createPortal(<div className="overlay resource-dialog-overlay"><section className="dialog" role="alertdialog" aria-modal="true" aria-label="Delete resource"><div className="dialog-head"><h2>Delete resource?</h2></div><p>{tr(`Remove “${resource.title}” from this task.`,`从此任务移除“${resource.title}”。`)} {resource.fileId?'The copy saved in FlowNEST will also be removed. The original file on your computer will not be affected.':''}</p><div className="dialog-actions"><button className="outline-button" onClick={()=>setConfirmDelete(false)} disabled={deleting}>Cancel</button><button className="green-button" onClick={deleteEntry} disabled={deleting}>{deleting?'Deleting…':'Delete'}</button></div></section></div>,document.body):null}
    {preview?createPortal(<div className="overlay file-preview-overlay" onMouseDown={event=>{if(event.target===event.currentTarget)setPreview(null)}}>
      <section className="file-preview-dialog" role="dialog" aria-modal="true" aria-label={tr('Preview '+preview.name,'预览 '+preview.name)}>
        <header><h2 data-user-content title={preview.name}>{preview.name}</h2><button className="close-button" onClick={()=>setPreview(null)} aria-label="Close preview"><X size={20}/></button></header>
        {resource.note?<p className="file-preview-note" data-user-content>{resource.note}</p>:null}
        <div className={'file-preview-body '+(['docx','text'].includes(preview.kind)?'text-preview':'')}>
          {preview.kind==='image'?<img src={preview.url} alt={preview.name}/>:null}
          {preview.kind==='pdf'?<iframe src={preview.url} title={preview.name}/>:null}
          {preview.kind==='docx'||preview.kind==='text'?<><small>{preview.kind==='docx'?'Text preview. Formatting may differ from the original document.':''}</small><pre data-user-content>{preview.value||translateLiteral('No readable text found in this file.',language)}</pre></>:null}
          {preview.kind==='unsupported'?<p>Preview is not available for this file type. Download a copy to open it in another app.</p>:null}
        </div>
        <footer><button className="secondary-button" onClick={downloadFile}><Download size={16}/> Download a copy</button></footer>
      </section>
    </div>,document.body):null}
  </>;
}
