const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const melt=t=>key(t,23,0,42,.27,55,1)
const scene=t=>key(t,0,0,12,1,67,1,81,0)
run(__dirname,{name:'Too Warm for Snow',n:88,shots:[15,36,48,62],
pose(t){let f=scene(t),v=melt(t);return {lean:-.05*f,nod:f*(.03-.17*v),dip:f*v*38,hair:.05*f,blink:t>50&&t<56,mouth:t>41&&t<53?13:t>54&&t<73?'pout':0}},
front({t,group,shape,line,ink,ice,cream,dot,gold,rose}){
let u=scene(t),f=melt(t);if(!u)return
group(106,1249,0,u,()=>{
dot(0,-10,127+76*f,'#88d6fa','#d6f6ff',6,20+19*f)
group(0,-21,0,1,()=>{
dot(0,-141,157,'#fcfbff','#63839a',7,142)
for(let j=0;j<3;j++)dot(0,-208+j*58,12,ink)
},1-.94*f)
group(21*f,-369+308*f,.45*f,1,()=>{
dot(0,0,128,'#fffaff','#63839a',7,125-104*f)
if(f<.83){
for(let d of [-1,1])dot(d*54,-16,11,ink)
shape('M0 0 L88 15 L2 31Z','#ed893e',ink,5)
line('M-35 57 Q0 '+(91-133*f)+' 37 57',ink,6)}
},1-.54*f)
group(-12+53*f,-454+391*f,-.17+.49*f,1,()=>{
shape('M-92 1 V-116 H93 V1Z','#3f405b',ink,7)
line('M-86 -26 H88',rose,25);line('M-129 0 H129',ink,21)})
})
let s=key(t,13,0,25,1,55,1,66,0)
if(s)group(134,175,.04*t,s,()=>{
for(let i=0;i<9;i++)group(0,0,i*PI*2/9,1,()=>line('M0 -106 V-142',gold,18))
dot(0,0,83,gold,cream,7)})
}})
