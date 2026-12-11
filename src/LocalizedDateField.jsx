import React,{useState} from 'react';
import {formatDateInput,formatDateTimeInput,parseDateInput,parseDateTimeInput} from './dateInput';

export default function LocalizedDateField({name,language,value='',dateTime=false}){
  const [text,setText]=useState(()=>dateTime?formatDateTimeInput(value,language):formatDateInput(value,language));
  const parsed=dateTime?parseDateTimeInput(text,language):parseDateInput(text,language);
  const invalid=!!text.trim()&&!parsed;
  const label=language==='zh'?'日期格式无效':'Enter a valid date and time';
  const accessibleName=dateTime?(language==='zh'?'提醒日期和时间':'Reminder date and time'):(language==='zh'?'截止日期':'Due date');
  const placeholder=dateTime?(language==='zh'?'YYYY/MM/DD HH:MM':'MM/DD/YYYY HH:MM'):(language==='zh'?'YYYY/MM/DD':'MM/DD/YYYY');
  return <>
    <input type="text" aria-label={accessibleName} aria-invalid={invalid||undefined} aria-describedby={invalid?`${name}-error`:undefined} name={dateTime?`${name}Text`:undefined} value={text} placeholder={placeholder} inputMode="numeric" autoComplete="off" onChange={event=>setText(event.target.value)}/>
    <input type="hidden" name={name} value={invalid?'':parsed||''}/>
    {invalid?<small id={`${name}-error`} className="localized-date-error" role="alert">{label}</small>:null}
  </>;
}
