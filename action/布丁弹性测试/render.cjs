const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const wobble=t=>key(t,0,0,15,1,45,.36,51,1,75,0)*sin(t*.59)
const tray=t=>key(t,0,0,13,1,67,1,81,0)
run(__dirname,{name:'Pudding Physics',n:89,shots:[12,26,50,63],
pose(t){let u=tray(t),q=wobble(t-3);return {nod:-.086*u+.076*q,lean:-.041*u,hair:-.064*q,dip:22*u+13*q,blink:t>46&&t<52,mouth:t>47&&t<55?13:t>55&&t<71?'smile':0}},
front({t,group,shape,dot,line,cream,ink,gold,rose,star}){
let u=tray(t),q=wobble(t)
if(!u)return
group(119,1231,0,u,()=>{
dot(0,-5,224,'#98d8ea',ink,8,43)
dot(0,-19,183,cream,ink,5,23)
let f=clamp((t-44)/11),h=4*f*(1-f)
group(0,-22-117*h,-.26*q,1+.08*q,()=>{
shape('M-146 -28 L-111 -199 Q0 -246 111 -199 L146 -28 Q144 21 0 12 Q-142 22 -146 -28Z','#ffc85d','#713827',7)
line('M-89 -138 L-101 -66',cream,15)
shape('M-112 -195 Q-86 -240 0 -233 Q106 -234 112 -195 L121 -149 Q83 -139 56 -154 Q37 -98 9 -143 Q-31 -126 -120 -155Z','#b6582d',ink,5)
dot(0,-198,105,'#da8040','#713827',4,28)
group(0,-226-116*h,.3*q,1,()=>{
line('M0 -18 Q4 -78 59 -83','#435c33',9)
dot(0,-4,42,rose,ink,6);dot(-12,-14,9,cream)
})
},1-.09*q)
})
for(let j=0;j<3;j++)star(37+j*112,693-66*(j%2),key(t-j*2,45,0,50,29,60,0),gold)
}})
