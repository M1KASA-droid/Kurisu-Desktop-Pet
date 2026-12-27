const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const pond=t=>key(t,0,0,12,1,84,1,100,0)
const hop=(t,k,r)=>Math.max(0,1-((t-k)/r)**2)
const lead=t=>key(t,0,0,12,-329,29,-329,45,0,56,0,72,329,82,329,99,0)
run(__dirname,{name:'Lily Pad Long Jump',n:103,shots:[18,37,55,68],
pose(t){let u=pond(t),h=hop(t,37,8)+hop(t,64,8);return{x:lead(t),zoom:1-.24*u,y:-109*u-294*h,lean:.073*h,nod:.096*u-.19*h,hair:-.106*h,fly:.17*(hop(t,40,8)+hop(t,67,8)),feet:.13*h,step:74*h,dip:key(t,0,0,27,62,33,0,45,48,50,10,55,62,61,0,72,56,78,0),blink:t>44&&t<49||t>69&&t<75,mouth:h>.45?13:t>=73&&t<88?'smile':0,blush:.53*u}},
behind({t,group,shape,line,dot,ink,cream,ice,fade}){
let a=pond(t);if(!a)return
fade(a,()=>{
dot(600,1174,840,'#69b6c8',ice,10,109)
for(let i of [-1,0,1])group(600+329*i,1143+(i?0:8),.032*sin(t*.3+i),1,()=>{
shape('M145 -17C67 -88 -164 -54 -154 7C-151 76 129 71 154 11L38 4Z','#76b96b','#305b50',7)
line('M-125 1L4 4M-63 -30L4 4L-59 43','#b7e497',7)
})
for(let k of [45,72,26,53,80]){
let f=(t-k)/12;if(f<0||f>1)continue
let x=k===45?600:k===72?929:k===26?143: k===53?436:765
fade(1-f,()=>{dot(x,1155,108+144*f,null,cream,6,44+36*f)
for(let j of [-1,1])dot(x+j*(96+86*f),1143-349*f*(1-f),13,ice,cream,4,26)})
}
})},
front({t,group,line,dot,ink,cream,rose,fade}){
let a=pond(t);if(!a)return
let x=key(t,0,0,11,160,18,160,31,484,45,484,58,813,71,813,84,1041)
let h=hop(t,24.5,6.5)+hop(t,51.5,6.5)+hop(t,77.5,6.5)
fade(a,()=>group(x,1091-h*233,-.13*h,.89,()=>{
for(let i of [-1,1]){
dot(60*i,42,43,'#81ca6e',ink,6,22)
dot(38*i,-39,32,'#81ca6e',ink,6)}
dot(0,0,87,'#81ca6e',ink,6,58)
dot(0,29,56,'#f0f1bc',null,0,25)
for(let i of [-1,1]){
dot(38*i,-39,21,cream,ink,4);dot(38*i+6,-41,10,ink)
dot(56*i,7,13,rose,null,0,6)}
line('M-25 3Q0 23 25 3',ink,6)
}))
}})
