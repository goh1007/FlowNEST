const copy={
  edit:['Edit','编辑'],add:['Add','添加'],
  stopChoose:['Choose a Task to leave a stop point.','选择任务后才能记录停点。'],
  stopResource:['Resource: ','关联资料：'],stopHint:['Leave a short cue for where to resume.','留一句回来时能看懂的线索。'],
  stopEdit:['Edit stop point','修改停点'],stopRecord:['+ Record stop point','＋ 记录停点'],
  stopLabel:['Stop point','停点'],stopPlaceholder:['Where did you stop? What should you look at when you return?','停在哪里？回来时先看什么？'],
  stopRelated:['Related resource','关联资料'],stopNoResource:['No linked resource','不关联资料'],stopSave:['Save','保存'],
  'Stop point':['Stop point','停点'],
  settings:['Settings','设置'],accountSettings:['Account & Settings','账户与设置'],account:['Account','账户'],reminders:['Reminders & notifications','提醒与通知'],appearance:['Appearance','外观'],language:['Language','语言'],about:['About','关于'],
  projects:['Projects','项目'],focus:['Focus timer','专注计时'],recovery:['Recovery','恢复线索'],trash:['Trash','回收站'],unassigned:['Unassigned','无归属'],
  newProject:['New project','新建项目'],searchProjects:['Search projects or tasks','搜索项目或任务'],quickFocus:['Quick start focus','快速开始专注'],
  editProfile:['Edit profile','修改个人信息'],signOut:['Sign out','退出登录'],nickname:['Nickname','昵称'],email:['Email','邮箱'],save:['Save','保存'],cancel:['Cancel','取消'],
  taskDue:['Task and project due reminders','任务和项目截止提醒'],focusNotices:['Focus and break notifications','专注与休息通知'],sounds:['Play sounds','播放提示音'],volume:['Volume','音量'],
  light:['Light','浅色'],dark:['Dark','深色'],theme:['Theme','主题'],accent:['Accent color','强调色'],
  localNotice:['Local prototype account. Cloud sync is not available yet.','本地原型账户，暂不支持云端同步。'],
  forgotNotice:['Password reset will be available when the account service is connected.','接入账号服务后才能重置密码。'],
  aboutText:['FlowNEST stores your work on this computer. Account sign-in is a local prototype; email delivery and cloud sync are not available yet.','FlowNEST 将工作数据保存在这台电脑。账户登录目前是本地原型，暂不支持邮件发送或云端同步。'],
};
export const t=(language,key)=>copy[key]?.[language==='zh'?1:0]??key;
