const {app,BrowserWindow,globalShortcut,powerMonitor}=require('electron');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kurisu-perf-'));
process.env.DESKTOP_PET_DATA_DIR=dir;
const root=process.argv.includes('--original')?'../src/':'../dist/Kurisu/resources/app/src/';
globalShortcut.register=()=>true;
powerMonitor.getSystemIdleTime=()=>0;
require(root+'chrome').startBridge=()=>{};
require(root+'fullscreen').watch=cb=>{cb(false);return ()=>{};};
require(root+'main');
async function wait(fn){
  for(let n=0;n<150;n++){const val=await fn();if(val)return val;await delay(50);}
  throw Error('Timeout: '+fn);
}
app.whenReady().then(async()=>{
  const pet=await wait(()=>BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().endsWith('/pet.html')&&!w.webContents.isLoading()));
  const run=s=>pet.webContents.executeJavaScript(s);
  await wait(()=>run('!!player'));
  const memory=()=>Math.round(app.getAppMetrics().reduce((s,m)=>s+m.memory.privateBytes,0)/1024);
  await run('player.browse(true)');
  await delay(700);
  console.log(root,'idle MiB',memory());
  for(const name of ['蝴蝶着陆','你确定？']){
    const start=Date.now();
    await run('player.play('+JSON.stringify(name)+')');
    await wait(()=>run("player.status.phase==='action'"));
    const first=Date.now()-start;
    let peak=0,last;
    for(let n=0;n<140;n++){
      const s=await run('player.status');
      if(!s.name)break;
      last=s;
      peak=Math.max(peak,memory());await delay(50);
    }
    console.log(name,'first ms',first,'peak MiB',peak,'elapsed',Date.now()-start,last?.index,last?.count);
    if(!last || last.index<last.count-3)throw Error('Incomplete action');
  }
  app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
