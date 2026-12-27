'use strict';
const {BrowserWindow,app,ipcMain,safeStorage,screen}=require('electron');
const path=require('node:path');
const {createChat}=require('./chat-service');
const {petMenuPosition}=require('./interaction');
module.exports=function setupChat({fromManager,language,bounds,settings,icon}){
  let window,service,hidden=false;
  const chat=()=>service??=createChat(path.join(app.getPath('userData'),'chat.json'),safeStorage);
  const info=()=>({...chat().summary(),language:language()});
  const update=()=>window?.webContents.send('chat:state',info());
  function open(){
    if(hidden)return;
    if(window){window.show();window.focus();return;}
    const rect=bounds();
    const area=(rect?screen.getDisplayMatching(rect):screen.getPrimaryDisplay()).workArea;
    const size={width:Math.min(368,area.width),height:Math.min(492,area.height)};
    const position=rect?petMenuPosition(rect,area,size,true):{};
    const w=window=new BrowserWindow({...position,...size,frame:false,show:false,alwaysOnTop:true,
      skipTaskbar:true,icon,resizable:false,backgroundColor:'#fffaf7',
      webPreferences:{preload:path.join(__dirname,'chat-preload.js'),sandbox:true,contextIsolation:true,nodeIntegration:false,spellcheck:false}});
    w.webContents.setWindowOpenHandler(()=>({action:'deny'}));
    w.webContents.on('will-navigate',e=>e.preventDefault());
    w.on('focus',()=>w.setAlwaysOnTop(true));
    w.once('ready-to-show',()=>{if(window===w&&!hidden)w.show();});
    w.on('closed',()=>{if(window===w){window=null;chat().cancel();}});
    w.loadFile(path.join(__dirname,'chat.html'));
  }
  function fromChat(event){
    if(!window||event.sender!==window.webContents)throw Error('Invalid chat sender');
  }
  ipcMain.handle('manager:ai',async(event,action,input)=>{
    fromManager(event);
    try{
      if(action==='read')return info();
      if(action==='test'){await chat().test(input);return {ok:true};}
      if(action==='open'){open();return {ok:true};}
      if(action==='save'||action==='remove'){
        await chat().save(action==='remove'?null:input);
        window?.webContents.send('chat:reset');
        update();return info();
      }
      return {error:'setup'};
    }catch(e){return {error:e.reason||(action==='test'?'network':'storage')};}
  });
  ipcMain.handle('chat:read',event=>{
    fromChat(event);return {...info(),messages:chat().history()};
  });
  ipcMain.handle('chat:send',async(event,text,id)=>{
    fromChat(event);
    try{
      await chat().send(text,language(),part=>{
        if(event.sender===window?.webContents)event.sender.send('chat:delta',id,part);
      });
      return {ok:true};
    }catch(e){return {error:e.reason||'network'};}
  });
  ipcMain.on('chat:command',(event,action)=>{
    fromChat(event);
    if(action==='stop')chat().cancel();
    if(action==='clear')chat().clear();
    if(action==='settings'){
      window.setAlwaysOnTop(false);
      settings();
    }
    if(action==='close')window.close();
  });
  return {open,update,stopTest:()=>service?.stopTest(),visibility(value){
    hidden=!value;
    if(!value)window?.hide();else window?.showInactive();
  }};
};
