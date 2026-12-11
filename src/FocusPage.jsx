import React from 'react';
import {Play,Pause,Check} from 'lucide-react';
import LinkPicker from './LinkPicker';
import FocusRecordItem from './FocusRecordItem';
import StopPointEditor from './StopPointEditor';
import {getLocaleLanguage} from './locale';

export default function FocusPage({data,active,focusMode,setFocusMode,focusLink,setFocusLink,clock,setMinutes,startFocus,pauseFocus,endFocus,endRest,pauseRest,resumeRest,onDraftChange,onOpenRecord,onStopPoint,stopTask,today,stats}){
  const rest=data.break;
  return <div className="focus-layout"><section className="focus-center">
    <div className="focus-target">{rest?<span>Take a break</span>:<LinkPicker projects={data.projects} tasks={data.tasks} value={active?{task:active.task,step:active.step}:focusLink} onChange={setFocusLink}/>}</div>
    <div className="clock-ring"><button className="clock-display" disabled={!!active||!!rest||focusMode!=='countdown'} title="Click to change duration" onClick={setMinutes}>{clock}</button></div>
    <div className="focus-controls">{rest?<><button className="outline-button" onClick={endRest}>End break</button><button className="green-button" onClick={rest.paused?resumeRest:pauseRest}>{rest.paused?<Play size={16}/>:<Pause size={16}/>} {rest.paused?'Resume':'Pause'}</button></>:active?<><button className="outline-button" onClick={endFocus}><Check size={16}/> End</button><button className="green-button" onClick={pauseFocus}>{active.paused?<Play size={16}/>:<Pause size={16}/>} {active.paused?'Resume':'Pause'}</button></>:<button className="green-button wide" onClick={startFocus}><Play size={16}/> Start</button>}</div>
    {active?.paused?<p className="focus-caption">Focus is paused. Paused time is not counted.</p>:null}
  </section><aside className="focus-side">{active?<div className="focus-draft"><h2>Session note</h2><p className="empty-hint">Optional notes for this session. They are saved with the focus record, separately from task notes.</p><textarea rows={6} aria-label="This session note" placeholder="What have you done so far?" value={active.note||''} onChange={event=>onDraftChange(event.target.value)}/><div className="focus-stop-point"><StopPointEditor task={stopTask} onSave={onStopPoint} compact headerTitle subtitle={stopTask?.title} language={getLocaleLanguage()}/></div></div>:<><h2>Overview</h2><div className="stats"><div><small>Sessions today</small><strong>{today.length}</strong></div><div><small>Focus time today</small><strong>{Math.round(today.reduce((sum,s)=>sum+s.duration,0)/60000)}<em> min</em></strong></div><div><small>Total sessions</small><strong>{stats.length}</strong></div><div><small>Total focus time</small><strong>{Math.round(stats.reduce((sum,s)=>sum+s.duration,0)/60000)}<em> min</em></strong></div></div><div className="block-title"><h2>Focus sessions</h2></div><div className="focus-records">{data.sessions.map(s=><FocusRecordItem key={s.id} session={s} tasks={data.tasks} onOpen={onOpenRecord}/>)}{!data.sessions.length?<p className="empty-hint">Your focus sessions will appear here after you finish one.</p>:null}</div></>}</aside></div>;
}
