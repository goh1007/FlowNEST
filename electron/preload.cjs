const {contextBridge,ipcRenderer}=require('electron');

if(location.hash!=='#widget')window.addEventListener('DOMContentLoaded',()=>document.documentElement.classList.add('desktop-window'));

contextBridge.exposeInMainWorld('flownestNative',{
  notifyFocusComplete:language=>ipcRenderer.send('focus-complete-notification',language),
  notifyBreakComplete:language=>ipcRenderer.send('break-complete-notification',language),
  setLanguage:language=>ipcRenderer.send('set-language',language),
  onPlaySound:handler=>{const listener=(_event,kind)=>handler(kind);ipcRenderer.on('play-sound',listener);return()=>ipcRenderer.removeListener('play-sound',listener)},
  setTheme:theme=>ipcRenderer.send('set-theme',theme),
  setOverlay:open=>ipcRenderer.send('set-overlay',!!open),
  syncReminders:(accountId,reminders,language,enabled)=>ipcRenderer.send('sync-reminders',{accountId,reminders,language,enabled}),
  onOpenTask:handler=>{const listener=(_event,taskId)=>handler(taskId);ipcRenderer.on('open-task',listener);return()=>ipcRenderer.removeListener('open-task',listener)}
  ,onOpenProject:handler=>{const listener=(_event,projectId)=>handler(projectId);ipcRenderer.on('open-project',listener);return()=>ipcRenderer.removeListener('open-project',listener)}
  ,openWidget:()=>ipcRenderer.send('open-widget')
  ,closeWidget:()=>ipcRenderer.send('close-widget')
  ,setWidgetOpacity:value=>ipcRenderer.send('widget-opacity',value)
  ,showMain:()=>ipcRenderer.send('show-main')
});
