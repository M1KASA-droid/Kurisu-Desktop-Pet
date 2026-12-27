// Real pet renderer, with no synthetic motion between pressing and inspecting the menu.
const {app,BrowserWindow,Tray,globalShortcut,powerMonitor}=require('electron');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'kurisu-menu-'));
process.env.DESKTOP_PET_DATA_DIR=profile;
Tray.prototype.setContextMenu=()=>{};
globalShortcut.register=()=>true;
powerMonitor.getSystemIdleTime=()=>0;
require('../src/chrome').startBridge=()=>{};
require('../src/fullscreen').watch=cb=>{cb(false);return ()=>{};};
let skipPaint=false;
app.on('browser-window-created',(_,win)=>{
  if(!skipPaint)return;
  // Simulate a hidden transparent window whose first frame is delayed.
  const emit=win.emit;
  win.emit=function(name,...args){
    if(name==='ready-to-show')return false;
    return emit.call(this,name,...args);
  };
});
require('../src/main');
async function wait(fn){
  for(let i=0;i<100;i++){const v=await fn();if(v)return v;await delay(24);}
  throw Error('Timeout '+fn);
}
app.whenReady().then(async()=>{
  const pet=await wait(()=>BrowserWindow.getAllWindows().find(w=>w.isVisible()&&w.webContents.getURL().endsWith('/pet.html')));
  const run=s=>pet.webContents.executeJavaScript(s);
  await wait(()=>run('!!player && !!hitPixels'));
  const point=await run('(()=>{for(let y=10;y<innerHeight;y+=5){const x=Math.floor(innerWidth/2);if(isVisiblePixel({clientX:x,clientY:y}))return {x,y:y+15};}})()');
  for(const mode of ['normal','delayed','repeat']){
    skipPaint=mode==='delayed';
    for(const type of ['mouseDown','mouseUp'])pet.webContents.sendInputEvent({...point,type,button:'right',clickCount:1});
    const popup=await wait(()=>BrowserWindow.getAllWindows().find(w=>w!==pet&&w.webContents.getURL().includes('pet-menu.html')));
    await wait(()=>popup.isVisible());
    await delay(400);
    assert(await popup.webContents.executeJavaScript("document.querySelectorAll('main button:not([hidden])').length===6 && getComputedStyle(document.querySelector('#close')).opacity==='1'"));
    const pixels=(await popup.webContents.capturePage()).toBitmap();
    assert(pixels.filter((v,i)=>i%4===3&&v>200).length>pixels.length/10);
    await popup.webContents.executeJavaScript("api.chooseMenu('dismiss')").catch(()=>{});
    await wait(()=>popup.isDestroyed());
    assert(await run('!active'));
    fs.writeSync(1,'PASS '+mode+'\n');
  }
  app.quit();
}).catch(e=>{try{fs.writeSync(2,String(e.stack)+'\n');}finally{app.exit(1);}});
