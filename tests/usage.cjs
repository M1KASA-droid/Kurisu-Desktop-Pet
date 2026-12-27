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
  const {parse,config}=require('../src/quota');
  assert.deepEqual(parse(config({source:'deepseek'}),{balance_infos:[{total_balance:'0.00',currency:'CNY'}]}),['0 CNY']);
  assert.deepEqual(parse(config({source:'openrouter'}),{data:{limit_remaining:null}}),['unlimited']);
  assert.throws(()=>config({source:'custom',url:'http://example.org',auth:'none',path:'balance'}));
  assert.throws(()=>parse({source:'custom',path:'balance'},{balance:null}));
  const server=require('node:http').createServer((req,res)=>{
    assert.equal(req.headers.authorization,'Bearer demo-placeholder');
    res.end(JSON.stringify({data:[{total:20,spent:4.75}]}));
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  trayMenu.items[0].click();
  const manager=await waitFor(()=>BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().includes('manager.html')&&!w.webContents.isLoading()));
  const ui=s=>manager.webContents.executeJavaScript(s);
  await waitFor(()=>ui('!!state'));
  await ui('document.querySelector("[data-page=quota]").click()');
  await waitFor(()=>ui('!!$("#quota-test")'));
  await ui(`document.querySelector('.quota-view .ai-presets button:last-child').click();
    $('#quota-name').value='My AI';$('#quota-unit').value='USD';
    $('#quota-url').value='http://127.0.0.1:${server.address().port}/balance';
    $('#quota-key').value='demo-placeholder';
    $('#quota-path').value='data.0.spent';$('#quota-total').value='data.0.total';
    $('#quota-test').click()`);
  await waitFor(()=>ui("$('.quota-view output').textContent==='15.25 USD'"));
  assert.equal(await ui("api.quota('read').then(c=>c.source)"),'codex');
  await ui("$('#quota-save').click()");
  await waitFor(()=>ui("api.quota('read').then(c=>c.hasKey)"));
  assert(!fs.readFileSync(path.join(profile,'quota.json'),'utf8').includes('demo-placeholder'));
  assert.equal(await ui("api.quota('read').then(c=>api.quota('test',{...c,url:c.url+'/other'})).then(r=>r.error)"),'key');
  manager.hide();
  for(testCase of ['custom','missing','offline','normal']){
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
      if(testCase==='custom')return content.includes('My AI')&&content.includes('15.25 USD')&&content;
      if(testCase==='missing')return content.includes('请先下载') && content.includes('ChatGPT/Codex') && content;
      return (testCase==='offline'?content.includes('暂无'):content.includes('80%')&&content.includes('32%')) && content;
    });
    assert.equal(BrowserWindow.getAllWindows().filter(w=>w.isVisible()).length, 2);
    const bounds = hint.getBounds();
    assert(bounds.width <= (testCase==='custom'?184:130) && bounds.height <= 64);
    const petBounds = pet.getBounds();
    assert(Math.abs(bounds.x - petBounds.x - petBounds.width) < 10);
    assert(values.length>0);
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
  if(testCase==='custom'){
    await ui("api.quota('save',{source:'codex'})");
    assert(!fs.readFileSync(path.join(profile,'quota.json'),'utf8').includes('secret'));
    server.close();manager.close();
  }
  }
  app.quit();
}).catch(e=>{
  // A Windows GUI launch can outlive its parent terminal.
  try{fs.writeSync(2,String(e.stack||e)+'\n');}catch{}
  app.exit(1);
});
