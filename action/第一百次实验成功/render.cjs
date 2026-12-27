const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const scroll=t=>key(t,4,0,14,.16,22,.12,32,1.09,37,1,81,1,96,0)
const leap=t=>Math.max(0,1-((t-35)/10)**2)
const crown=t=>key(t,21,0,33,1.12,38,1,81,1,92,0)
run(__dirname,{name:'Experiment No. 100',n:104,shots:[16,35,51,73],
pose(t){let h=leap(t),u=crown(t);return{zoom:1-.095*u,y:-130*h,dip:key(t,0,0,21,55,28,0,44,0,49,52,59,0,70,26,80,0),feet:.17*h,step:74*h,lean:.033*sin(t*.19)*u,nod:-.11*h+.052*u*sin(.24*t),hair:.13*(leap(t-5)-h),fly:.13*leap(t-4),mouth:t>25&&t<46?18:t>=46&&t<87?'smile':0,blink:t>29&&t<=43||t>65&&t<73,blush:u*.92}},
expression({t,group,line,shape,dot,ink,gold,cream,rose}){
let u=crown(t);if(!u)return
group(623,22-37*leap(t-5),-.09,u,()=>{
shape('M-99 7 L-129 -108 L-56 -61 L0 -143 L56 -61 L129 -108 L99 7 Q0 -9 -99 7Z',gold,ink,8)
line('M-87 -9 Q0 -24 87 -9',cream,8)
for(let i of [-1,0,1])dot(i*129,i?-108:-143,13,gold,ink,5)
shape('M0 -92 L22 -60 L0 -34 L-22 -60Z',rose,ink,5)
})},
hand({t,group,line,shape,dot,ink,cream,rose,gold,star,fade}){
let u=scroll(t);if(!u)return
let w=42+224*u
fade(Math.min(1,u*9),()=>group(0,-80-75*u,0,1,()=>{
for(let i of [-1,1]){
let s='M'+(i*145)+' '+(75*u-36)+' L'+(i*w)+' 38'
line(s,ink,89);line(s,'#c99975',76)}
group(0,0,0,w/266,()=>{
shape('M-266 -98 Q0 -57 266 -98 V100 Q0 139 -266 100Z','#a62d48',ink,8)
line('M-266 -81 Q0 -40 266 -81 M-266 81 Q0 121 266 81',gold,9)
fade(clamp((u-.3)*2),()=>{
for(let i of [-1,1])star(i*199,10,32,gold)
for(let color of [ink,cream]){
let b=color===ink?38:25
line('M-132 -20 L-95 -45 V67 M-127 67 H-65',color,b)
for(let x of [0,101])dot(x,11,35,null,color,b,56)}
})
},1)
for(let i of [-1,1])group(i*w,0,0,1,()=>{
line('M0 -115 V119',ink,39);line('M0 -115 V119',gold,26)
for(let j of [-1,1])dot(0,115*j,20,gold,ink,5)
dot(0,33,36,'#ffdeca',ink,6,30)
})
}))},
front({t,group,line,fade,ice,rose,gold,cream}){
for(let i=0;i<64;i++){
let d=t-24-i%9;if(d<0||d>58)continue
let x=(i%2?1:-1)*(627-d*(4+12*sin(i*71)**2)),y=907-d*(46+26*cos(i*43)**2)+1.23*d*d
fade(clamp((58-d)/14),()=>group(600+x,y,i+d*.18,1,()=>line('M-6 -12L6 12',[ice,gold,rose,cream][(i+Math.floor(i/4))%4],11)))
}}
})
