const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const swing=t=>key(t,0,0,12,1,50,1,66,0)*sin(t*.184)
run(__dirname,{name:'Still Awake',n:92,shots:[13,27,53,68],
pose(t){let f=-swing(t-3);return {nod:.15*f,lean:.065*f,hair:.09*swing(t-6),dip:key(t,0,0,45,34,57,66,62,-12,67,17,75,0),blink:t>42&&t<61||t===68,mouth:t>47&&t<61?12:t>63&&t<79?'pout':0,blush:key(t,57,0,63,.86,73,.49,82,0)}},
front({t,group,line,shape,ink,cream,gold,dot,star,fade}){
let u=key(t,0,0,9,1,54,1,67,0)
if(u)group(600,-122,.445*swing(t),1,()=>{
let h=903*u
line('M0 0 V'+h,ink,11);line('M0 0 V'+h,gold,5)
group(0,h,0,u,()=>{
dot(0,-90,20,null,gold,10)
dot(0,0,90,gold,ink,8);dot(0,0,71,cream,ink,6)
let d='M0 0'
for(let a=0;a<16;a+=.15)d+=' L'+(a*3.9*cos(a+t*.18))+' '+(a*3.9*sin(a+t*.18))
line(d,'#8e432e',8)
})})
for(let i=0;i<3;i++){let u=key(t-3*i,50,0,54,1,62,0)
if(u)group(910+59*i,187-76*i,.14,u,()=>line('M-27 -19 H22 L-23 19 H26',cream,9))}
for(let j=0;j<3;j++)star(290+j*70,82-52*j,key(t,59,0,64,33,72,0),gold,j)
}})
