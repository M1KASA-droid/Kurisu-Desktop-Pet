const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const show=t=>key(t,0,0,13,1,68,1,82,0)
const bite=t=>key(t,46,0,51,1,69,1,76,0)
const fly=t=>clamp((t-26)/25)
function bread({group,shape,line,dot,cream,ink,gold},size){
if(!size)return
group(0,0,0,size,()=>{
shape('M-88 -49 C-163 -143 163 -143 88 -49 V95 Q88 111 72 111 H-72 Q-88 111 -88 95Z','#d38649',ink,7)
shape('M-71 -54 C-131 -120 131 -120 71 -54 V91 H-71Z','#ffe5ad')
dot(0,5,48,cream,null,0,40)
dot(3,5,24,gold,'#ec9437',4)
dot(9,-3,7,cream)
})}
run(__dirname,{name:'Breakfast Express',n:91,shots:[23,36,48,63],
pose(t){let u=show(t),b=bite(t);return{x:-116*u,lean:key(t,0,0,24,.07,35,-.083,50,.10,57,-.01,79,0),nod:key(t,0,0,24,.12,36,-.16,50,.06,60,-.09,83,0),dip:key(t,0,0,23,39,32,0,54,42,64,0),hair:.066*sin(.23*t)*u,blink:t>=49&&t<57,mouth:t>41&&t<54?17:t>=76&&t<85?'smile':0,blush:.74*b}},
front(e){
let {t,group,line,shape,dot,ink,cream,ice,gold,rose,fade}=e
let u=show(t);if(!u)return
let q=fly(t),b=bite(t)
if(t>=26&&t<=50)group(1008-470*q**3,940-305*q-628*4*q*(1-q),PI*2*q,.96-.36*q,()=>bread(e,1))
group(1008,1238,.035*sin(t*2)*key(t,12,0,23,1,29,0),u,()=>{
for(let i of [-1,1])dot(116*i,-10,32,ink,null,0,20)
shape('M-193 -28V-211 Q-193 -282 -117 -282 H117 Q193 -282 193 -211 V-28Z','#66bab1',ink,9)
line('M-129 -248H129',ink,30)
line('M-172 -180V-70',ice,12)
let y=key(t,0,-182,14,-94,24,-94,27,-190)
line('M136 -199V-79',ink,11)
line('M136 '+y+' h85',ink,25)
dot(210,y,30,rose,ink,6,19)
dot(-18,-139,59,cream,ink,7)
group(-18,-139,key(t,14,-1,26,1.6,28,-1),1,()=>line('M0 0V-39',ink,10))
})
},
expression(e){let {t,group,dot,gold}=e
if(t>=51&&t<76)group(621,546+61*key(t,51,1,63,1,68,.63,72,.62,76,0)+7*sin(t*.87),.08*sin(t*.67),.59,()=>bread(e,key(t,51,1,63,1,68,.63,72,.62,76,0)))
if(t>=65&&t<80)for(let i=0;i<7;i++)dot(621+sin(i*11)*(t-64)*7,554+(t-64)**2*.94+i*5,6*(80-t)/15,gold)
}})
