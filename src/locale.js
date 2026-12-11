let language='en';
export function setLocaleLanguage(value){language=value==='zh'?'zh':'en'}
export function getLocaleLanguage(){return language}
export const formatDateTime=value=>value?new Intl.DateTimeFormat(language==='zh'?'zh-CN':'en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(value):'';
export const formatDueDate=(value,locale=language)=>{if(!value)return '';const [year,month,day]=value.split('-').map(Number);const date=new Date(year,month-1,day);if(locale==='zh')return `${month}月${day}日`;return new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric'}).format(date)};
export const formatMinutes=value=>Math.max(1,Math.round((value||0)/60000))+(language==='zh'?' 分钟':' min');
export const formatProgress=(done,total)=>language==='zh'?`已完成 ${done}/${total} 步`:`Completed ${done} of ${total} steps`;
