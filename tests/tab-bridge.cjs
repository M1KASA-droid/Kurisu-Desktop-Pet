const assert = require('node:assert/strict');
const {once} = require('node:events');
const fs = require('node:fs');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const {createBridge} = require('../src/tab-bridge');
const {petMenuPosition} = require('../src/interaction');
const manifest = require('../chrome-extension/manifest.json');
const sites = require('../chrome-extension/targets.json');
const id = createHash('sha256').update(Buffer.from(manifest.key, 'base64')).digest('hex')
  .slice(0,32).replace(/./g, n => String.fromCharCode(97 + parseInt(n,16)));
const area = {x:0,y:0,width:1200,height:800};
const pet = {x:400,y:200,width:100,height:200};
const size = {width:260,height:260};
assert.equal(petMenuPosition(pet,area,size,true).x,136);
assert.equal(petMenuPosition({...pet,x:20},area,size,true).x,124);
assert.equal(petMenuPosition(pet,area,size).x,504);

async function test() {
  const {server,activate} = createBridge(0);
  await once(server,'listening');
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const events = {addListener(){}};
  const actions = [];
  const chrome = {
    alarms:{create(){}, onAlarm:events},
    runtime:{onStartup:events,onInstalled:events,getURL:file => file},
    windows:{
      getAll:async () => [{id:1,focused:true},{id:2,state:'minimized'}],
      update:async (window,options) => actions.push([window,options])
    },
    tabs:{
      query:async ({url}) => url === sites.chatgpt + '*' ?
        [{id:7,windowId:2,url:sites.chatgpt+'c/123'}] : [],
      update:async tab => actions.push(tab),
      create:async options => actions.push(options.url)
    }
  };
  try {
    assert.equal((await fetch(base+'next',{method:'POST'})).status,403);
    vm.runInNewContext(fs.readFileSync(require.resolve('../chrome-extension/worker.js'),'utf8'),{
      chrome, AbortSignal, setTimeout(){},
      fetch:(url,options) => url === 'targets.json' ? Promise.resolve(Response.json(sites)) :
        fetch(base + new URL(url).pathname.slice(1), {...options, headers:{Origin:'chrome-extension://'+id}})
    });
    for (const target of ['chatgpt','github','chrome']) assert.ok(await activate(target));
    assert.deepEqual(JSON.parse(JSON.stringify(actions)), [
      7,[2,{state:'normal'}],[2,{focused:true}],sites.github,[1,{focused:true}],[1,{focused:true}]
    ]);
    await assert.rejects(activate('invalid'));
    console.log('PASS placement, origin filtering, tab reuse, restore, creation and Chrome focus');
  } finally {
    server.close();
    server.closeAllConnections();
  }
}
test().catch(error => { console.error(error); process.exitCode = 1; });
