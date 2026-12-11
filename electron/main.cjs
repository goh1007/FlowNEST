const {app,BrowserWindow,Tray,Menu,Notification,ipcMain,nativeTheme}=require('electron');
const path=require('node:path');
const fs=require('node:fs');

let window;
let tray;
let widget;
let quitting=false;
let reminderTimers=[];
let uiLanguage='en';
let uiTheme='light';
let overlayOpen=false;

if(process.env.FLOWNEST_TEST_USER_DATA)app.setPath('userData',process.env.FLOWNEST_TEST_USER_DATA);
app.setAppUserModelId('FlowNEST');
nativeTheme.themeSource='light';

function showWindow(){
  if(!window)return;
  window.show();
  if(window.isMinimized())window.restore();
  window.focus();
}

function updateTrayMenu(){
  tray?.setContextMenu(Menu.buildFromTemplate([
    {label:uiLanguage==='zh'?'打开 FlowNEST':'Open FlowNEST',click:showWindow},
    {type:'separator'},
    {label:uiLanguage==='zh'?'退出':'Quit',click:()=>{quitting=true;app.quit()}}
  ]));
}

function createWidget(){
  if(widget){widget.show();widget.focus();return}
  const boundsFile=path.join(app.getPath('userData'),'widget-bounds.json');
  let bounds={width:300,height:340};
  try{const saved=JSON.parse(fs.readFileSync(boundsFile,'utf8'));if(saved.width>=220&&saved.height>=180)bounds={...saved,height:Math.max(240,saved.height)}}catch{}
  widget=new BrowserWindow({
    ...bounds,minWidth:220,minHeight:240,frame:false,resizable:true,alwaysOnTop:true,
    backgroundColor:'#ffffff',icon:path.join(__dirname,'icon.png'),
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}
  });
  widget.loadFile(path.join(__dirname,'../dist/index.html'),{hash:'widget'});
  widget.on('close',()=>{try{fs.writeFileSync(boundsFile,JSON.stringify(widget.getBounds()))}catch{}});
  widget.on('closed',()=>{widget=null});
}

function createWindow(){
  window=new BrowserWindow({
    width:1280,height:820,minWidth:900,minHeight:600,
    title:'FlowNEST',icon:path.join(__dirname,'icon.png'),
    backgroundColor:'#ffffff',
    titleBarStyle:'hidden',
    titleBarOverlay:{color:'#ffffff',symbolColor:'#171b18',height:28},
    webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}
  });
  window.setMenuBarVisibility(false);
  window.loadFile(path.join(__dirname,'../dist/index.html'));
  window.on('close',event=>{if(!quitting){event.preventDefault();window.hide()}});
  window.on('closed',()=>{window=null});
}

app.whenReady().then(()=>{
  createWindow();
  tray=new Tray(path.join(__dirname,'icon.png'));
  tray.setToolTip('FlowNEST');
  updateTrayMenu();
  tray.on('click',showWindow);
  ipcMain.on('set-language',(_event,language)=>{uiLanguage=language==='zh'?'zh':'en';updateTrayMenu()});
  ipcMain.on('focus-complete-notification',(_event,language)=>{
    if(!Notification.isSupported())return;
    const chinese=(language||uiLanguage)==='zh';
    const notice=new Notification({title:chinese?'FlowNEST 专注结束':'FlowNEST session ended',body:chinese?'打开 FlowNEST，记录这次做了什么。':'Open FlowNEST to record what you worked on.',silent:true});
    notice.on('click',showWindow);
    notice.show();
  });
  ipcMain.on('break-complete-notification',(_event,language)=>{
    if(!Notification.isSupported())return;
    const chinese=(language||uiLanguage)==='zh';
    const notice=new Notification({title:chinese?'FlowNEST 休息结束':'FlowNEST break ended',body:chinese?'准备好继续了吗？':'Ready to continue?',silent:true});
    notice.on('click',showWindow);notice.show();
  });
  ipcMain.on('set-theme',(_event,theme)=>{
    const dark=theme==='dark';
    uiTheme=dark?'dark':'light';
    nativeTheme.themeSource=dark?'dark':'light';
    const background=overlayOpen?(dark?'#151716':'#b8b8b8'):(dark?'#1e201f':'#ffffff');
    window?.setBackgroundColor(background);
    window?.setTitleBarOverlay({color:background,symbolColor:dark?'#f1f4f1':'#171b18',height:28});
  });
  ipcMain.on('set-overlay',(_event,open)=>{
    overlayOpen=!!open;
    const background=overlayOpen?(uiTheme==='dark'?'#151716':'#b8b8b8'):(uiTheme==='dark'?'#1e201f':'#ffffff');
    window?.setBackgroundColor(background);
    window?.setTitleBarOverlay({color:background,symbolColor:uiTheme==='dark'?'#f1f4f1':'#171b18',height:28});
  });
  ipcMain.on('open-widget',createWidget);
  ipcMain.on('close-widget',()=>widget?.close());
  ipcMain.on('widget-opacity',(_event,value)=>{if(widget)widget.setOpacity(Math.max(.3,Math.min(1,Number(value)||1)))});
  ipcMain.on('show-main',showWindow);
  ipcMain.on('sync-reminders',(_event,payload)=>{
    for(const timer of reminderTimers)clearTimeout(timer);
    reminderTimers=[];
    if(!payload?.enabled||!Array.isArray(payload.reminders))return;
    for(const reminder of payload.reminders){
      const delay=reminder.at-Date.now();
      if(delay<=0)continue;
      const schedule=()=>{
        const remaining=reminder.at-Date.now();
        if(remaining>2147483647){reminderTimers.push(setTimeout(schedule,2147483647));return}
        reminderTimers.push(setTimeout(()=>{
          if(!Notification.isSupported())return;
          const chinese=payload.language==='zh';
          const project=reminder.kind==='project';
          const notice=new Notification({title:chinese?(project?'项目截止提醒':'任务截止提醒'):(project?'Project due reminder':'Task due reminder'),body:reminder.title,silent:true});
          notice.on('click',()=>{showWindow();window?.webContents.send(project?'open-project':'open-task',project?reminder.projectId:reminder.taskId)});
          notice.show();
          window?.webContents.send('play-sound','task-due');
        },Math.max(0,remaining)));
      };
      schedule();
    }
  });
});

app.on('window-all-closed',()=>{});
app.on('before-quit',()=>{quitting=true});
