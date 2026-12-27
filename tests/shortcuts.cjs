const { app, BrowserWindow, globalShortcut, nativeImage, Tray } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const profile = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'pet-shortcuts-'));
process.env.DESKTOP_PET_DATA_DIR = profile;
fs.writeFileSync(path.join(profile,'fullscreen.json'),'false');
require('../src/chrome').startBridge=()=>{};
const websites=require('../src/websites');
const testIcon=nativeImage.createFromPath(path.join(__dirname,'../picture/amadeus-icon.png')).resize({width:32,height:32}).toPNG();
global.fetch=async url=>new Response(url.hostname==='one.test'?testIcon:null,{status:url.hostname==='one.test'?200:404});
fs.mkdirSync(path.join(profile, 'assets'));
const icon = nativeImage.createFromBitmap(Buffer.alloc(128*128*4, 255), {width:128,height:128});
fs.writeFileSync(path.join(profile,'assets','test.png'),icon.toPNG());
fs.writeFileSync(path.join(profile,'pets.json'),JSON.stringify([{id:'test',name:'Test',asset:'test.png',size:128,width:128,height:128,x:430,y:100,visible:true}]));
globalShortcut.register = () => true;
let trayMenu;
Tray.prototype.setContextMenu = menu => { trayMenu = menu; };
require('../src/main');
async function waitFor(fn) {
  for (let i=0;i<360;i++) {
    const result = await fn();
    if (result) return result;
    await delay(50);
  }
  throw Error('Timeout ' + fn);
}
app.whenReady().then(async () => {
  const pet = await waitFor(() => BrowserWindow.getAllWindows().find(w => w.isVisible()));
  await waitFor(()=>pet.webContents.executeJavaScript('!!hitPixels'));
  const chrome = require('../src/chrome');
  const calls = [];
  chrome.launch = async id => calls.push(id);
  const click = async (win,x,y) => {
    win.webContents.sendInputEvent({type:'mouseDown',button:'left',clickCount:1,x,y});
    await delay(35);
    win.webContents.sendInputEvent({type:'mouseUp',button:'left',clickCount:1,x,y});
    await delay(65);
  };
  for (const id of chrome.targets.keys()) {
    pet.focus();
    await delay(100);
    if(!calls.length){
      await click(pet,64,64);
      assert.equal(BrowserWindow.getAllWindows().length,1);
      await click(pet,64,64);
    }else await pet.webContents.executeJavaScript("desktopPet.menu('shortcuts')");
    const menu=await waitFor(()=>BrowserWindow.getAllWindows().find(w=>w!==pet && w.isVisible()));
    await delay(290);
    assert.equal(menu.getTitle(),'Quick Launch');
    assert.ok(menu.getBounds().x + menu.getBounds().width <= pet.getBounds().x);
    const point=await menu.webContents.executeJavaScript('(()=>{const r=document.getElementById("'+id+'").getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]})()');
    if(!calls.length)await click(menu,...point);
    else await menu.webContents.executeJavaScript("document.getElementById('"+id+"').click()").catch(()=>{});
    await waitFor(()=>menu.isDestroyed());
    assert.equal(calls.at(-1),id);
    console.log('PASS',id,chrome.targets.get(id));
  }
  assert.equal(calls.length,7);
  trayMenu.items.find(i=>i.label==='打开 Kurisu 管理器').click();
  const manager=await waitFor(()=>BrowserWindow.getAllWindows().find(w=>w.getTitle()==='Kurisu' && w!==pet && !w.webContents.isLoading()));
  const ui=code=>manager.webContents.executeJavaScript(code);
  await waitFor(()=>ui("!!document.querySelector('#size')"));
  await ui("document.querySelector('[data-page=websites]').click()");
  await waitFor(()=>ui("document.querySelectorAll('.sites .row').length===6"));
  const capture=async (win,name)=>{
    if(!process.env.PET_REACTION_CAPTURE)return;
    win.webContents.setBackgroundThrottling(false);
    win.webContents.invalidate();
    await delay(450);
    const snap=await win.webContents.capturePage(undefined,{stayHidden:true,stayAwake:true}).catch(()=>null);
    if(snap)fs.writeFileSync(path.join(process.env.PET_REACTION_CAPTURE,name+'.png'),snap.toPNG());
    else console.warn('Capture unavailable',name);
  };
  await capture(manager,'websites');
  assert.equal((await ui("api.changeSite({url:'javascript:alert(1)'})")).error,'invalid');
  assert.equal((await ui("api.changeSite({url:'github.com'})")).error,'duplicate');
  for(const [i,name] of ['X (Twitter)','Two','Three','Four'].entries()){
    const url=i===0?'x.com':name+'.test';
    await ui("document.querySelector('.sites form input').value='"+name+"';document.querySelector('.sites form input:nth-child(2)').value='"+url+"';document.querySelector('form').requestSubmit()");
    await waitFor(()=>ui("document.querySelectorAll('.sites .row').length==="+(7+i)));
    await pet.webContents.executeJavaScript("desktopPet.menu('shortcuts')");
    const menu=await waitFor(()=>BrowserWindow.getAllWindows().find(w=>w.getTitle()==='Quick Launch' && w.isVisible()));
    await delay(330);
    const run=code=>menu.webContents.executeJavaScript(code);
    const rects=await run("Array.from(document.querySelectorAll('button'),b=>{const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width/2]})");
    assert.equal(rects.length,8+i);
    assert(await run("document.querySelector('button[id^=site-] img')?.src.endsWith('/icons/x.svg')"));
    for(const [index,[x,y,r]] of rects.entries()){
      assert(Math.min(x,y,260-x,260-y)>r);
      for(const [a,b,d] of rects.slice(index+1))assert(Math.hypot(x-a,y-b)>r+d);
    }
    if(i===3){
      await capture(menu,'wheel10');
      assert.equal(await run("document.querySelectorAll('img').length"),8);
    }
    await run("document.querySelector('button[id^=site-]').click()").catch(()=>{});
    await waitFor(()=>menu.isDestroyed());
    assert.equal(chrome.targets.get(calls.at(-1)),'https://x.com/');
  }
  assert.equal((await ui("api.changeSite({url:'extra.test'})")).error,'limit');
  await ui("document.querySelector('.remove').click();document.querySelector('.remove:not([hidden])').click()");
  await waitFor(()=>!chrome.targets.has('douyin'));
  const saved=websites.createSites(path.join(profile,'websites.json')).items;
  assert.equal(saved.length,9);
  assert(!saved.some(s=>s.id==='douyin'));
  console.log('PASS add, remove, persistence, icons, wheel spacing 7-10, custom launch routing and capacity');
  app.quit();
}).catch(e=>{ console.error(e);app.exit(1); });
