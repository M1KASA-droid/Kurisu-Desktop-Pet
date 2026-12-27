const {app,BrowserWindow,Tray,globalShortcut,powerMonitor}=require('electron');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http');
const assert=require('node:assert/strict'),delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kurisu-chat-'));
process.env.DESKTOP_PET_DATA_DIR=dir;
fs.writeFileSync(path.join(dir,'fullscreen.json'),'false');
let calls=[],tray;
const secret='demo-only-placeholder';
const server=http.createServer(async(req,res)=>{
  let body='';
  for await(const b of req)body+=b;
  const p=JSON.parse(body);
  calls.push(p);
  if(req.headers.authorization!=='Bearer '+secret){res.writeHead(401);res.end();return;}
  const last=p.messages.at(-1).content;
  if(last==='offline'){res.writeHead(503);res.end();return;}
  if(!p.stream){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({choices:[{message:{content:'OK'}}]}));return;}
  res.writeHead(200,{'Content-Type':'text/event-stream'});
  const reply=last.includes('break')?'Tea, a stretch, and a minute away from that screen. I’ll keep your spot.':last.includes('you?')?'I’ll be right here. Someone has to keep an eye on your experiments.':'OK';
  for(const word of reply.split(' ')){
    res.write('data: '+JSON.stringify({choices:[{delta:{content:word+' '}}]})+'\n\n');
    if(last==='stop'){return;}
    await delay(24);
  }
  res.end('data: [DONE]\n\n');
});
server.listen(0,'127.0.0.1');
Tray.prototype.setContextMenu=m=>{tray=m};
globalShortcut.register=()=>true;
powerMonitor.getSystemIdleTime=()=>0;
require('../src/chrome').startBridge=()=>{};
require('../src/fullscreen').watch=cb=>{cb(false);return ()=>{};};
require('../src/main');
async function wait(fn){
  for(let i=0;i<140;i++){const v=await fn();if(v)return v;await delay(60);}
  throw Error('Timeout '+fn);
}
app.whenReady().then(async()=>{
  const capture=async(w,name)=>{
    if(!process.env.KURISU_CAPTURE)return;
    w.webContents.setBackgroundThrottling(false);
    w.webContents.invalidate();
    await delay(670);
    const image=await w.webContents.capturePage(undefined,{stayHidden:true,stayAwake:true});
    fs.writeFileSync(path.join(process.env.KURISU_CAPTURE,name+'.png'),image.toPNG());
  };
  const find=file=>BrowserWindow.getAllWindows().find(w=>w.webContents.getURL().split('?')[0].endsWith('/'+file+'.html')&&!w.webContents.isLoading());
  const pet=await wait(()=>find('pet'));
  const run=code=>pet.webContents.executeJavaScript(code);
  await wait(()=>run('!!player'));
  await run('api.menu()');
  let m=await wait(()=>find('pet-menu'));
  await m.webContents.executeJavaScript("document.querySelector('#chat').click()").catch(()=>{});
  let win=await wait(()=>find('chat'));
  const chat=s=>win.webContents.executeJavaScript(s).catch(e=>{console.error('chat script',s.slice(0,40));throw e});
  await wait(()=>chat("$('#setup').textContent"));
  await chat("$('#setup').click()");
  const manager=await wait(()=>find('manager'));
  const ui=s=>manager.webContents.executeJavaScript(s).catch(e=>{console.error('manager script',s.slice(0,25));throw e});
  await wait(()=>ui("!!$('#ai-url')"));
  assert.equal(await ui("$('#ai-save').textContent"),'保存并聊天');
  await ui("save({language:'en'})");
  await wait(()=>ui("!!$('#ai-url')"));
  await chat("$('#close').click()").catch(()=>{});
  await wait(()=>win.isDestroyed());
  await capture(manager,'empty');
  const url='http://127.0.0.1:'+server.address().port+'/v1';
  await ui("$('#ai-url').value="+JSON.stringify(url)+";$('#ai-model').value='kurisu-local';$('#ai-key').value='"+secret+"';$('#ai-prompt').value='Be curious, kind and a little witty.'");
  await capture(manager,'filled');
  await ui("$('#ai-test').click()");
  await wait(()=>ui("$('#status').textContent.includes('Connected')"));
  assert(!fs.existsSync(path.join(dir,'chat.json')));
  await capture(manager,'tested');
  await ui("$('#ai-save').click()");
  win=await wait(()=>find('chat'));
  await wait(()=>chat("!!config.configured"));
  assert(!fs.readFileSync(path.join(dir,'chat.json'),'utf8').includes(secret));
  assert(!JSON.stringify(await ui("api.ai('read')")).includes(secret));
  assert.equal((await ui("api.ai('test',{url:'https://other.invalid/v1',model:'a'})")).error,'rekey');
  assert.equal((await ui("api.ai('test',{url:'http://other.invalid/v1',model:'a'})")).error,'address');
  await chat("$('#close').click()").catch(()=>{});
  await wait(()=>win.isDestroyed());
  manager.hide();
  await run('api.menu()');
  m=await wait(()=>find('pet-menu'));
  await capture(m,'menu');
  await m.webContents.executeJavaScript("document.querySelector('#chat').click()").catch(()=>{});
  win=await wait(()=>find('chat'));
  await wait(()=>chat("!!config.configured"));
  await capture(win,'ready');
  const type=msg=>chat('input.value='+JSON.stringify(msg)+';controls()');
  const submit=()=>chat("$('form').requestSubmit()");
  const done=()=>wait(()=>chat('!current'));
  await type('Any ideas for a quick break?');
  await capture(win,'question');
  await submit();await done();
  assert(await chat("log.textContent.includes('Tea')"));
  await capture(win,'answer');
  await type('And you?');await submit();await done();
  assert.equal(calls.at(-1).messages.length,4);
  await capture(win,'second');
  await type('stop');await submit();await wait(()=>chat("current?.node.textContent"));await submit();await done();
  await type('offline');await submit();await done();assert.equal(await chat("input.value"),'offline');
  await chat("$('#clear').click()");
  assert.equal(await chat("log.children.length"),0);
  await ui("save({language:'ja'})");
  await wait(()=>chat("config.language==='ja'"));
  await wait(()=>ui("!!$('#ai-url')"));
  await ui("$('#ai-stream').click();$('#ai-save').click()");
  await wait(()=>chat("config.stream===false"));
  await type('test');await submit();await done();
  assert.equal(calls.at(-1).messages.length,2);
  assert(await chat("log.textContent.includes('OK')"));
  await ui("api.ai('remove')");
  await wait(()=>chat("!config.configured"));
  assert(!fs.existsSync(path.join(dir,'chat.json')));
  console.log('PASS setup, encrypted key, URL binding, menu, streaming, context, cancellation, retry, JSON, language and removal');
  server.close();app.quit();
}).catch(e=>{console.error(e);app.exit(1)});
