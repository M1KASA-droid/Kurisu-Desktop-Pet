'use strict';
const fs=require('node:fs');

function fail(code){throw Object.assign(new Error(code),{reason:code});}
function endpoint(value){
  if(typeof value!=='string'||value.length>1024)fail('address');
  let u;
  try{u=new URL(value.trim());}catch{fail('address');}
  const local=['localhost','127.0.0.1','[::1]'].includes(u.hostname);
  if(u.username||u.password||u.search||u.hash||!(u.protocol==='https:'||local&&u.protocol==='http:'))fail('address');
  u.pathname=u.pathname.replace(/\/+$/,'');
  if(!u.pathname.endsWith('/chat/completions'))u.pathname=(u.pathname==='/'?'/v1':u.pathname)+'/chat/completions';
  return u.href;
}
async function complete(config,key,messages,signal,emit,request){
  const headers={'Content-Type':'application/json'};
  if(key)headers.Authorization='Bearer '+key;
  const res=await request(config.url,{method:'POST',headers,signal,redirect:'error',credentials:'omit',cache:'no-store',
    body:JSON.stringify({model:config.model,messages,stream:config.stream})});
  if(!res.ok){
    await res.body?.cancel().catch(()=>{});
    fail([401,403].includes(res.status)?'auth':res.status===429?'limit':[400,404,422].includes(res.status)?'model':'network');
  }
  const sse=res.headers.get('content-type')?.includes('text/event-stream');
  let answer='',pending='',bytes=0;
  const decoder=new TextDecoder();
  function accept(raw){
    let obj;
    try{obj=JSON.parse(raw);}catch{fail('format');}
    if(obj.error)fail('model');
    const choice=obj.choices?.[0];
    const part=choice?.delta?.content??choice?.message?.content;
    if(typeof part!=='string'||!part)return;
    if(answer.length+part.length>32000)fail('long');
    answer+=part;
    emit(part);
  }
  function line(raw){
    if(!raw.startsWith('data:'))return false;
    const value=raw.slice(5).trim();
    if(value==='[DONE]')return true;
    if(value)accept(value);
    return false;
  }
  const reader=res.body.getReader();
  try{
    let finished=false;
    while(!finished){
      const {value,done}=await reader.read();
      if(done){pending+=decoder.decode();break;}
      if((bytes+=value.byteLength)>2*1024*1024)fail('long');
      pending+=decoder.decode(value,{stream:true});
      if(sse){
        const rows=pending.split('\n');pending=rows.pop();
        finished=rows.some(line);
      }
    }
    if(!sse)accept(pending);
    else if(!finished&&pending.trim())line(pending);
    if(!answer.trim())fail('format');
    return answer;
  }finally{await reader.cancel().catch(()=>{});}
}
function createChat(file,storage,request=fetch){
  let config,history=[],active,testing,revision=0;
  try{
    const c=JSON.parse(fs.readFileSync(file,'utf8'));
    if(c.url===endpoint(c.url)&&typeof c.model==='string'&&c.model.trim())config=c;
  }catch{}
  function summary(){
    const {secret,...info}=config||{};
    return {...info,configured:!!config,hasKey:!!secret};
  }
  async function draft(input){
    const url=endpoint(input.url);
    const model=String(input.model||'').trim(),prompt=String(input.prompt||'').trim();
    if(!model||model.length>150||prompt.length>1200)fail('model');
    let secret=config?.secret||'';
    if(input.key){
      const key=input.key.trim();
      if(!/^[!-~]{1,4096}$/.test(key))fail('auth');
      try{
        if(!await storage.isAsyncEncryptionAvailable())fail('storage');
        secret=(await storage.encryptStringAsync(key)).toString('base64');
      }catch{fail('storage');}
    }else if(secret&&url!==config.url)fail('rekey');
    return {url,model,prompt,stream:input.stream!==false,secret};
  }
  async function unlock(c){
    if(!c.secret)return '';
    try{return (await storage.decryptStringAsync(Buffer.from(c.secret,'base64'))).result;}catch{fail('storage');}
  }
  function cancel(){active?.abort();active=null;}
  function clear(){cancel();history=[];}
  async function save(input){
    const rev=++revision;
    const next=input?await draft(input):null;
    if(rev!==revision)fail('stopped');
    if(next){
      fs.writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600});
      fs.renameSync(file+'.tmp',file);
    }else fs.rmSync(file,{force:true});
    testing?.abort();clear();config=next;
    return summary();
  }
  async function run(messages,emit,test){
    const c=test?await draft(test):config;
    if(!c)fail('setup');
    if(test?testing:active)fail('busy');
    const controller=new AbortController();
    if(test)testing=controller;else active=controller;
    let timedOut=false;
    const timer=setTimeout(()=>{timedOut=true;controller.abort();},test?25000:90000);
    try{
      const result=await complete(c,await unlock(c),messages,controller.signal,part=>{
        if(!controller.signal.aborted)emit(part);
      },request);
      if(controller.signal.aborted)fail('stopped');
      return result;
    }catch(e){
      if(controller.signal.aborted)fail(timedOut?'timeout':'stopped');
      throw e;
    }finally{
      clearTimeout(timer);
      if(test&&testing===controller)testing=null;
      if(!test&&active===controller)active=null;
    }
  }
  async function send(text,language,emit){
    if(typeof text!=='string'||!text.trim()||text.length>4000)fail('long');
    const user={role:'user',content:text.trim()};
    const system={role:'system',content:'You are Kurisu, a curious, warm, witty desktop companion. Keep replies concise. You cannot see or control the computer. Respond in '+({zh:'Chinese',ja:'Japanese',en:'English'}[language]||'Chinese')+'.\n'+(config?.prompt||'')};
    const context=[];
    let remaining=16000;
    for(let i=history.length-2;i>=0;i-=2){
      remaining-=history[i].content.length+history[i+1].content.length;
      if(remaining<0)break;
      context.unshift(history[i],history[i+1]);
    }
    const started=config;
    const answer=await run([system,...context,user],emit);
    if(started!==config)fail('stopped');
    history=[...history.slice(-18),user,{role:'assistant',content:answer}];
  }
  return {summary,save,clear,cancel,send,history:()=>history,stopTest:()=>testing?.abort(),
    test:async input=>{await run([{role:'user',content:'Reply only with OK.'}],()=>{},input);}};
}
module.exports={createChat,endpoint};
