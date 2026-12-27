const {contextBridge,ipcRenderer:ipc}=require('electron');
contextBridge.exposeInMainWorld('talk',{
  read:()=>ipc.invoke('chat:read'),
  send:(text,id)=>ipc.invoke('chat:send',text,id),
  command:name=>ipc.send('chat:command',name),
  onDelta:f=>ipc.on('chat:delta',(_,id,part)=>f(id,part)),
  onReset:f=>ipc.on('chat:reset',()=>f()),
  onState:f=>ipc.on('chat:state',(_,info)=>f(info))
});
