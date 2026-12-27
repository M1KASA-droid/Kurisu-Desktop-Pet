const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
app.setPath('userData',fs.mkdtempSync(path.join(os.tmpdir(),'kurisu-qa-')));
app.whenReady().then(async()=>{
  const w=new BrowserWindow({show:false,webPreferences:{backgroundThrottling:false}});
  w.webContents.on('console-message',e=>console.log(e.message));
  fs.writeFileSync('dist/check.html','<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'self\'">');
  await w.loadFile(path.resolve('dist/check.html'));
  const result=await w.webContents.executeJavaScript(`(async()=>{
    const image=new Image();
    image.src='Kurisu/resources/app/picture/amadeus-default.png';
    await image.decode();
    const canvas=new OffscreenCanvas(1254,1254);
    const ctx=canvas.getContext('2d');
    ctx.drawImage(image,0,0);
    const pixels=ctx.getImageData(0,0,1254,1254).data;
    const rows=[];
    for(const regular of [true,false]){
      const worker=new Worker('../tests/release-worker.js');
      rows.push(await new Promise((resolve,reject)=>{
        worker.onerror=e=>reject(Error(e.message));
        worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data);
        worker.postMessage({regular,pixels});
      }));
      worker.terminate();
    }
    return rows;
  })()`);
  for(const {mode,count,ms,preview} of result){
    fs.writeFileSync('dist/'+mode+'.png',Buffer.from(preview,'base64'));
    console.log(mode,count,ms);
    if(count!==require('../src/action-library').listActions().length)throw Error('Missing actions');
  }
  app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});
