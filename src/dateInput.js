function validDate(year,month,day){
  const date=new Date(Date.UTC(year,month-1,day));
  return date.getUTCFullYear()===year&&date.getUTCMonth()===month-1&&date.getUTCDate()===day;
}

export function formatDateInput(value,language){
  const match=String(value||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!match)return '';
  return language==='zh'?`${match[1]}/${match[2]}/${match[3]}`:`${match[2]}/${match[3]}/${match[1]}`;
}

export function parseDateInput(value,language){
  const text=String(value||'').trim();
  if(!text)return '';
  let year,month,day;
  const iso=text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  const parts=text.match(/^(\d{1,4})[/.\-](\d{1,2})[/.\-](\d{1,4})$/);
  if(iso){[,year,month,day]=iso;year=Number(year);month=Number(month);day=Number(day)}
  else if(parts){
    const [,first,second,third]=parts;
    if(language==='zh'){year=Number(first);month=Number(second);day=Number(third)}
    else{month=Number(first);day=Number(second);year=Number(third)}
  }else return null;
  if(year<1000||year>9999||month<1||month>12||!validDate(year,month,day))return null;
  return `${String(year).padStart(4,'0')}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
}

export function formatDateTimeInput(value,language){
  const match=String(value||'').match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/);
  if(!match)return '';
  return `${formatDateInput(match[1],language)} ${match[2]}:${match[3]}`;
}

export function parseDateTimeInput(value,language){
  const text=String(value||'').trim();
  if(!text)return '';
  const match=text.match(/^(.+?)[ T,]+(\d{1,2}):(\d{2})$/);
  if(!match)return null;
  const date=parseDateInput(match[1],language);
  const hour=Number(match[2]),minute=Number(match[3]);
  if(!date||hour>23||minute>59)return null;
  return `${date}T${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`;
}
