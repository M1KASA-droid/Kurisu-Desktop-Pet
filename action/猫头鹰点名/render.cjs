const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const landing=t=>key(t,0,0,20,1,65,1,82,0)
const dip=t=>key(t,20,0,25,1,30,0,38,1,44,0,52,1,58,0)
run(__dirname,{name:'Owl Roll Call',n:93,shots:[13,30,43,58],
pose(t){let u=landing(t),q=dip(t-4)
return {lean:-.058*u,nod:-.064*u+.12*q,dip:45*q,hair:.056*dip(t-7),blink:q>.8,mouth:t>53&&t<73?'smile':0,blush:.47*q}},
front({t,group,shape,dot,line,ink,cream,gold,star}){
let u=landing(t),s=key(t,0,0,8,1,73,1,84,0)
if(!s)return
let x=113-214*(1-u),y=825*u+37*(1-u)*sin(.71*t)
group(117,1240,0,s,()=>{
line('M0 0 V-294',ink,41);line('M0 0 V-294','#b37b51',27)
line('M-114 -288 H114',ink,38);line('M-114 -288 H114','#ac744e',24)
dot(0,0,111,'#885235',ink,7,22)})
group(x,y,0,s,()=>{
dot(0,0,102,'#9a5f45',ink,7,117)
dot(0,24,79,'#ebca9a',ink,5,78)
for(let d of [-1,1]){
dot(43*d,107,27,gold,ink,5,15)
group(88*d,-37,d*(-.15-(1-u)*(1.38+.72*cos(.69*t))),1,()=>{
dot(0,56,39,'#84513d',ink,6,82)})}
let f=dip(t)
group(0,-84+39*f,.16*f,1,()=>{
shape('M-126 -106 L-51 -79 Q0 -98 51 -79 L126 -106 L115 12 Q89 106 0 96 Q-89 106 -115 12Z','#a15d43',ink,7)
for(let d of [-1,1]){
dot(d*52,-6,54,cream,ink,6)
if(f>.8)line('M'+(d*52-25)+' -1 q25 25 50 0',ink,8)
else{dot(d*52,-4,30,ink);dot(d*52-8,-15,9,cream)}}
shape('M-19 27 L0 12 L19 27 L0 54Z',gold,ink,4)
})})
for(let i=0;i<3;i++)star(33+82*i,447+36*(i%2),key(t-i,55,0,59,27,65,0))
}})
