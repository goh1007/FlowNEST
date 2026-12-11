import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {seed} from './model.js';

test('focus page renders idle, active and break states after moving mode controls to the header',async()=>{
 const source=readFileSync('src/main.jsx','utf8').replace(/createRoot\(document.getElementById\('root'\)\).render\(<Root\/>\);/,'export {App};');
 const result=await build({stdin:{contents:source,resolveDir:process.cwd()+'/src',loader:'jsx'},bundle:true,write:false,platform:'node',format:'cjs',loader:{'.css':'empty'},external:['react','react-dom','react-dom/*'],logOverride:{'duplicate-object-key':'silent'},define:{'import.meta.env.PROD':'false'}});
 const module={exports:{}};

 const previous={localStorage:globalThis.localStorage,location:globalThis.location,window:globalThis.window};
 try{
  globalThis.location={hash:'#focus',protocol:'file:'};globalThis.window={};
 new Function('require','module','exports',result.outputFiles[0].text)(createRequire(import.meta.url),module,module.exports);
  for(const state of ['idle','active','break']){
   const data=seed();
   if(state==='active')data.active={started:Date.now(),paused:false,task:'t1',mode:'countdown',minutes:25};
   if(state==='break')data.break={started:Date.now(),accumulated:0,paused:false,duration:300000};
   globalThis.localStorage={getItem:key=>key==='flownest.workspace.test'?JSON.stringify(data):null};
   const html=renderToStaticMarkup(React.createElement(module.exports.App,{account:{id:'test'},onSignOut(){},onAccountChange(){}}));
   assert.match(html,/focus-mode/);assert.match(html,/clock-display/);
  }
 }finally{Object.assign(globalThis,previous)}
});
