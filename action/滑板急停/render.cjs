const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const ride=t=>key(t,0,0,13,1,68,1,79,0)
const pos=t=>key(t,0,0,14,-193,24,-205,45,242,50,207,58,219,77,0)
const lean=t=>key(t,0,0,16,-.079,28,.102,43,-.127,53,.061,61,-.042,75,0)
run(__dirname,{name:'Skate Stop',n:86,shots:[16,29,44,55],
pose(t){let u=ride(t),a=lean(t)
return {x:pos(t),y:-84*u,step:0,feet:.16*u,lean:a,nod:.32*a,hair:-lean(t-4),dip:25*u+key(t,37,0,45,39,52,0),blink:t>=42&&t<47,mouth:t>40&&t<49?14:t>53&&t<67?'smile':0}},
behind({t,p,group,dot,shape,line,ink,cream,gold,ice}){
let f=ride(t);if(!f)return
group(600+p.x,1247-68*f,0,f,()=>{
for(let i of [-1,1])group(i*138,36,p.x/32,1,()=>{
dot(0,0,34,'#31405b',ink,6);dot(0,0,19,gold,ink,4);dot(8,0,6,cream)})
shape('M-282 -57 Q-262 -9 -191 -18 H193 Q253 -11 282 -57 Q286 6 198 11 H-194 Q-278 7 -282 -57Z','#de6956',ink,8)
line('M-200 -16 H194',ice,6)
})
for(let i=0;i<4;i++){let v=clamp((t-38-i*2)/13)
if(v>0&&v<1)dot(621-121*v,1221-85*v-i*12,37*sin(v*PI),cream)}
}})
