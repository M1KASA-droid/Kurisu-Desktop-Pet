importScripts('../src/wardrobe.js','../src/coat-scenes.js');
self.onmessage=async ({data})=>{
  const sheet=createCanvas(1000,800),ctx=sheet.getContext('2d');
  ctx.fillStyle='#353442';ctx.fillRect(0,0,1000,800);
  let slot=0;
  const src=createCanvas(W,W);
  src.getContext('2d').putImageData(new ImageData(data,W,W),0,0);
  for(const [name,info] of Object.entries(scenes)){
    try {
      const scene=makeScene(name,src,480);
      const spec=info.create();
      const shots=new Set([0,...(spec.shots||[]),Math.floor(scene.count/2),scene.count-1]);
      for(let t=0;t<scene.count;t++){
        if(spec.post || shots.has(t)){
          const frame=scene.render(t);
          if(t===Math.floor(scene.count/2) && info.create.toString().includes('#f8faff')){
            ctx.drawImage(frame,70,110,340,340,slot%6*166,Math.floor(slot/6)*133,133,133);
            slot++;
          }
          frame.close();
        }
        else spec.pose(t);
      }
    } catch(e){postMessage({error:name+' '+e.stack});return;}
  }
  // Full-frame clips have their own playback check in --coat.
  const preview=new FileReaderSync().readAsDataURL(await sheet.convertToBlob()).split(',')[1];
  postMessage({count:Object.keys(scenes).length+Object.keys(special).length,preview});
};
