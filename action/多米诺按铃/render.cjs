const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const show=t=>key(t,1,0,13,1,76,1,92,0)
const fall=(t,i)=>key(t,17+i*3,0,23+i*3,.87,52+i*.65,i===9?1.02:.96)
const ring=t=>key(t,47,0,50,1,72,0)
run(__dirname,{name:'Domino Chime',n:96,shots:[15,32,51,65],
pose(t){let a=show(t),s=key(t,0,0,16,-1,23,-1,50,1,74,.65,92,0);return{x:-51*a+125*s,lean:.07*s,nod:.11*s,hair:-.08*s,dip:56*a-49*ring(t),step:key(t,0,0,9,75,18,0),blink:t>48&&t<54,mouth:t>=47&&t<=56?16:t>56&&t<76?'smile':0,blush:.63*ring(t)}},
front({t,group,shape,line,dot,ink,cream,ice,rose,gold,fade}){
let a=show(t);if(!a)return
group(600,1237,0,a,()=>{
for(let i=9;i>=0;i--)group(-579+108*i,0,fall(t,i),1,()=>{
shape('M-52 -182H-7Q0 -182 0 -175V0H-52Q-60 0 -60 -7V-175Q-60 -182 -52 -182Z',[rose,ice,gold,'#90d2b5','#b388d3'][i%5],ink,7)
line('M-48 -90H-12',ink,5)
for(let k=0;k<i%3+1;k++)dot(-30,-21-k*22,8,cream,ink,2)
for(let k=0;k<(i+1)%3+1;k++)dot(-30,-159+k*21,8,cream,ink,2)
})
group(583,0,0,1,()=>{
dot(0,-15,117,ink,null,0,20)
group(0,-19,.18*ring(t)*sin(1.6*t),1,()=>{
line('M0 -97V-151M-30 -147H30',ink,15)
shape('M-100 0 Q-98 -122 0 -122 Q98 -122 100 0Z',gold,ink,8)
line('M-110 -3H110',ink,15)
line('M-69 -58Q-54 -91 -32 -93',cream,12)
})
})
})
fade(ring(t),()=>{for(let j=0;j<3;j++)group(1183,1049,j*.59-.59,1,()=>line('M0 -25V-118',gold,17))})
}})
