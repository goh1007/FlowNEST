import React from 'react';
import {sessionLink} from './model';
import {Link2} from 'lucide-react';
import {formatDateTime as when,formatMinutes as minutes} from './locale';
import {getLocaleLanguage} from './locale';

export default function FocusRecordItem({session,tasks,onOpen}) {
  const language=getLocaleLanguage();
  const link=sessionLink({tasks},session);
  const label=[link.taskTitle,link.stepTitle].filter(Boolean).join(' / ')||(language==='zh'?'未关联任务':'No linked task');
  return <div className="focus-record-item">
    <button className="record-row" onClick={()=>onOpen(session)}>
      <small>{when(session.date)} · {minutes(session.duration)}</small>
      <strong><span data-user-content>{label}</span>{link.deleted?<small>{language==='zh'?'（已删除）':' (deleted)'}</small>:null}</strong>
    </button>
    <button className="record-link" title={session.task?'Change linked task or step':'Link to a task or step'} aria-label={language==='zh'?'关联专注记录：'+label:'Link focus session: '+label} onClick={()=>onOpen(session)}><Link2 size={18}/></button>
  </div>;
}
