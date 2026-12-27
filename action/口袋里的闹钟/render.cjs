const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const lift=t=>key(t,0,0,13,1,60,1,74,0)
const ring=t=>key(t,13,0,18,1,40,1,44,0)
run(__dirname,{name:'Five More Minutes',n:83,shots:[14,26,44,54],
pose(t){let u=lift(t),f=ring(t);return {arm:{u,x:142+201*u+f*9*sin(t*1.84),y:-89-159*u},lean:-.062*f,nod:.134*u-.19*f,dip:f*18+8*f*cos(t*1.83),blink:t>21&&t<42,mouth:f?'pout':0,blush:f*.45}},
hand({p,t,group,line,shape,ink,cream,rose,gold,dot}){
let {u,x,y}=p.arm;if(!u)return
group(x,y,0,smooth(u*2),()=>{
shape('M-207 63 Q-147 18 -22 -23 L28 19 Q-107 136 -181 119Z','#cd986c',ink,7)
shape('M-55 -21 Q-73 -74 -37 -66 Q37 -41 74 -68 Q102 -61 51 -13Z','#ffe1c9',ink,5)
shape('M-53 -24 L53 -16 L41 23 L-61 13Z',cream,ink,6)
let v=ring(t)
group(39,-166,v*.19*sin(1.75*t),1,()=>{
for(let d of [-1,1])group(0,0,0,d,()=>{
line('M48 73 L76 112 M46 -72 L76 -118',ink,15)
group(83,-97,.65,1,()=>shape('M-58 0 Q-58 -92 58 -1 Z',rose,ink,8))
if(v)line('M137 -144 l32 -41 M145 -115 l46 -14',gold,14)
},1)
dot(0,0,108,rose,ink,9);dot(0,0,88,cream,ink,5)
for(let j=0;j<12;j++)group(0,0,j*PI/6,1,()=>line('M0 -78 V-68',ink,6))
line('M-41 -28 L0 0 V-57',ink,10);dot(0,0,10,rose)
})
})
}})
