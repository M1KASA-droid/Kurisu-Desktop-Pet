const { app, BrowserWindow, globalShortcut, nativeImage, Tray, powerMonitor } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { setTimeout: delay } = require('node:timers/promises');
const {eyelids, n, fps} = require('../src/idle');
const starts = [];
for (let t=0;t<n;t++) {
  if (eyelids(t) > 0 && !eyelids((t+n-1)%n)) starts.push(t);
}
assert.equal(starts.length,7);
const gaps = starts.map((t,i) => ((starts[i+1] ?? starts[0]+n)-t)/fps);
assert(gaps.every(s => s >= 3 && s <= 4.5), 'Single blinks must stay spaced across the loop');
console.log('Blink intervals (s)',gaps.map(s=>s.toFixed(2)));
const profile = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'pet-idle-'));
const source = process.env.DESKTOP_PET_TEST_IMAGE || path.join(__dirname,'../picture/amadeus-default.png');
const assets = path.join(profile, 'assets');
fs.mkdirSync(assets);
fs.copyFileSync(source, path.join(assets, 'idle.png'));
const still = nativeImage.createFromBitmap(Buffer.alloc(1254*1254*4,255), {width:1254,height:1254});
fs.writeFileSync(path.join(assets,'still.png'), still.toPNG());
const pets = ['idle','still'].map((id,i) => ({id, name:'Test', asset:id+'.png',
  width:1254,height:1254,x:240+260*i,y:120,size:241,visible:true}));
fs.writeFileSync(path.join(profile,'pets.json'), JSON.stringify(pets));
if (process.argv.includes('--mini') || process.argv.includes('--coat-library')) fs.writeFileSync(path.join(profile,'fullscreen.json'),'false');
process.env.DESKTOP_PET_DATA_DIR = profile;
globalShortcut.register = () => true;
// Test automation can run for minutes with no physical user input.
powerMonitor.getSystemIdleTime = () => 0;
Tray.prototype.setContextMenu = () => {};
require('../src/chrome').startBridge = () => {};
require('../src/main');
app.whenReady().then(async () => {
  for (let i=0;i<240;i++) {
    const windows = BrowserWindow.getAllWindows().filter(w => w.isVisible());
    if (windows.length===2) {
      const [idle,other] = windows.sort((a,b)=>a.getBounds().x-b.getBounds().x);
      const check = w => w.webContents.executeJavaScript(
        'typeof hitPixels !== "undefined" && [artwork.naturalWidth,!!character.querySelector("canvas")]');
      const a=await check(idle), b=await check(other);
      if (a && b) {
        assert.deepEqual(a,[1254,true]);
        assert.deepEqual(b,[1254,false]);
        const capture = async () => (await idle.webContents.capturePage()).toBitmap();
        if (process.argv.includes('--sharpness')) await checkSharpness(idle);
        const first=await capture();
        await delay(1300);
        const second=await capture();
        assert(!first.equals(second),'Idle pose must move');
        console.log('PASS: animated artwork, static second pet and live motion');
        if (process.argv.includes('--coat')) await checkCoat(idle);
        if (process.argv.includes('--coat-library')) {
          const result=await idle.webContents.executeJavaScript(`new Promise((resolve,reject)=>{
            player.browse(true);
            const w=new Worker('../tests/coat-library.js');
            w.onerror=e=>reject(Error(e.message));
            w.onmessage=({data})=>{w.terminate();data.error?reject(Error(data.error)):resolve(data)};
            w.postMessage(wardrobe.actionPixels(false));
          })`);
          assert.equal(result.count,require('../src/action-library').listActions().length);
          if(process.env.PET_REACTION_CAPTURE)fs.writeFileSync(path.join(process.env.PET_REACTION_CAPTURE,'sleeves.png'),Buffer.from(result.preview,'base64'));
          console.log('PASS coat library',result.count);
        }
        if (process.argv.includes('--reactions')) await checkReactions(idle);
        if (process.argv.includes('--mini')) await checkMini(idle);
        if (process.argv.includes('--resources')) await checkResources(idle);
        if (process.argv.includes('--library')) await checkLibrary(idle);
        if (process.argv.includes('--transitions')) await checkTransitions(idle);
        if (process.argv.includes('--actions')) await checkActions(idle);
        if (process.argv.includes('--picker')) await checkPicker(idle);
        app.quit();
        return;
      }
    }
    await delay(100);
  }
  throw Error('Idle load timeout');
}).catch(e=>{console.error(e);app.exit(1)});

