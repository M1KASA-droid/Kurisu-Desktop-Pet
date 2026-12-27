'use strict';
const fs=require('node:fs');
const presets={
  deepseek:{name:'DeepSeek',url:'https://api.deepseek.com/user/balance'},
  openrouter:{name:'OpenRouter',url:'https://openrouter.ai/api/v1/key'}
};
function fail(reason){throw Object.assign(Error(reason),{reason});}
function config(input){
  if(input?.source==='codex')return {source:'codex'};
  const source=input?.source;
  if(Object.hasOwn(presets,source))return {source,...presets[source],auth:'Bearer'};
  if(source!=='custom')fail('format');
  let url;
  try{url=new URL(input.url);}catch{fail('url');}
  if(url.href.length>1024||url.username||url.password||url.search||url.hash||
     !(url.protocol==='https:'||url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname)))fail('url');
  const {auth,path,total}=input;
  if(!['Bearer','x-api-key','api-key','none'].includes(auth))fail('auth');
  for(const field of [path,total||undefined]){
    if(field!==undefined&&(typeof field!=='string'||field.length>160||!/^[\w-]+(\.[\w-]+)*$/.test(field)))fail('format');
  }
  if(!path)fail('format');
  return {source,url:url.href,auth,path,total:total||'',name:String(input.name||url.hostname).slice(0,22),unit:String(input.unit||'').slice(0,10)};
}
function numeric(value){
  if(typeof value==='string'&&/^-?\d+(\.\d+)?$/.test(value.trim()))value=Number(value);
  if(!Number.isFinite(value))fail('format');
  return value;
}
function field(obj,path){
  for(const key of path.split('.')){
    if(!obj||typeof obj!=='object'||!Object.hasOwn(obj,key))fail('format');
    obj=obj[key];
  }
  return numeric(obj);
}
function parse(c,obj){
  const fmt=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:8}).format(n);
  if(c.source==='deepseek'){
    if(!Array.isArray(obj?.balance_infos)||!obj.balance_infos.length)fail('format');
    return obj.balance_infos.slice(0,2).map(row=>{
      if(!['USD','CNY'].includes(row?.currency))fail('format');
      return fmt(numeric(row.total_balance))+' '+row.currency;
    });
  }
  if(c.source==='openrouter'){
    if(obj?.data?.limit_remaining===null)return ['unlimited'];
    return [fmt(numeric(obj?.data?.limit_remaining))+' USD'];
  }
  const n=field(obj,c.path);
  return [(fmt(c.total?field(obj,c.total)-n:n)+' '+c.unit).trim()];
}
function createQuota(file,storage,request=fetch){
  let current={source:'codex'},revision=0,active;
  if(fs.existsSync(file)){
    try{const raw=JSON.parse(fs.readFileSync(file,'utf8'));current={...config(raw),secret:raw.secret};}
    catch{current={source:'invalid'};}
  }
  function info(){
    const {secret,...publicInfo}=current;
    return {...publicInfo,hasKey:!!secret};
  }
  async function draft(input){
    const c=config(input);
    if(c.source==='codex'||c.auth==='none')return c;
    if(input.key){
      const key=input.key.trim();
      if(!/^[!-~]{1,4096}$/.test(key))fail('auth');
      try{
        if(!await storage.isAsyncEncryptionAvailable())fail('storage');
        c.secret=(await storage.encryptStringAsync(JSON.stringify([c.url,c.auth,key]))).toString('base64');
      }catch{fail('storage');}
    }else if(current.secret&&current.url===c.url&&current.auth===c.auth)c.secret=current.secret;
    else fail('key');
    return c;
  }
  async function query(c,signal){
    if(c.source==='invalid')fail('format');
    const headers={Accept:'application/json'};
    if(c.secret){
      let tuple;
      try{tuple=JSON.parse((await storage.decryptStringAsync(Buffer.from(c.secret,'base64'))).result);}
      catch{fail('storage');}
      if(tuple[0]!==c.url||tuple[1]!==c.auth)fail('key');
      if(c.auth==='Bearer')headers.Authorization='Bearer '+tuple[2];
      else headers[c.auth]=tuple[2];
    }else if(c.auth!=='none')fail('key');
    const response=await request(c.url,{headers,signal,redirect:'error',credentials:'omit',cache:'no-store'});
    if(!response.ok){
      await response.body?.cancel().catch(()=>{});
      fail([401,403].includes(response.status)?'auth':response.status===429?'rate':'network');
    }
    if(!response.body)fail('format');
    const reader=response.body.getReader(),chunks=[];
    let size=0;
    try{
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        if((size+=value.byteLength)>262144)fail('format');
        chunks.push(value);
      }
    }finally{await reader.cancel().catch(()=>{});}
    let obj;
    try{obj=JSON.parse(Buffer.concat(chunks).toString());}catch{fail('format');}
    return parse(c,obj);
  }
  async function read(c=current){
    const controller=new AbortController();
    if(c===current)active=controller;
    const timer=setTimeout(()=>controller.abort(),10000);
    const result={source:c.source,name:c.name};
    try{return {...result,lines:await query(c,controller.signal)};}
    catch(e){return {...result,error:e.reason||'network'};}
    finally{clearTimeout(timer);if(active===controller)active=null;}
  }
  async function manage(action,input){
    if(action==='read')return info();
    if(action==='test')return read(await draft(input));
    if(action!=='save')fail('format');
    const id=++revision,c=await draft(input);
    if(id!==revision)fail('network');
    try{
      fs.writeFileSync(file+'.tmp',JSON.stringify(c),{mode:0o600});
      fs.renameSync(file+'.tmp',file);
    }catch{fail('storage');}
    active?.abort();current=c;
    return info();
  }
  return {info,read,manage};
}
module.exports={createQuota,parse,config};
