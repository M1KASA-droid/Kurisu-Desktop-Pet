const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const bot=t=>key(t,0,-1120,25,-18,30,0,49,298,63,-164,72,0,94,1120)
const ride=t=>key(t,15,0,23,1,72,1,80,0)
const hop=t=>Math.max(0,1-((t-20)/8)**2,1-((t-76)/8)**2)
const wobble=t=>key(t,0,0,31,0,39,-1,48,.4,56,1,65,-.85,73,0)
run(__dirname,{name:'Robot Vacuum Ride',n:98,shots:[13,37,55,77],
pose(t){let a=ride(t),h=hop(t),v=wobble(t);return{zoom:1-.076*a,x:bot(t)*key(t,20,0,26,1,70,1,76,0),y:-119*a-108*h,lean:.111*v,nod:-.082*v,hair:-.12*wobble(t-3),fly:.13*h,feet:.11*h,step:68*h,dip:key(t,0,0,12,35,18,0,27,49,34,0,81,0,86,46,96,0),blink:t>=23&&t<29||t>77&&t<83,mouth:t>48&&t<64?14:t>=31&&t<46?'smile':0}},
behind({t,group,dot,line,shape,ink,cream,ice,gold,rose}){
group(600+bot(t),1151,0,1,()=>{
for(let i of [-1,1])group(i*213,73,0,1,()=>group(0,0,t*.53*i,1,()=>{
for(let j=0;j<3;j++)group(0,0,j*2*PI/3,1,()=>line('M0 0H121','#58929e',25))
}),.34)
shape('M-240 -28V46C-240 117 240 117 240 46V-28Z','#475068',ink,10)
dot(0,-28,240,cream,ink,9,53)
line('M-172 49Q0 93 172 49',ink,29)
for(let j of [-1,1])dot(40*j,64,11,ice)
dot(-161,-26,33,'#6cd5b5',ink,6,17)
})
for(let j=0;j<6;j++){
let x=287+j*134
if(t<49&&bot(t)+855<x)group(x,1233,0,1,()=>{
dot(-11,0,21,'#a7a1aa');dot(8,-8,19,'#bebdc5');dot(18,6,16,'#9897a3')
})}
}})