async function checkCoat(win){
  const run=code=>win.webContents.executeJavaScript(code);
  assert(await run(`(()=>{
    const w=createWardrobe(artwork,null), t=performance.now()+23000;
    return !w.update(t,false) && w.update(t,true) && !w.update(t+1500,true)
      && w.wearing && !w.update(t+27000,true) && w.update(t+62000,true)
      && !w.update(t+63500,true) && !w.wearing;
  })()`));
  const snap=async name=>{
    if(process.env.PET_REACTION_CAPTURE)fs.writeFileSync(path.join(process.env.PET_REACTION_CAPTURE,name+'.png'),(await win.webContents.capturePage()).toPNG());
  };
  const wait=async code=>{
    for(let i=0;i<120;i++){if(await run(code))return;await delay(55);}
    throw Error(code+' '+JSON.stringify(await run('player.status')));
  };
  await snap('before');
  await run('wardrobe.change(performance.now())');
  await run("player.play('你确定？');player.interrupt();player.browse(true)");
  await delay(680);await snap('put-on');
  await wait('wardrobe.wearing && !wardrobe.changing');
  assert(await run("player.status.phase==='idle' && !player.status.name"));
  await run('player.browse(false)');
  await delay(250);await snap('lab');
  for(const [name,key] of [['蝴蝶着陆','butterfly'],['接住一颗星','star'],['你确定？','tilt']]){
    await run('player.play('+JSON.stringify(name)+')');
    await wait("player.status.phase==='action' && player.status.index>=13");
    await snap(key);
    await wait("player.status.phase==='idle'");
    console.log('PASS coat',name);
  }
  await run('wardrobe.change(performance.now())');
  await delay(630);await snap('take-off');
  await wait('!wardrobe.wearing && !wardrobe.changing');
  await delay(240);await snap('after');
  console.log('PASS both changes');
}
async function checkMini(win){
  const miniLayout=require('../src/mini');
  const limits={left:0,right:800,top:0,floor:600};
  const desktop={x:0,y:0,width:1000,height:800};
  for(const [edge,x,y,dx,dy] of [['left',0,300,40,0],['right',800,300,-40,0],
    ['top',400,0,0,40],['floor',400,600,0,-40]]){
    assert.equal(miniLayout.touching({x,y},limits,{x:400,y:300}),edge);
    assert.equal(miniLayout.inward(edge,dx,dy),40);
    const box=miniLayout.dock(edge,desktop,{x:1000,y:800});
    assert(box.x>=0 && box.y>=0 && box.x+box.width<=1000 && box.y+box.height<=800);
  }
  assert(!miniLayout.touching({x:370,y:600},limits,{x:400,y:600}));
  const run=code=>win.webContents.executeJavaScript(code);
  const area=require('electron').screen.getDisplayMatching(win.getBounds()).workArea;
  const start=win.getBounds();
  const input=(name,x,y)=>run('api.'+name+'('+JSON.stringify({x,y,time:Date.now(),canceled:name==='dragEnd'})+')');
  const speech=()=>BrowserWindow.getAllWindows().find(w=>w.getTitle()==='Kurisu speech' && w.isVisible());
  const mini=()=>run('miniMode');
  const y=area.y+240;
  await input('dragStart',start.x+140,y);
  await input('dragMove',area.x,y);
  await delay(miniLayout.holdMs/2);
  assert(!await mini(),'A brief touch must not dock');
  await input('dragMove',area.x+280,y);
  await delay(miniLayout.holdMs+100);
  assert(!await mini(),'Leaving an edge must cancel docking');
  await input('dragMove',area.x,y);
  await delay(miniLayout.holdMs+180);
  assert(await mini(),'Holding at the edge must dock before release');
  await input('dragEnd',area.x,y);
  await delay(340);
  assert(await mini());
  assert(win.getBounds().width<=90);
  assert(await run("player.status.phase==='idle' && !player.status.buffered"));
  assert(!speech());
  for(const edge of ['right','top','floor','left']){
    await run(`miniMode.edge='${edge}';miniMode.since=Date.now()-1250;true`);
    await delay(150);
    const shot=await win.webContents.capturePage();
    const alpha=shot.toBitmap().filter((_,i)=>i%4===3);
    const fraction=alpha.filter(a=>a>12).length/alpha.length;
    assert(fraction>.28 && fraction<.7,edge+' peek coverage '+fraction);
    if(process.env.PET_REACTION_CAPTURE) fs.writeFileSync(path.join(process.env.PET_REACTION_CAPTURE,'peek-'+edge+'.png'),shot.toPNG());
  }
  await input('dragStart',area.x+40,y);
  await input('dragMove',area.x+41,y+60);
  await delay(150);
  assert(await mini());
  assert(!speech());
  assert(Math.abs(win.getBounds().y-(y+60-44))<=2);
  await input('dragMove',area.x+155,y+60);
  await input('dragEnd',area.x+155,y+60);
  await delay(350);
  assert(!await mini());
  assert(Math.abs(start.width-win.getBounds().width)<=2);
  let spoken=0;
  const count=(_,w)=>{w.once('ready-to-show',()=>{if(w.getTitle()==='Kurisu speech')spoken++;});};
  app.on('browser-window-created',count);
  await run("player.play('蝴蝶着陆')");
  async function waitPhase(phase){
    for(let i=0;i<180;i++){
      const s=await run('player.status');
      if(s.phase===phase)return s;
      await delay(70);
    }
    throw Error('Expected '+phase);
  }
  await waitPhase('action');await waitPhase('idle');
  await delay(400);
  assert.equal(spoken,0,'Manual action should be silent');
  const random=await waitPhase('action');
  await waitPhase('idle');await delay(500);
  const bubble=speech();
  assert(bubble && !bubble.isFocusable());
  assert.equal(await bubble.webContents.executeJavaScript('document.querySelector("main").textContent'),require('../src/dialogue.json')[random.name][0]);
  const [textWidth,boxWidth,height]=await bubble.webContents.executeJavaScript('[document.querySelector("strong").offsetWidth,document.querySelector("main").clientWidth,document.querySelector("main").clientHeight]');
  assert(textWidth+16<=boxWidth && height===36,JSON.stringify({textWidth,boxWidth,height}));
  if(process.env.PET_REACTION_CAPTURE) fs.writeFileSync(path.join(process.env.PET_REACTION_CAPTURE,'speech.png'),(await bubble.webContents.capturePage()).toPNG());
  await delay(4000);
  assert(!speech());
  await waitPhase('action');
  await run('player.interrupt()');
  await waitPhase('idle');await delay(500);
  assert.equal(spoken,1);
  app.off('browser-window-created',count);
  console.log('PASS: four edges, slide, restore, one line after random action only',random.name);
}

