const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const ride=t=>key(t,0,0,13,1,71,1,84,0)
const turn=t=>t*.265
const roll=t=>ride(t)*sin(turn(t))
run(__dirname,{name:'One Wheel',n:94,shots:[17,31,48,68],
pose(t){let u=ride(t),v=roll(t)
return {zoom:1-.23*u,x:119*u*sin(t*.106),y:-160*u-46*Math.abs(v),lean:.134*v,nod:-.22*roll(t-2),step:91*v,feet:.09*u,hair:-.102*roll(t-3),dip:18*u,blink:t>=26&&t<31||t>57&&t<62,mouth:t>=12&&t<42?13:t>54&&t<74?'smile':0}},
behind({p,t,group,line,dot,ink,cream,gold,ice}){
let u=ride(t);if(!u)return
group(600+p.x,1246,0,u,()=>{
group(0,-153,turn(t),1,()=>{
dot(0,0,134,'#c3ebfd36',ink,36)
dot(0,0,118,null,ice,9)
for(let i=0;i<8;i++)group(0,0,i*PI/4,1,()=>line('M0 0 V-112',cream,6))
dot(0,-134,12,gold)
})
line('M0 -153 V-409',ink,36);line('M0 -153 V-409','#9aa7bc',19)
dot(0,-153,28,gold,ink,7)
for(let i of [-1,1]){
let y=-159-46*Math.abs(sin(turn(t)))-91*Math.max(0,i*sin(turn(t)))
line('M0 -153 L'+(i*73)+' '+y,ink,13)
group(73*i,y,0,1,()=>line('M-42 0 H42',gold,17))
}
})
},
front({t,group,shape,ice,cream,star}){
let f=key(t,12,0,18,1,39,1,50,0)
if(f)group(1062,347+22*sin(.5*t),.35,f,()=>shape('M0 -62 Q66 25 0 49 Q-67 29 0 -62',ice,cream,7))
for(let i=0;i<3;i++)star(81+72*i,453-i*98,key(t-i*2,56,0,61,34,68,0))
}})
