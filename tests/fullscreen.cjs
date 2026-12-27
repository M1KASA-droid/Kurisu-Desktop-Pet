const {app,BrowserWindow,globalShortcut,Tray,nativeImage,screen}=require('electron');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const {setTimeout:delay}=require('node:timers/promises');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'pet-screen-'));
process.env.DESKTOP_PET_DATA_DIR=root;
fs.mkdirSync(path.join(root,'assets'));
const file='fixture.png';
fs.writeFileSync(path.join(root,'assets',file),nativeImage.createFromBitmap(Buffer.alloc(64*64*4,255),{width:64,height:64}).toPNG());
fs.writeFileSync(path.join(root,'pets.json'),JSON.stringify([
  {id:'screen',name:'Test',asset:file,size:100,width:64,height:64,x:380,y:130,visible:true}
]));
let toggle,menu;
globalShortcut.register=(_,cb)=>{toggle=cb;return true;};
Tray.prototype.setContextMenu=m=>{menu=m;};
require('../src/chrome').startBridge=()=>{};
// Windows can deny foreground activation to unattended tests. Substitute
// only the foreground HWND, keeping the real Win32 geometry and event pipe.
const fixture=path.join(root,'window.txt');
const watcher=path.join(root,'Watch.exe');
const code=path.join(root,'Watch.cs');
fs.writeFileSync(fixture,'0');
fs.writeFileSync(code,fs.readFileSync(path.join(__dirname,'../tools/FullscreenWatch.cs'),'utf8')
  .replace('var hwnd=GetForegroundWindow();',
    'long value; long.TryParse(System.IO.File.ReadAllText(@"'+fixture+'"),out value);var hwnd=new IntPtr(value);'));
require('node:child_process').execFileSync(path.join(process.env.SystemRoot,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),
  ['/nologo','/out:'+watcher,code],{windowsHide:true});
const detector=require('../src/fullscreen');
const original=detector.watch;
detector.watch=callback=>original(callback,watcher);
function select(w){fs.writeFileSync(fixture,String(w.getNativeWindowHandle().readUInt32LE()));}
require('../src/main');
const mode=()=>menu.items.find(i=>i.label==='全屏游戏模式');
async function until(test,label){
  for(let i=0;i<60;i++){if(test())return;await delay(50);}
  throw Error('Timeout: '+label);
}
app.whenReady().then(async()=>{
  const normal=new BrowserWindow({width:420,height:260,title:'Window test'});
  select(normal);
  const pet=()=>BrowserWindow.getAllWindows().find(w=>w!==normal && w.webContents.getURL().endsWith('pet.html'));
  await until(()=>menu && pet()?.isVisible(),'initial visibility');
  assert(mode().checked);
  const w=pet();
  normal.maximize();
  await delay(850);
  assert(normal.isMaximized() && w.isVisible());
  console.log('PASS maximized window');
  normal.unmaximize();
  await delay(250);
  const game=new BrowserWindow({fullscreen:true,frame:false,show:false,backgroundColor:'#253245',title:'Fullscreen test'});
  const enter=async()=>{
    game.showInactive();select(game);
    assert(game.isFullScreen());
    await until(()=>!w.isVisible(),'auto hide');
  };
  await enter();
  select(normal);
  await until(()=>w.isVisible(),'switch back');
  console.log('PASS borderless and task switching');
  toggle();
  await enter();await delay(700);
  game.hide();select(normal);await delay(1000);
  assert(!w.isVisible());
  toggle();assert(w.isVisible());
  console.log('PASS manual hide preserved');
  await enter();
  mode().click({checked:false});
  assert(w.isVisible() && !mode().checked);
  assert.equal(fs.readFileSync(path.join(root,'fullscreen.json'),'utf8'),'false');
  mode().click({checked:true});
  await until(()=>!w.isVisible(),'enable in fullscreen');
  game.destroy();select(normal);
  await until(()=>w.isVisible(),'fullscreen closed');
  assert(w.isAlwaysOnTop());
  console.log('PASS tray toggle, saved preference, fullscreen closed');
  app.quit();
}).catch(e=>{console.error(e);app.exit(1);});