async function checkReactions(win) {
  const run=code=>win.webContents.executeJavaScript(code);
  // Freeze head pose so changes outside the eye whites indicate a sampling leak.
  await run(`(()=>{
    const c=document.createElement('canvas'); c.width=c.height=1254;
    const g=c.getContext('2d');g.drawImage(artwork,0,0);
    const pixels=g.getImageData(0,0,1254,1254).data;
    const render=(lookX,lookY,close)=>idleMotion.render(0,1254,pixels,undefined,0,
      {lookX,lookY,close,tilt:0,dip:0,pat:0});
    for(const close of [0,.5,1]){
      const base=render(0,0,close);
      for(const x of [-1,1]){
        const view=render(x,-x,close);
        let changes=0;
        for(let j=375;j<525;j++)for(let i=390;i<801;i++){
          const k=(j*1254+i)*4;
          if(base[k]===view[k] && base[k+1]===view[k+1] && base[k+2]===view[k+2]) continue;
          if(close===1 || i<438 || (i>554 && i<662) || i>=772 ||
             j<(i<600?450-(i-420)*.086:424-(i-650)*.20)) throw Error('Gaze changed a corner or lash');
          changes++;
        }
        if(!close && changes<1000) throw Error('Missing gaze');
      }
    }
  })()`);
  const snap=async label=>{
    const shot=await win.webContents.capturePage();
    if(process.env.PET_REACTION_CAPTURE) fs.writeFileSync(path.join(process.env.PET_REACTION_CAPTURE,label+'.png'),shot.toPNG());
  };
  // Simulate system input without moving the user's real pointer.
  const {screen}=require('electron');
  const getPoint=screen.getCursorScreenPoint;
  const pointAt=(x,y)=>{
    const pos=win.getBounds();
    const px=Math.round(pos.x+pos.width*(150+1254*x)/1500);
    const py=Math.round(pos.y+pos.height*(194+1254*y)/1500);
    screen.getCursorScreenPoint=()=>({x:px,y:py});
  };
  pointAt(-2,.4);
  await delay(500);
  assert(await run('reactions.sample(performance.now()).turn<-.6'));
  await snap('left');
  pointAt(3,.3);
  await delay(650);
  await snap('right');
  assert(await run('reactions.sample(performance.now()).turn>.6'));
  for(const x of [.34,.63,.39]){pointAt(x,.15);await delay(100);}
  await delay(580);
  await snap('pat');
  assert(await run('reactions.sample(performance.now()).pat>.95'));
  const initial=win.getBounds();
  const input={x:Math.round(initial.width/2),y:Math.round(initial.height/2),button:'left',clickCount:1};
  win.focus();
  for(let i=0;i<4;i++){
    win.webContents.sendInputEvent({...input,type:'mouseDown'});
    win.webContents.sendInputEvent({...input,type:'mouseUp'});
    await delay(520);
  }
  await delay(430);
  await snap('angry');
  assert(Math.abs(win.getBounds().x-initial.x)>70,'Repeated clicks must dodge');
  powerMonitor.getSystemIdleTime=()=>90;
  await delay(1700);
  assert(await run('reactions.sample(performance.now()).sleep>.25'));
  powerMonitor.getSystemIdleTime=()=>120;
  await delay(3300);
  await snap('sleep');
  assert(await run("player.status.phase==='idle' && player.status.buffered===0 && reactions.sample(performance.now()).close>.98"));
  powerMonitor.getSystemIdleTime=()=>0;
  pointAt(.3,.4);
  await delay(170);
  await snap('wake');
  assert(await run('reactions.sample(performance.now()).startle>.3'));
  await delay(1150);
  const awake=await run('reactions.sample(performance.now())');
  assert(!awake.pause,JSON.stringify(awake));
  screen.getCursorScreenPoint=getPoint;
  console.log('PASS: gaze, pat, click dodge, sleep and wake');
}

