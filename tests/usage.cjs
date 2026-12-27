const { app, BrowserWindow, globalShortcut, nativeImage, Tray } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const profile = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'pet-usage-'));
process.env.DESKTOP_PET_DATA_DIR = profile;
fs.mkdirSync(path.join(profile, 'assets'));
const icon = nativeImage.createFromBitmap(Buffer.alloc(128*128*4, 255), {width:128,height:128});
fs.writeFileSync(path.join(profile,'assets','test.png'),icon.toPNG());
fs.writeFileSync(path.join(profile,'pets.json'),JSON.stringify([{id:'test',name:'Test',asset:'test.png',size:128,width:128,height:128,x:100,y:100,visible:true}]));
globalShortcut.register = () => true;
let trayMenu;
Tray.prototype.setContextMenu = menu => { trayMenu = menu; };
require('../src/chrome').startBridge=()=>{};
require('../src/fullscreen').watch=cb=>{cb(false);return ()=>{};};
const usage=require('../src/usage');
let testCase='normal';
usage.readUsage=async()=>{
  if(testCase==='missing')throw Object.assign(Error('Not installed'),{code:'CODEX_NOT_FOUND'});
  if(testCase==='offline')throw Error('Offline');
  return [{remaining:80},{remaining:32}];
};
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
  for(testCase of ['missing','offline','normal']){
  await pet.webContents.executeJavaScript('window.desktopPet.menu()');
  const popup = await waitFor(() => BrowserWindow.getAllWindows().find(w => w.getTitle()==='Kurisu menu' && w.isVisible()));
  const point = await popup.webContents.executeJavaScript('(() => {const r=document.querySelector("#usage").getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()');
  for (const type of ['mouseDown','mouseUp']) popup.webContents.sendInputEvent({...point,type,button:'left',clickCount:1});
  for (const source of ['pet','tray']) {
    if (source==='tray') trayMenu.items.find(i=>i.label==='查看额度').click({},null,null);
    const hint = await waitFor(() => BrowserWindow.getAllWindows().find(w => w !== pet && w.isVisible()));
    if (source === 'pet') assert.equal(hint, popup);
    const values = await waitFor(async () => {
      if (hint.webContents.isLoading()) return false;
      const content=await hint.webContents.executeJavaScript('document.querySelector("aside").innerText');
      if(testCase==='missing')return content.includes('请先下载') && content.includes('ChatGPT/Codex') && content;
      return (testCase==='offline'?content.includes('暂无'):content.includes('80%')&&content.includes('32%')) && content;
    });
    assert.equal(BrowserWindow.getAllWindows().length, 2);
    const bounds = hint.getBounds();
    assert(bounds.width <= 130 && bounds.height <= 64);
    const petBounds = pet.getBounds();
    assert(Math.abs(bounds.x - petBounds.x - petBounds.width) < 10);
    console.log(source, values, bounds);
    if(testCase==='missing'){
      assert(await hint.webContents.executeJavaScript(`['zh','ja','en'].every(code=>{
        const el=document.querySelector('aside');
        el.textContent=kurisuLocale(code).installUsage;
        return el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight;
      })`));
    }
    if (source === 'pet'||testCase!=='normal') await hint.webContents.executeJavaScript('document.querySelector("aside").click()').catch(()=>{});
    await waitFor(() => hint.isDestroyed());
  }
  }
  app.quit();
}).catch(e=>{ console.error(e);app.exit(1); });
