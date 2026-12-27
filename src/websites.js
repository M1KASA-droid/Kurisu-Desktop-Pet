const fs=require('node:fs');
const {randomUUID}=require('node:crypto');
const builtins=require('../chrome-extension/targets.json');
const names={douyin:'Douyin',bilibili:'Bilibili',youtube:'YouTube',chatgpt:'ChatGPT',github:'GitHub',wikipedia:'Wikipedia'};
const limit=10;

function parseSite(input){
  const text=String(input.url||'').trim();
  if(!text || text.length>2048 || /[\x00-\x1f\\]/.test(text))throw Error('invalid');
  let address;
  try{
    address=new URL(/^[a-z][\w+.-]*:/i.test(text) && !/^[\w.-]+:\d+(?:\/|$)/.test(text)?text:'https://'+text);
  }catch{throw Error('invalid');}
  const {protocol,username,password,hostname,href}=address;
  if(!['https:','http:'].includes(protocol) || username || password ||
    (!hostname.includes('.') && hostname!=='localhost' && !hostname.startsWith('[')))throw Error('invalid');
  const name=String(input.name||'').trim().slice(0,32) || hostname.replace(/^www\./,'').slice(0,32);
  const preset=Object.keys(names).find(key=>builtins[key]===href);
  const id=preset || (/^site-[a-f0-9-]{36}$/.test(input.id)?input.id:'site-'+randomUUID());
  return {id,name,url:href};
}
function createSites(file){
  let sites=Object.entries(names).map(([id,name])=>({id,name,url:builtins[id]}));
  try{
    const stored=JSON.parse(fs.readFileSync(file,'utf8')).map(parseSite);
    if(stored.length>limit || new Set(stored.map(s=>s.id)).size!==stored.length)throw Error('invalid');
    sites=stored;
  }catch(e){if(e.code!=='ENOENT')console.warn('Could not load website shortcuts',e.message);}
  function change(edit){
    let next;
    if(edit.remove){
      if(!sites.some(s=>s.id===edit.remove))throw Error('missing');
      next=sites.filter(s=>s.id!==edit.remove);
    }else{
      if(sites.length>=limit)throw Error('limit');
      const site=parseSite({name:edit.name,url:edit.url});
      if(sites.some(s=>s.url===site.url))throw Error('duplicate');
      next=[...sites,site];
    }
    fs.writeFileSync(file+'.tmp',JSON.stringify(next,null,2));
    fs.renameSync(file+'.tmp',file);
    sites=next;
  }
  return {change,get items(){return sites;}};
}

// Only request an image at the selected origin, without cookies or page paths.
async function fetchIcon(url){
  const res=await fetch(new URL('/favicon.ico',url),{
    redirect:'error',credentials:'omit',signal:AbortSignal.timeout(3500)
  });
  const max=256*1024;
  if(!res.ok || Number(res.headers.get('content-length'))>max){await res.body?.cancel();return null;}
  const chunks=[];
  let size=0;
  for await(const chunk of res.body){
    size+=chunk.length;
    if(size>max)return null;
    chunks.push(chunk);
  }
  const bytes=Buffer.concat(chunks);
  const type=bytes.toString('hex',0,4)==='00000100'?'x-icon':
    bytes.toString('hex',0,4)==='89504e47'?'png':
    bytes.toString('hex',0,3)==='ffd8ff'?'jpeg':null;
  return type?'data:image/'+type+';base64,'+bytes.toString('base64'):null;
}
module.exports={createSites,fetchIcon};