async function checkSharpness(win) {
  const run = code => win.webContents.executeJavaScript(code);
  const sample = async label => {
    const info = await run(`[innerWidth,devicePixelRatio,character.querySelector('canvas').width,player.status.phase]`);
    const shot = await win.webContents.capturePage();
    const pixels=shot.toBitmap(), width=Math.sqrt(pixels.length/4);
    let energy=0;
    for(let i=width*4;i<pixels.length-width*4;i+=4){
      const d=4*pixels[i]-pixels[i-4]-pixels[i+4]-pixels[i-width*4]-pixels[i+width*4];
      energy+=d*d;
    }
    console.log(label,info,width,Math.round(energy/width**2));
    return {width,contrast:energy/width**2,phase:info[3]};
  };
  await delay(120);
  const first=await sample('startup');
  await delay(700);
  const idle=await sample('idle');
  await run("player.play('蝴蝶着陆')");
  await delay(900);
  assert.equal((await sample('action')).phase,'action');
  for(let i=0;i<100 && await run("player.status.phase!=='idle'");i++) await delay(100);
  await delay(550);
  const resumed=await sample('resumed');
  assert.equal(resumed.phase,'idle');
  for (const shot of [first,idle]) {
    assert.equal(shot.width,resumed.width,'Stage changed size after launch');
    assert(shot.contrast>resumed.contrast*.85,'Startup lost edge contrast');
  }
}

