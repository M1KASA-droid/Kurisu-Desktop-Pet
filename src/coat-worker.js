// Use the same bounded queue as the APNG decoder.
let scene, index=0, fps=24;
function skeptical(draw,pixels,size){
  const frame=draw(pixels),stage=createCanvas(size,size),ctx=stage.getContext('2d');
  return {count:41,tail:0,render(t){
    ctx.putImageData(new ImageData(frame(t,size),size,size),0,0);
    return stage.transferToImageBitmap();
  }};
}
self.onmessage=({data})=>{
  try {
    if(data.name){
      importScripts('wardrobe.js',data.regular?'regular-scenes.js':'coat-scenes.js');
      const {name,pixels,size}=data;
      if(special[name]) {scene=skeptical(special[name],pixels,size);fps=20;}
      else {
        const src=createCanvas(W,W);
        src.getContext('2d').putImageData(new ImageData(pixels,W,W),0,0);
        scene=makeScene(name,src,size);
      }
    }
    const {count,tail}=scene;
    for(let i=0;i<data.frames && index<count;i++){
      const image=scene.render(index);
      self.postMessage({image,index,count,tail,duration:1000/fps},[image]);
      index++;
    }
  } catch(error){ self.postMessage({error:error.message}); }
};
