const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const X=t=>key(t,0,1269,15,117,48,117,63,198,83,-257)
const Y=t=>key(t,0,-251,13,71,32,883,39,883,56,282,73,189,86,-495)
run(__dirname,{name:'The Prize',n:94,shots:[16,35,51,65],
pose(t){let u=key(t,0,0,8,.052,18,-.12,36,-.15,57,-.064,73,-.11,86,0)
return {lean:.4*u,nod:u,hair:-.48*u,dip:key(t,18,0,34,34,54,0),blink:t>37&&t<42||t>=62&&t<67,mouth:t>49&&t<75?'smile':0,blush:key(t,44,0,53,.5,71,.58,84,0)}},
front({t,group,line,shape,dot,ink,cream,rose,gold,star}){
let x=X(t),y=Y(t),s=key(t,0,0,10,1),a=key(t,15,0,28,.49,32,.49,38,.04)
if(!s)return
group(t<39?117:x,t<39?1101:y+218,t<39?0:.18*sin(t*.22),s,()=>{
for(let d of [-1,1]){
dot(d*67,-83,42,'#ba7e58',ink,7);dot(d*67,-83,23,'#efb189')
dot(d*76,59,33,'#be805c',ink,6,52);dot(d*51,106,43,'#d99868',ink,7)}
dot(0,57,68,'#c68760',ink,7,78);dot(0,60,39,cream,null,0,48)
dot(0,-31,106,'#d99d71',ink,7,84)
for(let d of [-1,1])dot(d*39,-44,9,ink)
dot(0,-13,37,cream,null,0,24);dot(0,-22,12,ink,null,0,8)
shape('M-31 35 L0 47 L31 35 V72 L0 56 L-31 72Z',rose,ink,4)
})
group(x,y,0,1,()=>{
line('M0 0 V-1320','#6e6e83',16)
for(let d of [-1,1])group(0,0,-a*d,d,()=>{
for(let w of [29,16])line('M21 8 L104 90 L72 158',w===29?ink:'#b5d6ed',w)
},1)
dot(0,0,49,rose,ink,8);dot(0,0,20,cream)})
for(let i=0;i<3;i++)star(40+i*110,317+86*(i%2),key(t-i*2,48,0,53,33,63,0),gold)
}})
