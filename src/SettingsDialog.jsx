import React,{useState} from 'react';
import {UserRound,Bell,Palette,Languages,Info} from 'lucide-react';
import {t} from './strings';
import {updateLocalAccount} from './accountStore';

const accents=[['Green','#237A50'],['Blue','#315EAA'],['Pink','#D98FA3'],['Purple','#7654A3'],['Amber','#9A5B18']];
const sections=[['account',UserRound],['reminders',Bell],['appearance',Palette],['language',Languages],['about',Info]];

export default function SettingsDialog({account,settings,onAccountChange,onSettingsChange,onSignOut}){
  const [section,setSection]=useState('account');
  const [editing,setEditing]=useState(false);
  const [error,setError]=useState('');
  const language=settings.language||'en';
  const label=key=>t(language,key);
  const change=(name,value)=>onSettingsChange({...settings,[name]:value});
  function saveProfile(event){event.preventDefault();try{const form=new FormData(event.currentTarget);onAccountChange(updateLocalAccount(account.id,{nickname:form.get('nickname'),email:form.get('email')}));setEditing(false);setError('')}catch(problem){setError(problem.message)}}
  return <section className="settings-dialog settings-page" aria-label={label('accountSettings')}>
    <aside className="settings-nav"><h2>{label('accountSettings')}</h2>{sections.map(([id,Icon])=><button key={id} className={section===id?'active':''} onClick={()=>{setSection(id);setEditing(false);setError('')}}><Icon size={18}/>{label(id)}</button>)}</aside>
    <div className="settings-content">
      {section==='account'?<div className="settings-account"><div className="settings-avatar">{account.nickname?.slice(0,1).toUpperCase()}</div><h1>{account.nickname}</h1><p>{account.email}</p><small>{label('localNotice')}</small>{editing?<form onSubmit={saveProfile}><label>{label('nickname')}<input name="nickname" required defaultValue={account.nickname}/></label><label>{label('email')}<input name="email" type="email" required defaultValue={account.email}/></label>{error?<p className="auth-error">{error}</p>:null}<div className="settings-actions"><button type="button" className="outline-button" onClick={()=>setEditing(false)}>{label('cancel')}</button><button className="green-button">{label('save')}</button></div></form>:<><button className="green-button" onClick={()=>setEditing(true)}>{label('editProfile')}</button><button className="outline-button" onClick={onSignOut}>{label('signOut')}</button></>}</div>:null}
      {section==='reminders'?<div className="settings-section"><h2>{label('reminders')}</h2><label className="settings-row"><span>{label('taskDue')}</span><input type="checkbox" checked={settings.taskNotifications!==false} onChange={event=>change('taskNotifications',event.target.checked)}/></label><label className="settings-row"><span>{label('focusNotices')}</span><input type="checkbox" checked={settings.focusNotifications!==false} onChange={event=>change('focusNotifications',event.target.checked)}/></label><label className="settings-row"><span>{label('sounds')}</span><input type="checkbox" checked={settings.soundEnabled!==false} onChange={event=>change('soundEnabled',event.target.checked)}/></label><label className="settings-row"><span>{label('volume')}</span><input type="range" min="0" max="100" value={settings.soundVolume??70} onChange={event=>change('soundVolume',Number(event.target.value))}/></label></div>:null}
      {section==='appearance'?<div className="settings-section"><h2>{label('appearance')}</h2><h3>{label('theme')}</h3><div className="settings-choice">{['light','dark'].map(mode=><button key={mode} className={(settings.theme||'light')===mode?'selected':''} onClick={()=>change('theme',mode)}>{label(mode)}</button>)}</div><h3>{label('accent')}</h3><div className="settings-accents">{accents.map(([name,color])=><button key={color} className={(settings.accent||'#237A50').toLowerCase()===color.toLowerCase()?'selected':''} onClick={()=>change('accent',color)} title={name} aria-label={name} style={{'--swatch':color}}><span/></button>)}</div></div>:null}
      {section==='language'?<div className="settings-section"><h2>{label('language')}</h2><div className="settings-choice">{[['en','English'],['zh','中文']].map(([code,name])=><button key={code} className={language===code?'selected':''} onClick={()=>change('language',code)}>{name}</button>)}</div></div>:null}
      {section==='about'?<div className="settings-section"><h2>{label('about')}</h2><p>FlowNEST 0.1.0</p><p>{label('aboutText')}</p></div>:null}
    </div>
  </section>;
}