async function checkResources(win) {
  const run = code => win.webContents.executeJavaScript(code);
  const pid = win.webContents.getOSProcessId();
  const sample = async (label,ms) => {
    const values=[];
    const until=Date.now()+ms;
    do {
      const metric=app.getAppMetrics().find(m=>m.pid===pid);
      values.push(metric.memory.workingSetSize/1024);
      await delay(100);
    } while(Date.now()<until);
    const s=await run('player.status');
    console.log(label,'renderer MiB avg/peak',Math.round(values.reduce((a,b)=>a+b)/values.length),
      Math.round(Math.max(...values)),s.phase,s.buffered);
  };
  await run("player.play('蝴蝶着陆')");
  await sample('playing',2500);
  assert(await run("player.status.phase==='action' && player.status.buffered<=4"));
  await run('player.interrupt()');
  await delay(300);
  await sample('idle',3000);
  await run("player.play('蝴蝶着陆')");
  await delay(750);
  assert(await run("player.status.phase==='action'"));
  win.hide();
  await delay(500);
  await sample('hidden',1500);
  assert(await run("document.hidden && player.status.phase==='idle' && !player.status.buffered && !player.status.name"));
  win.showInactive();
  await delay(400);
  assert(await run('!document.hidden'));
}

async function checkPicker(win) {
  const run = code => win.webContents.executeJavaScript(code);
  const names = require('../src/action-library').listActions().map(a=>a.name);
  await run("window.desktopPet.menu()");
  let popup;
  for (let i=0;i<100;i++) {
    popup=BrowserWindow.getAllWindows().find(w=>w.getTitle()==='Kurisu menu' && w.isVisible());
    if (popup) break;
    await delay(30);
  }
  assert(popup);
  const menu=code=>popup.webContents.executeJavaScript(code);
  await delay(430);
  assert(await menu('!action.hidden'));
  assert(await menu('document.getElementById("close").getBoundingClientRect().bottom <= innerHeight'));
  const {shell} = require('electron');
  const originalOpen = shell.openPath;
  let directory;
  try {
    shell.openPath = async folder => { directory = folder; return ''; };
    await menu('document.getElementById("documents").click()').catch(() => {});
    for(let i=0;i<50 && !directory;i++) await delay(30);
    assert.equal(directory,path.resolve(__dirname,'..'));
    assert(popup.isDestroyed());
    console.log('PASS: Documents targets',directory);
  } finally { shell.openPath = originalOpen; }
  await run("window.desktopPet.menu()");
  for(let i=0;i<100;i++){
    popup=BrowserWindow.getAllWindows().find(w=>w.getTitle()==='Kurisu menu' && w.isVisible());
    if(popup) break;
    await delay(30);
  }
  await delay(430);
  const snapshot=async name=>{
    if(process.env.PET_MENU_CAPTURE) fs.writeFileSync(path.join(process.env.PET_MENU_CAPTURE,name+'.png'),(await popup.webContents.capturePage()).toPNG());
  };
  await snapshot('pet-actions-menu');
  await menu('action.click()');
  assert.equal(await menu('clips.childElementCount'),names.length);
  assert(await menu('clips.scrollHeight > clips.clientHeight'));
  await delay(120);
  await snapshot('pet-actions-list');
  assert(await menu('clips.scrollTop=clips.scrollHeight; clips.scrollTop>0'));
  await menu("document.getElementById('back').click();action.click()");
  const target = names.includes('蝴蝶着陆')?'蝴蝶着陆':names.at(-1);
  await menu(`filter.value=${JSON.stringify(target)};filter.dispatchEvent(new Event('input'))`);
  assert.equal(await menu('clips.firstElementChild.title'),target);
  await menu('setTimeout(()=>clips.firstElementChild.click(),10);true');
  for(let i=0;i<70;i++){
    await delay(50);
    const status=await run('player.status');
    if(status.phase==='action'){
      assert.equal(status.name,target);
      assert(popup.isDestroyed());
      console.log('PASS: scrolling, back, filtering and playing',target,names.length);
      break;
    }
    if(i===69) throw Error('Selection did not start');
  }
  for (const phase of ['idle','action']){
    for(let i=0;i<150;i++){
      await delay(100);
      const status=await run('player.status');
      if(status.phase===phase) {console.log('PASS: resumed',phase,status.name);break;}
      if(i===149) throw Error('Did not resume '+phase);
    }
  }
}

