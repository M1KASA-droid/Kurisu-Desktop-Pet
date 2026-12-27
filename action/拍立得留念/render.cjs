const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
let print
run(__dirname,{name:'Instant Keepsake',n:96,shots:[19,39,56,71],
pose(t){let a=key(t,0,0,17,-.11,26,-.11,34,0,50,.117,68,.098,84,0)
return {lean:a*.6,nod:a,hair:-a*.4,blink:t>24&&t<31||t>65&&t<69,mouth:t>=14&&t<26||t>=58&&t<77?'smile':0,blush:key(t,9,0,19,.64,35,.23,58,.88,82,0)}},
post({t,c,stage,ratio,createCanvas,fade,line,shape,group,cream,ink,rose,dot,star}){
if(t===22){print=createCanvas(172*ratio,180*ratio)
let q=print.getContext('2d');q.fillStyle='#abc9d6';q.fillRect(0,0,print.width,print.height);q.drawImage(stage,78*ratio,43*ratio,264*ratio,276*ratio,0,0,print.width,print.height);q.getImageData(0,0,print.width,print.height)}
let frame=key(t,0,0,8,1,22,1,26,0)
if(frame)fade(frame,()=>{
for(let i of [-1,1])for(let j of [-1,1])group(209+i*133,180+j*138,0,i,()=>line('M-31 0 H0 V-31',cream,4),j)
dot(55,39,6,rose)})
if(t>=22&&t<30)fade(key(t,22,0,24,.85,30,0),()=>dot(217,201,173,'#ffffff'))
if(t<28)return
let s=key(t,28,0,43,1.12,49,1,74,1,88,0)
if(!s)return
group(393,386-60*s,.22-.42*sin(.124*t)*.25,s*.57,()=>{
shape('M-99 -111 H99 V130 H-99Z','#fff6de',ink,4)
shape('M-86 -98 H86 V82 H-86Z','#3d343b')
fade(key(t,41,0,60,1),()=>c.drawImage(print,-86,-98,172,180))
shape('M0 121 C-50 91 -10 79 0 99 C14 76 47 95 0 121',rose)
})
for(let i=0;i<3;i++)star(338+i*50,237-(i%2)*19,key(t-i*3,55,0,60,15,67,0))
}})
