const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const open=t=>key(t,1,0,15,.12,25,1,76,1,90,0)
const find=t=>key(t,26,0,56,1)
const chest=t=>key(t,54,0,60,1.12,65,1,76,1,82,0)
run(__dirname,{name:'X Marks the Spot',n:95,shots:[17,39,57,69],
pose(t){let u=open(t),s=find(t),b=chest(t);return{x:-132*b,lean:(s-.5)*.087*u,nod:(s-.5)*.19*u,dip:31*u-25*b,hair:.054*u*(1-2*s),blink:t>55&&t<60,mouth:t>=51&&t<61?14:t>=62&&t<78?'smile':0,blush:.67*b}},
hand({t,group,line,shape,dot,ink,cream,ice,rose,star,gold,fade}){
let u=open(t),s=find(t),b=chest(t)
if(!u)return
let x=55+199*u
fade(Math.min(1,u*9),()=>group(0,-94,0,1,()=>{
for(let i of [-1,1]){
let arm='M'+(i*142)+' -37 Q'+(i*163)+' 38 '+i*x+' 48'
line(arm,ink,94);line(arm,'#c99b77',82)}
group(0,0,0,x/254,()=>{
shape('M-244 -146Q0 -114 244 -146V154Q0 124 -244 154Z','#ffdf9c',ink,8)
shape('M-207 -61Q-168 -122 -67 -71L17 -111L135 -63Q264 -41 151 47L83 114L-55 64Q-182 134 -207 -61Z','#8ec596','#458c86',5)
for(let j=0;j<3;j++)group(-119+j*47,-39+17*sin(j),0,1,()=>shape('M-31 0L0 -52L31 0Z','#b88a61',ink,4))
for(let j=0;j<18*s;j++)dot(-168+j*18,36+32*sin(j*.45)-3*j,6,'#a54030')
if(s>.92)line('M129 -39L179 11 M129 11L179 -39','#b42739',14)
star(183,-84,31,ink)
},1)
for(let i of [-1,1])group(x*i,0,0,1,()=>{
line('M0 -161V162',ink,53);line('M0 -161V162','#d39455',39)
dot(0,-162,23,cream,ink,5,12)
dot(0,43,36,'#ffdeca',ink,6,38)
})
}))
},
front({t,group,shape,line,dot,star,ink,cream,gold,rose}){
let b=chest(t);if(!b)return
group(1042,1238,0,b,()=>{
let h=key(t,61,0,68,1)
group(0,-150,0,1,()=>shape('M-171 0 Q-173 -116 0 -116 Q173 -116 171 0Z','#ad573a',ink,9),1+.7*h)
for(let j=0;j<12&&h>.08;j++)dot(-129+j*23,-148-h*(31+21*sin(j*1.9)),27*h,gold,ink,5,17)
shape('M-170 -150H170V0H-170Z','#a25239',ink,8)
line('M-124 -144V-12 M124 -144V-12 M-161 -131H161',gold,21)
dot(0,-91,35,gold,ink,7);dot(0,-91,10,ink)
if(h)for(let i=-1;i<=1;i++)star(127*i,-231-163*h+48*i*i,39*h,gold,t*.09)
})
}})
