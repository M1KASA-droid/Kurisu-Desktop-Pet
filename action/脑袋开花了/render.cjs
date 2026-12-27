const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const grow=t=>key(t,0,0,12,1,64,1,79,0)
run(__dirname,{name:'A Budding Idea',n:87,shots:[14,27,41,58],
pose(t){let u=grow(t),v=key(t,30,0,34,1,43,0)
return {dip:42*u+36*v,lean:.044*u*sin(t*.13),nod:.077*u*sin(t*.13),hair:-.058*grow(t-4)*sin((t-4)*.13),blink:t>=30&&t<37,blush:key(t,33,0,47,.94,68,.88,82,0),mouth:v>.4?14:t>42&&t<70?'smile':0}},
expression({t,group,shape,dot,line,ink,gold,cream,rose,star}){
const u=grow(t);if(!u)return
group(615,28,.23*sin(t*.28),u,()=>{
let h=key(t,0,0,21,77,32,88,37,132,44,109,66,112,79,0)
line('M0 0 Q32 -47 0 '+(-h),ink,18)
line('M0 0 Q32 -47 0 '+(-h),'#86ba64',11)
for(let d of [-1,1]){
let s=key(t-d*2,4,0,19,1,35,.7,52,1)
if(s)group(11,-34,.12*sin(t*.23+d),s*d,()=>{
shape('M0 0 Q32 -87 112 -65 Q96 8 0 0','#91cc69','#345739',6)
line('M8 -4 Q29 -26 75 -44','#45744a',5)
},s)}
let f=key(t,24,0,35,1.2,40,1,62,1,70,0)
if(f)group(0,-h,t*.03,f,()=>{
for(let j=0;j<7;j++)group(0,0,j*2*PI/7,1,()=>dot(0,-46,26,j%2?'#ffbdce':'#fc8aa1','#832d4c',5,38))
dot(0,0,33,gold,ink,5);dot(-9,-10,8,cream)
})
})
for(let i of [-1,1])star(611+208*i,8,key(t,31,0,36,32,49,0),gold)
}})
