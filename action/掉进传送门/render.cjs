const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const open=t=>key(t,0,0,10,1.04,15,1,78,1,89,0)
run(__dirname,{name:'Wrong Exit',n:99,shots:[12,26,51,67],
pose(t){let f=clamp((t-17)/17),rise=key(t,37,0,45,.35,56,.36,66,1.08,71,.964,76,1)
return {y:t<35?1390*f*f:1380*(1-rise),nod:key(t,0,0,12,.13,18,0,44,-.14,56,.15,68,-.09,78,0),fly:.21*sin(PI*f),hair:-.08*sin(PI*f),blink:t>16&&t<23||t>=67&&t<72,mouth:t>15&&t<33?17:0}},
behind({t,dot,fade,ice,cream}){let f=open(t);if(f){dot(600,1243,479*f,'#221342',ice,13,60*f);dot(600,1243,420*f,'#110d23','#9768ff',6,42*f)}},
clip({c,t}){if(t>=15&&t<77){c.beginPath();c.rect(-142,-191,1500,1440);c.clip()}},
front({t,c,group,star,line,ice,cream}){
 let f=open(t);if(!f)return
 group(600,1243,0,f,()=>{line('M-479 0 C-479 81 479 81 479 0',ice,13);line('M-414 0 C-414 58 414 58 414 0','#aa66ff',9)})
 for(let i=0;i<15;i++){let a=i*PI*2/15+t*.14;star(600+451*cos(a)*f,1241+63*sin(a)*f,f*(10+8*sin(i+t*.26)),cream,a)}
}})
