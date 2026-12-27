const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const spin=t=>key(t,10,0,47,19.42,52,19.23,56,19.26)
const size=t=>key(t,0,0,12,1,68,1,81,0)
run(__dirname,{name:'Lucky Spin',n:88,shots:[14,34,51,64],
pose(t){let u=size(t),q=u*sin(spin(t))
return {nod:-.09*u+.057*q,lean:-.05*u,hair:.04*u,dip:17*u+14*q,blink:t>=29&&t<33||t>=55&&t<60,mouth:t>52&&t<74?'smile':0,blush:key(t,46,0,56,.68,72,.68,82,0)}},
front({t,shape,group,line,dot,ink,cream,gold,rose,ice,star}){
let f=size(t);if(!f)return
group(122,1240,0,f,()=>{
shape('M-26 -418 H26 L56 -36 H140 L159 0 H-159 L-140 -36 H-56Z','#a7745c',ink,7)
group(0,-400,spin(t),1,()=>{
dot(0,0,216,gold,ink,8)
for(let j=0;j<8;j++)group(0,0,j*PI/4-.39,1,()=>{
shape('M0 0 L-75 -180 Q0 -212 75 -180Z',[rose,'#5074ac','#64ae9f','#8b5889'][j%4],ink,4)
if(!j)shape('M0 -74 C-93 -136 -23 -179 0 -136 C27 -184 91 -133 0 -74Z',cream)
else if(j%2)star(0,-128,28,gold)
else dot(0,-126,25,cream)
dot(0,-205,9,cream)
})
dot(0,0,35,gold,ink,6)
})
group(0,-622,.3*sin(spin(t)*8),1,()=>shape('M-29 -35 H29 L0 51Z',rose,ink,7))
})
let h=key(t,51,0,57,1.17,61,1,67,1,74,0)
if(h)group(117,414,.14,h,()=>shape('M0 71 C-181 -38 -43 -130 0 -52 C44 -130 173 -42 0 71Z',rose,cream,8))
for(let i=0;i<7;i++)star(120+179*cos(i*.898),423+185*sin(i*.898),key(t-i,51,0,55,26,62,0),gold)
}})
