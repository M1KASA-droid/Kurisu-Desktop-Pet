const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const tilt=t=>key(t,0,0,14,-.24,22,.17,31,-.11,39,.07,49,0,54,0,61,.32,68,.23,78,.26,88,0)
run(__dirname,{name:'A Tough Choice',n:95,shots:[15,31,50,65],
pose(t){let q=tilt(t-2);return {lean:.25*q,nod:.51*q,hair:-.32*tilt(t-4),dip:22*Math.abs(q),blink:t>=47&&t<51||t>68&&t<73,mouth:t>59&&t<80?'smile':0,blush:key(t,50,0,65,.92,79,.8,91,0)}},
front({t,group,line,shape,dot,ink,cream,ice,gold,rose,star}){
let u=key(t,0,0,10,1,76,1,89,0),a=tilt(t)
if(!u)return
group(600,889,0,u,()=>{
line('M0 6 V302',ink,34);line('M0 6 V302',gold,19)
shape('M-111 338 L-67 293 H68 L111 338Z',gold,ink,7)
group(0,0,a,1,()=>{
line('M-449 0 H449',ink,27);line('M-449 0 H449',gold,15)
dot(0,0,34,gold,ink,6);dot(0,0,14,cream)
for(let i of [-1,1])group(i*435,0,-a,1,()=>{
line('M-134 205 L0 0 L134 205',ink,7)
shape('M-145 205 Q0 329 145 205Z',gold,ink,6)
if(i<0){
shape('M-81 71 H67 V204 H-81Z','#367d8a',ink,7)
line('M-56 76 V202',cream,8)
for(let j=0;j<3;j++)group(9,135,j*PI/3,1,()=>dot(0,0,42,null,cream,4,16))
dot(9,135,8,gold)
}else{
shape('M-77 121 L79 99 V202 H-77Z','#e9aa79',ink,7)
line('M-69 169 L71 158',cream,18)
shape('M-78 125 L-4 80 L78 97 L77 120 L-76 149Z',cream,ink,5)
dot(2,81,26,rose,ink,5)
let f=key(t,50,0,55,1)
if(f)group(55,88-243*(1-f),0,f,()=>dot(0,0,23,rose,ink,5))
}
})
})
})
for(let i=0;i<3;i++)star(948+i*96,799-i%2*88,key(t-i,55,0,61,34,73,0))
}})