async function checkLibrary(win) {
  const clips = require('../src/action-library').listActions();
  assert(!clips.some(a => a.name==='常态呼吸'));
  assert.equal(new Set(clips.map(a=>a.name)).size,clips.length);
  const run = code => win.webContents.executeJavaScript(code);
  const probe = async url => {
    const worker = new Worker('action-worker.js');
    const output = document.createElement('canvas');
    output.width = output.height = 240;
    const ctx = output.getContext('2d',{willReadFrequently:true});
    try {
      return await new Promise((resolve,reject) => {
        let received=0;
        worker.onerror=e=>reject(Error(e.message));
        worker.onmessage=({data})=>{
          if (data.error) return reject(Error(data.error));
          const {index,count,image,duration}=data;
          if(index!==received++ || !(duration>0)) return reject(Error('Frame order/delay'));
          if(index===0 || index===Math.floor(count/2) || index===count-1) {
            ctx.clearRect(0,0,240,240);
            ctx.drawImage(image,0,0,240,240);
            if(index===0 && !ctx.getImageData(0,0,240,240).data.some(x=>x)) return reject(Error('Blank first frame'));
          }
          image.close();
          if(received===count) resolve(count);
          else if(received+10<=count) worker.postMessage({frames:1});
        };
        worker.postMessage({url,frames:10});
      });
    } finally {worker.terminate();}
  };
  let frames=0;
  for(const [i,clip] of clips.entries()){
    try {frames+=await run('('+probe.toString()+')('+JSON.stringify(clip.url)+')');}
    catch(e) {console.error(clip.name);throw e;}
    if ((i+1)%25===0) console.log('Decoded',i+1,frames);
  }
  console.log('PASS: all action streams decoded',clips.length,frames);
}

