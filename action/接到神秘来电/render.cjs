const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const phone=t=>key(t,0,0,10,1,81,1,94,0)
const pick=t=>key(t,18,0,34,1,66,1,80,0)
const ring=t=>key(t,5,0,9,1,18,1,21,0)*sin(t*2.2)
run(__dirname,{name:'A Mysterious Call',n:97,shots:[15,31,50,70],
pose(t){let u=phone(t),b=pick(t);return{x:-171*u,lean:.032*b,nod:.064*u+.075*b,dip:24*(u-b),hair:-.05*b,blink:t>38&&t<44,mouth:t>=44&&t<59?9+8*sin(t*1.3):t>=59&&t<73?'smile':0,blush:.66*key(t,43,0,56,1,71,.62,84,0)}},
front({t,p,group,shape,dot,line,ink,cream,gold,rose,ice,fade}){
let a=phone(t),u=pick(t);if(!a)return
let X=1020-276*u,Y=954-331*u+ring(t)*11
fade(a,()=>{
group(1020,1236,.041*ring(t),1,()=>{
shape('M-230 -32 L-162 -230 Q-148 -257 -113 -257 H113 Q148 -257 162 -230 L230 -32V0H-230Z','#c94653',ink,10)
line('M-203 -32H203',ink,12)
group(0,-141,0,1,()=>{
dot(0,0,112,cream,ink,7);dot(0,0,59,'#e57863',ink,6)
for(let j=0;j<10;j++)dot(84*cos(j*PI/5),84*sin(j*PI/5),18,ink)
},.82)
})
let path='M1234 1100'
for(let i=1;i<=104;i++){
let q=i/104
path+=' L'+(1234+(X+164*cos(1.89*u)-1234)*q+17*sin(i*1.3))+' '+(1100+(Y+164*sin(1.89*u)-1100)*q+143*sin(PI*q)+14*cos(i*1.3))}
line(path,ink,10)
if(u)fade(smooth(u*2),()=>{
let s='M'+(754+p.x)+' 802 Q761 892 '+X+' '+Y
line(s,ink,95);line(s,'#cd9f7c',82)})
group(X,Y,1.89*u,1,()=>{
line('M-197 16Q0 -118 197 16',ink,84);line('M-197 16Q0 -118 197 16',rose,68)
for(let i of [-1,1])group(i*182,18,i*.32,1,()=>{
shape('M-52 -35 Q0 -98 52 -35L81 43H-81Z','#bf3f56',ink,8)
line('M-71 37H71',ink,18)})
fade(u,()=>dot(0,-38,43,'#ffdfca',ink,7,44))
})
if(t<20)fade(Math.abs(ring(t)),()=>{for(let j of [-1,0,1])group(1020,817,j*.64,1,()=>line('M0 -30V-101',gold,21))})
})
}})
