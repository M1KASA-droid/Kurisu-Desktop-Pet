const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const bake=t=>key(t,0,0,13,1,83,1,98,0)
const knead=t=>key(t,11,0,18,1,39,1,43,0)*(.5+.5*sin(t*PI/5))
const grow=t=>key(t,41,0,48,.18,55,.12,66,1.12,73,.91,80,1,93,0)
run(__dirname,{name:'A Little Too Much Yeast',n:102,shots:[13,27,54,67],
pose(t){let u=bake(t),v=knead(t),g=grow(t);return{x:-211*g,dip:21*u+49*v,lean:-.055*g,nod:.092*u-.18*g,hair:.087*grow(t-3),y:-61*g,step:45*g,zoom:1-.08*g,blink:t>59&&t<66,mouth:g>.4?16:v>.6?'pout':0,blush:.65*g}},
front({t,p,group,line,shape,dot,ink,cream,rose,gold,fade}){
let a=bake(t),v=knead(t),g=grow(t);if(!a)return
group(600,1240,0,a,()=>{
for(let i of [-1,1])line('M'+(i*315)+' -205V0','#885940',58)
shape('M-364 -342H364L432 -196V-136H-432V-196Z','#cb8855',ink,9)
line('M-417 -188H417','#ffcf8d',13)
dot(0,-284,315,cream,ink,8,58)
for(let j=0;j<11;j++)dot(284*sin(j*2.4),-279+41*cos(j*1.25),6,'#d29868')
let h=140-48*v+241*g
group(0,-284,0,1+.45*g,()=>{
shape('M-175 0C-211 -251 208 -251 175 0Q0 33 -175 0Z','#ffe6a8',ink,7)
line('M-115 -78Q-103 -128 -57 -137',cream,18)
if(g>.2)fade(Math.min(1,g),()=>{
for(let i of [-1,1]){dot(i*61,-74,11,ink,null,0,14);dot(i*94,-53,20,rose,null,0,7)}
line('M-20 -51Q0 -29 20 -51',ink,6)})
},h/188)
},1)
let hands=key(t,0,0,13,1,40,1,51,0)
if(hands)fade(hands,()=>{for(let i of [-1,1]){
let x=600+i*83,y=784+65*v
let s='M'+(600+i*143)+' '+(803+p.dip*.65)+' Q'+(600+i*174)+' 907 '+x+' '+y
line(s,ink,96);line(s,'#c99d76',84)
dot(x,y,49,'#ffdfca',ink,6,36)
}})
}})
