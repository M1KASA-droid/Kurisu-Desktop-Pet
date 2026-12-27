const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const phase=t=>t<45?t:t<54?45:Math.max(0,45-(t-54)*1.65)
run(__dirname,{name:'Time Reversal',n:91,shots:[15,33,49,66],
pose(t){let v=phase(t),s=key(v,0,0,9,1,45,1)
return {lean:-.085*s,nod:.17*s,hair:.055*s,blink:v>=12&&v<16,dip:14*sin(v*.14)*s,mouth:v>25?'pout':0}},
behind({t,group,line,dot,fade,cream,gold,ice,star}){
 const v=phase(t),s=key(v,0,0,12,1.04,16,1),col=t<48?gold:ice
 if(!s)return
 group(600,545,0,s,()=>{
 fade(.62,()=>dot(0,0,574,'#27213c',col,13))
 for(let i of [485,518,558,590])dot(0,0,i,null,col,i===518?12:4)
 for(let j=0;j<60;j++)group(0,0,j*PI/30,1,()=>line(j%5?'M0 -549 V-530':'M0 -553 V-491',col,j%5?5:14))
 for(let a of [v*.175,v*.036])group(0,0,a,1,()=>{line('M0 0 L0 -510',cream,16);star(0,-515,30,col)})
 })
},
front({t,group,shape,dot,star,fade,ice,gold,cream}){
 let f=phase(t)
 for(let i=0;i<8;i++){
 let v=clamp((f-i*2)/28),a=PI*.25*i+f*.04
 star(600+cos(a)*601*v,591+sin(a)*585*v,sin(v*PI)*45,t<48?gold:ice,a)}
 let s=key(t,44,0,49,1,56,1,69,0)
 if(s)group(613,794,0,s,()=>{dot(0,0,144,'#17243fdb',ice,9,82);for(let x of [-41,38])group(x,0,0,1,()=>shape('M-44 0 L29 -44 V44Z',cream))})
}})