async function checkTransitions(win) {
  for (const [name,tail] of [['拒绝被带走',14],['蝴蝶着陆',0],['你确定？',0]]) {
    const samples = await win.webContents.executeJavaScript(`new Promise((resolve,reject)=>{
      const original=CanvasRenderingContext2D.prototype.putImageData;
      let sum;
      CanvasRenderingContext2D.prototype.putImageData=function(frame,...args){
        sum=frame.data.reduce((a,b)=>a+b,0);
        return original.call(this,frame,...args);
      };
      const samples=[], start=performance.now();
      let idleAt;
      player.play(${JSON.stringify(name)});
      requestAnimationFrame(function trace(now){
        const s=player.status;
        if(now-start>15000) return reject(Error('Transition timeout: '+JSON.stringify(s)));
        if(s.settling || samples.length){
          samples.push({...s,sum,now});
          if(s.phase==='idle') idleAt ??= now;
          if(now-idleAt>=250){
            CanvasRenderingContext2D.prototype.putImageData=original;
            return resolve(samples);
          }
        }
        requestAnimationFrame(trace);
      });
    })`);
    const first=samples[0];
    assert.equal(first.name,name);
    assert.equal(first.tail,tail);
    assert.equal(first.index,first.count-tail-3);
    assert(samples.every((s,i)=>!i || s.opacity<=samples[i-1].opacity));
    assert.equal(samples.at(-1).opacity,0);
    const moving=new Set(samples.filter(s=>!s.opacity && s.phase==='action').map(s=>s.sum)).size;
    if(tail) assert(moving>=6,'Idle should move throughout the final hold');
    const resumed=new Set(samples.filter(s=>s.phase==='idle').map(s=>s.sum)).size;
    assert(resumed>=4,'Idle should continue moving after the transition');
    console.log('PASS',name,'fade (ms)',Math.round(samples.find(s=>!s.opacity).now-first.now),
      'distinct idle images during hold',moving,'after return',resumed);
  }
}
async function checkActions(win) {
  const run = code => win.webContents.executeJavaScript(code);
  // Synthetic mouse moves can be coalesced with the real cursor in a transparent
  // window. Send explicit pointer coordinates for a repeatable drag path.
  await run(`window.addEventListener('pointermove', e=>{
    if (e.isTrusted) e.stopImmediatePropagation();
  },true)`);
  const state = () => run('player.status');
  async function waitFor(phase, timeout=10000) {
    const end = Date.now()+timeout;
    while (Date.now()<end) {
      const s=await state();
      if (s.phase===phase) {console.log(s);return s}
      await delay(40);
    }
    throw Error('Expected '+phase+' got '+JSON.stringify(await state()));
  }
  const [w,h]=win.getContentSize();
  const input=(type,button='left',dx=0)=>win.webContents.sendInputEvent({
    type,button,x:Math.round(w/2)+dx,y:Math.round(h/2),clickCount:1
  });
  async function click(button='left') {
    input('mouseDown',button);await delay(40);input('mouseUp',button);await delay(60);
  }
  const first=await waitFor('action');
  assert(!await run('isVisiblePixel({clientX:5,clientY:5})'));
  assert(await run('isVisiblePixel({clientX:innerWidth/2,clientY:innerHeight/2})'));
  win.focus();
  await click();
  const originalX=win.getBounds().x;
  input('mouseDown'); await delay(65);
  await run(`character.dispatchEvent(new PointerEvent('pointermove',{
    pointerId:active.id,buttons:1,screenX:active.start.x+12,screenY:active.start.y
  }))`);
  await delay(250);
  const during=await state();
  assert.equal(during.name,first.name);
  assert.equal(during.phase,'action');
  assert(during.index>first.index);
  assert(win.getBounds().x>originalX+5,'The test drag must move the pet');
  input('mouseUp','left',12);
  await delay(100);
  await click('right');
  await waitFor('idle',900);
  BrowserWindow.getAllWindows().find(w=>w.getTitle()==='Kurisu menu')?.close();
  const second=await waitFor('action');
  assert.notEqual(first.name,second.name);
  win.focus();
  await delay(300);
  // Queue each click together so forwarded desktop cursor events cannot
  // release pointer capture between synthetic down and up.
  for(let i=0;i<2;i++){
    input('mouseDown'); input('mouseUp');
    await delay(100);
  }
  await waitFor('idle',900);
  BrowserWindow.getAllWindows().find(w=>w.getTitle()==='Quick Launch')?.close();
  await run(`window.sequence = [];
    requestAnimationFrame(function trace(){
      const s=player.status;
      if (s.phase==='action' && s.index!==window.sequence.at(-1)) window.sequence.push(s.index);
      if (!window.sequence.length || s.phase==='action') requestAnimationFrame(trace);
    });`);
  const third=await waitFor('action');
  await waitFor('idle',15000);
  const sequence=await run('window.sequence');
  assert.deepEqual(sequence,Array.from({length:third.count},(_,i)=>i));
  console.log('PASS: displayed all',sequence.length,'frames in order');
  console.log('PASS: click, drag, both interrupts, mask and natural return');
}
