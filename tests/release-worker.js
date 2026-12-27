onmessage=async({data:{regular,pixels}})=>{
  const mode=regular?'regular':'coat';
  let current='';
  try{
    const root='../dist/Kurisu/resources/app/src/';
    importScripts(root+'wardrobe.js',root+mode+'-scenes.js');
    const src=createCanvas(W,W);
    src.getContext('2d').putImageData(new ImageData(pixels,W,W),0,0);
    const sheet=createCanvas(800,400),out=sheet.getContext('2d');
    const picks=['蝴蝶着陆','即兴弹唱','双板滑雪','纸飞机来信','听诊电脑','踩水坑','一笔画心','弹簧踏板'];
    const times=[];
    for(const [name,info] of Object.entries(scenes)){
      current=name;
      const scene=makeScene(name,src,560),spec=info.create();
      const middle=Math.floor(scene.count/2);
      for(let i=0;i<scene.count;i++){
        if(i!==0 && i!==middle && i!==scene.count-1 && !spec.post && !spec.shots?.includes(i)){
          spec.pose(i);continue;
        }
        const start=performance.now();
        const image=scene.render(i);
        times.push(performance.now()-start);
        const slot=picks.indexOf(name);
        if(i===middle && slot>=0)out.drawImage(image,slot%4*200,Math.floor(slot/4)*200,200,200);
        image.close();
      }
    }
    times.sort((a,b)=>a-b);
    const preview=new FileReaderSync().readAsDataURL(await sheet.convertToBlob()).split(',')[1];
    postMessage({mode,count:Object.keys(scenes).length+Object.keys(special).length,
      ms:[.5,.95,.99].map(t=>times[Math.floor(times.length*t)]),preview});
  }catch(e){postMessage({error:current+' '+e.stack});}
};
