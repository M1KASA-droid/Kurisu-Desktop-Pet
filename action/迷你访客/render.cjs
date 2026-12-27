const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const travel=t=>[key(t,0,-73,22,157,49,136,71,1060,91,1165,105,1347),key(t,0,1090,20,660,42,470,54,128,64,114,77,443,90,436,106,915)+17*sin(t*.39)]
run(__dirname,{name:'Little Visitor',n:115,shots:[18,42,60,85],
pose(t){const a=t=>key(t,0,0,19,-.063,39,-.1,53,-.032,74,.118,90,.093,106,0);return {lean:.51*a(t),nod:a(t-3),hair:-a(t-6)*.5,blink:t>46&&t<51||t>=89&&t<93,mouth:t>65&&t<97?'smile':0}},
front({t,group,shape,dot,line,ice,cream,ink,gold,rose,star}){
 const [x,y]=travel(t),s=key(t,0,0,8,.89,48,1,58,.75,70,1,96,.91,106,0)
 if(!s)return
 group(x,y,.12*sin(t*.29),s,()=>{
 for(let i of [-1,1])group(i*96,3,i*.34*sin(t*.36),1,()=>dot(0,0,24,gold,ink,7,40))
 line('M0 -50 L0 -103',ink,8);dot(0,-110,15,rose,ink)
 shape('M-92 -12 Q-92 -78 -16 -78 H18 Q96 -78 96 -12 V17 Q96 77 12 77 H-13 Q-92 77 -92 17Z',cream,ink,8)
 dot(0,-3,79,'#22203a',null,0,54)
 for(let j of [-1,1])dot(j*33,-9,9,ice,null,0,t%29<3?3:20)
 line('M-12 9 Q0 22 12 9',ice,5)
 for(let i=0;i<3;i++)dot(0,92+i*29,10-i*2,ice,null,0,12+5*sin(t*.69-i))
 })
 for(let i=0;i<3;i++){
 let v=key(t-i*4,24,0,28,1,35,0)
 if(v)group(x+83+i*39,y-142-i*20,0,v,()=>line('M0 0 Q30 29 0 57',gold,10))}
 let v=key(t,74,0,80,1,89,1,96,0)
 if(v)group(1010,212,.1,v*.58,()=>shape('M0 74 C-192 -57 -34 -129 0 -52 C46 -132 174 -39 0 74',rose,cream,9))
}})
