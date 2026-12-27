const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const turn=t=>key(t,0,0,11,1,54,1,61,-.22,72,0)
run(__dirname,{name:'Out of Patience',n:87,shots:[13,37,53,66],
pose(t){let u=turn(t);return {lean:-.064*u,nod:-.075*u,hair:.06*turn(t-3),step:34*u*Math.max(0,sin(t*.54)),dip:9*u*(1-cos(t*.54)),mouth:t>32&&t<64?'pout':0,blink:t>=26&&t<30||t>=52&&t<57}},
front({t,group,line,shape,dot,ink,cream,gold,star}){
let s=key(t,0,0,9,1.13,15,1,59,1,73,0)
if(!s)return
group(108,583+17*cos(t*.18),key(t,40,0,49,3.32,53,PI),s,()=>{
shape('M-75 -128 Q-72 -26 -10 0 Q-76 43 -75 128 H75 Q74 39 10 0 Q74 -31 75 -128Z','#b6eeff89',ink,7)
for(let i of [-1,1])group(0,0,0,1,()=>{
line('M-92 130 H92',ink,32);line('M-92 130 H92','#aa6949',20)
let f=i===-1?1-clamp((t-9)/31):clamp((t-9)/31)
if(t>50)f=i===1?1-clamp((t-50)/22):clamp((t-50)/22)
if(f>0)group(0,113,0,Math.sqrt(f),()=>shape('M-65 0 L-51 -46 L0 -79 L51 -46 L65 0Z',gold),f)
},i)
if(t<40||t>50)for(let j=0;j<9;j++)dot(0,((j*18+t*7)%162)-81,5,gold)
line('M-53 -95 L-45 -68',cream,7)
})
for(let i=0;i<3;i++)star(205+i*43,341-25*i,key(t-i*2,45,0,50,27,57,0))
}})
