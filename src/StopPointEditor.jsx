import React,{useEffect,useState} from 'react';
import {currentStopPoint} from './model';
import {t} from './strings';

export default function StopPointEditor({task,onSave,readOnly=false,compact=false,headerTitle=false,headerText='Stop point',subtitle=null,language='en'}){
  const current=currentStopPoint(task);
  const [editing,setEditing]=useState(false);
  const [text,setText]=useState('');
  const [resourceId,setResourceId]=useState('');
  useEffect(()=>{setEditing(false);setText(current?.text||'');setResourceId(current?.resourceId||'')},[task?.id,current?.date]);
  if(!task)return <p className="empty-hint">{t(language,'stopChoose')}</p>;
  const resource=task.resources.find(item=>item.id===current?.resourceId);
  const startEditing=()=>{setText(current?.text||'');setResourceId(current?.resourceId||'');setEditing(true)};
  return <div className={'stop-point '+(compact?'compact':'')}>
    {headerTitle?<div className="block-title"><h3>{headerText}</h3>{!readOnly&&!editing?<button type="button" className="icon-text stop-point-edit" onClick={startEditing}>{t(language,current?'edit':'add')}</button>:null}</div>:null}
    {headerTitle&&subtitle?<p className="stop-point-context" data-user-content>{subtitle}</p>:null}
    {current&&!editing?<div className="stop-point-content"><p>{current.text}</p>{resource?<small>{t(language,'stopResource')}{resource.title}</small>:null}</div>:!editing?<p className="empty-hint">{t(language,'stopHint')}</p>:null}
    {!headerTitle&&!readOnly&&!editing?<button type="button" className="stop-point-edit" onClick={startEditing}>{t(language,current?'stopEdit':'stopRecord')}</button>:null}
    {!readOnly&&editing?<form className="stop-point-form" onSubmit={event=>{event.preventDefault();if(!text.trim())return;onSave(task.id,text,resourceId||null);setEditing(false)}}>
      <textarea autoFocus aria-label={t(language,'stopLabel')} maxLength="300" rows={compact?2:3} placeholder={t(language,'stopPlaceholder')} value={text} onChange={event=>setText(event.target.value)}/>
      {task.resources.length?<select aria-label={t(language,'stopRelated')} value={resourceId} onChange={event=>setResourceId(event.target.value)}><option value="">{t(language,'stopNoResource')}</option>{task.resources.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select>:null}
      <div className="stop-point-actions"><button type="button" onClick={()=>setEditing(false)}>{t(language,'cancel')}</button><button type="submit" className="green-button" disabled={!text.trim()}>{t(language,'stopSave')}</button></div>
    </form>:null}
  </div>;
}
