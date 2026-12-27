const {app,Tray,BrowserWindow,globalShortcut,screen,powerMonitor}=require('electron');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const assert=require('node:assert/strict');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pet-settings-'));
process.env.DESKTOP_PET_DATA_DIR=dir;
fs.writeFileSync(path.join(dir,'fullscreen.json'),'false');
let tray;
let externalUrl;
let folderPath;
require('electron').shell.openPath=async folder=>{folderPath=folder;return '';};
require('electron').shell.openExternal=async url=>{externalUrl=url;};
Tray.prototype.setContextMenu=menu=>{tray=menu;};
globalShortcut.register=()=>true;
powerMonitor.getSystemIdleTime=()=>0;
require('../src/chrome').startBridge=()=>{};
require('../src/fullscreen').watch=cb=>{cb(false);return ()=>{};};
require('../src/main');
async function wait(fn){
  for(let i=0;i<180;i++){const r=await fn();if(r)return r;await delay(60);}
  throw Error('Timeout: '+fn);
}
app.whenReady().then(async()=>{
  const find=file=>BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().split('?')[0].endsWith('/'+file+'.html') && !w.webContents.isLoading());
  const pet=await wait(()=>find('pet'));
  const run=code=>pet.webContents.executeJavaScript(code);
  await wait(()=>run('!!player'));
  const locale=require('../src/locale');
  tray.items.find(i=>i.label===locale('zh').open).click();
  const win=await wait(()=>find('manager'));
  const ui=code=>win.webContents.executeJavaScript(code);
  const capture=async name=>{
    await delay(220);
    if(!process.env.PET_REACTION_CAPTURE)return;
    win.webContents.setBackgroundThrottling(false);
    win.webContents.invalidate();
    await delay(600);
    const shot=await win.webContents.capturePage(undefined,{stayHidden:true,stayAwake:true});
    fs.writeFileSync(path.join(process.env.PET_REACTION_CAPTURE,name+'.png'),shot.toPNG());
  };
  await wait(()=>ui("!!$('#size')"));
  assert.equal(app.getName(),'Kurisu');
  assert.equal(win.getTitle(),'Kurisu');
  assert.equal(await ui("document.querySelector('header').textContent"),'Kurisu');
  await capture('settings');
  await ui("document.querySelector('[data-page=guide]').click()");
  assert.equal(await ui("document.querySelector('h1').textContent"),'使用说明');
  assert(await ui("page.textContent.includes('chrome://extensions') && page.textContent.includes('Kurisu Quick Launch')"));
  assert.equal(await ui("page.querySelectorAll('details').length"),10);
  await ui("$('.manual-tools input').value='data.balance';$('.manual-tools input').dispatchEvent(new Event('input'))");
  assert.equal(await ui("page.querySelectorAll('details[open]:not([hidden])').length"),1);
  await ui("$('.manual-tools input').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");
  assert(await ui("!$('.manual-quick').hidden && $('details').open"));
  await ui("document.querySelector('.extension-folder').click()");
  await wait(()=>folderPath);
  assert(fs.existsSync(path.join(folderPath,'manifest.json')));
  assert.equal(path.basename(folderPath),'chrome-extension');
  await ui("document.querySelector('[data-page=settings]').click()");
  const profile=await ui("(api.read()).then(data=>data.authorUrl)");
  {
    assert.equal(profile,'https://x.com/nai_guo95429');
    assert.equal(await ui("$('#author span').textContent"),'作者主页');
    assert(await ui("$('#author').offsetHeight>0 && $('#author').getBoundingClientRect().bottom<$('footer kbd').getBoundingClientRect().top"));
    await ui("$('#author').click()");
    await wait(()=>externalUrl===profile);
  }
  await ui("$('#size').value=316;$('#size').onchange()");
  assert.equal((await ui('api.read()')).size,316);
  await ui("$('#fullscreen').click()");
  assert(tray.items.find(i=>i.label===locale('zh').game).checked);
  await ui("$('#language').value='en';$('#language').onchange()");
  assert.equal(await ui("$('h1').textContent"),'Settings');
  await ui("$('#language').value='zh';$('#language').onchange()");
  await ui("document.querySelectorAll('nav button')[1].click()");
  await capture('actions');
  const name=await ui("$('.clip span').textContent");
  await ui("$('.play').click()");
  await wait(()=>run("player.status.phase==='action'"));
  await ui("$('.clip input').click()");
  await wait(()=>run("player.status.phase==='idle'"));
  assert.equal(await ui('api.play('+JSON.stringify(name)+')'),false);
  await ui("document.querySelectorAll('.tools button')[1].click()");
  await wait(()=>run('playlist.actions.length===0'));
  await ui("document.querySelectorAll('.tools button')[0].click()");
  await wait(()=>run('playlist.actions.length>0'));
  await ui("$('.clip input').click()");
  await ui("document.querySelectorAll('nav button')[2].click()");
  await capture('guide');
  await ui("save({language:'en',interval:0})");
  await wait(()=>run('playlist.interval===0'));
  const allowed=await run('playlist.actions[0].name');
  await run('api.speak('+JSON.stringify(allowed)+')');
  const bubble=await wait(()=>BrowserWindow.getAllWindows().find(w=>w.getTitle()==='Kurisu speech' && w.isVisible()));
  assert.equal(await bubble.webContents.executeJavaScript('document.querySelector("strong").textContent'),require('../src/dialogue.json')[allowed][1]);
  await run('api.menu()');
  const menu=await wait(()=>find('pet-menu'));
  assert(await menu.webContents.executeJavaScript("document.querySelector('#open').getBoundingClientRect().right<=innerWidth && document.querySelector('#open').scrollWidth<=document.querySelector('#open').clientWidth"));
  await wait(()=>menu.webContents.executeJavaScript("typeof names!=='undefined' && names.length>0"));
  assert(!(await menu.webContents.executeJavaScript('names')).includes(name));
  menu.close();
  await wait(()=>menu.isDestroyed());
  const sites=await ui('api.sites()');
  for(const lang of ['zh','ja','en','ja']){
    const labels=locale(lang);
    await ui("save({language:'"+lang+"'})");
    assert(tray.items.some(i=>i.label===labels.open));
    assert.equal(await ui('document.documentElement.lang'),lang);
    const normalSize=win.getSize();
    win.setSize(770,570);
    await ui("document.querySelector('[data-page=guide]').click();$('.manual-tools button').click()");
    assert(await ui("page.querySelectorAll('details[open]').length===10 && page.scrollWidth<=page.clientWidth"));
    win.setSize(...normalSize);
    await ui("$('.manual-link').click()");
    assert(await ui("!!$('#size')"));
    await ui("document.querySelector('[data-page=actions]').click()");
    assert.deepEqual((await ui("Array.from(document.querySelectorAll('.clip span'),s=>s.textContent)")).sort(),(await ui('state.names')).map(labels.title).sort());
    await ui("document.querySelector('[data-page=websites]').click()");
    await wait(()=>ui("document.querySelectorAll('.sites .row').length===6"));
    assert.deepEqual(await ui('api.sites()'),sites);
    await run('api.speak('+JSON.stringify(allowed)+')');
    const b=await wait(()=>BrowserWindow.getAllWindows().find(w=>w.getTitle()==='Kurisu speech'&&w.isVisible()));
    assert.equal(await b.webContents.executeJavaScript('document.querySelector("strong").textContent'),require('../src/dialogue.json')[allowed][labels.index]);
    await run('api.menu()');
    const m=await wait(()=>find('pet-menu'));
    const inspect=code=>m.webContents.executeJavaScript(code);
    await wait(()=>inspect("typeof names!=='undefined'&&names.length"));
    assert.equal(await inspect("document.querySelector('#open').textContent.trim()"),labels.open);
    assert(await inspect("Array.from(document.querySelectorAll('main button')).every(b=>b.scrollWidth<=b.clientWidth+1)"));
    await inspect("action.click()");
    assert.equal(await inspect("clips.querySelector('span').textContent"),labels.title(await inspect('names[0]')));
    m.close();await wait(()=>m.isDestroyed());
    await ui("document.querySelector('[data-page=settings]').click()");
    console.log('PASS locale',lang);
  }
  await wait(()=>run('!wardrobe.changing'));
  const bounds=pet.getBounds(),side=316;
  const origin={x:bounds.x+side*150/1254,y:bounds.y+side*194/1254};
  let mouse={x:0,y:0};
  screen.getCursorScreenPoint=()=>mouse;
  for(const direction of [1,-1]){
    const before=await run('wardrobe.wearing');
    if(direction===-1){
      assert(await ui("api.play('蝴蝶着陆')"));
      await wait(()=>run("player.status.phase==='action'"));
    }
    for(let i=0;i<=25;i++){
      const a=direction*i*Math.PI/11;
      mouse={x:Math.round(origin.x+side*(.48+.12*Math.cos(a))),y:Math.round(origin.y+side*(.4+.12*Math.sin(a)))};
      await delay(38);
    }
    if(direction===-1){
      assert(await run("player.status.phase==='action' && !wardrobe.changing"));
      await wait(()=>run('wardrobe.changing'));
    }else assert(await run('wardrobe.changing || wardrobe.wearing!=='+before),'gesture missed: '+direction);
    await wait(()=>run('!wardrobe.changing && wardrobe.wearing!=='+before));
    await delay(635);
    console.log('PASS manual outfit',direction);
  }
  const saved=JSON.parse(fs.readFileSync(path.join(dir,'pets.json')))[0];
  assert.equal(saved.preferences.language,'ja');
  assert.deepEqual(saved.preferences.blocked,[name]);
  assert.equal(saved.size,316);
  console.log('PASS single pet, settings, language, fullscreen, playback, disable/restore and persistence');
  app.quit();
}).catch(e=>{console.error(e);app.exit(1);});
