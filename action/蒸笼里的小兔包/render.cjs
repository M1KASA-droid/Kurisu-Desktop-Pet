const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const basket=t=>key(t,1,0,14,1,78,1,94,0)
const open=t=>key(t,18,0,32,1,65,1,77,0)
const rise=t=>key(t,28,0,42,1.14,48,.92,54,1,63,.85,70,0)
run(__dirname,{name:'Bunny Buns',n:98,shots:[16,31,48,62],
pose(t){let u=basket(t),r=rise(t);return{x:-110*open(t),lean:-.06*r,nod:.094*u-.173*r,hair:.052*rise(t-4),dip:34*u-31*r,blink:t>=32&&t<39,mouth:t>38&&t<48?15:t>=48&&t<71?'smile':0,blush:.74*r}},
hand({t,group,dot,shape,line,ink,cream,gold,rose,fade}){
let u=basket(t),v=open(t),r=rise(t);if(!u)return
group(0,-36,0,u,()=>{
let x=165+211*v,y=-79-57*v
let s='M141 -86 Q188 -19 '+x+' '+y
line(s,ink,96);line(s,'#cca07b',81)
shape('M-222 -121V32C-222 131 222 131 222 32V-121Z','#d19757',ink,8)
dot(0,-121,222,'#92592e',ink,9,61)
line('M-211 6Q0 110 211 6 M-211 -57Q0 37 211 -57','#f8d38d',11)
for(let j of [-1,1,0])group(j*129,-121+17*Math.abs(j)-52*r*(j===0),.09*sin(j+t*.23),j?.78:1,()=>{
if(!j&&r)for(let i of [-1,1])group(i*34,-48,i*.23,r,()=>{
dot(0,-32,24,cream,ink,6,57);dot(0,-34,11,'#f6b6ba',null,0,37)})
dot(0,0,86,cream,ink,7,65)
if(j){line('M-26 -48L0 -26L28 -48 M0 -26V-55','#dba982',7)}
else fade(Math.min(1,r),()=>{
for(let i of [-1,1]){dot(i*33,0,8,ink,null,0,11);dot(i*53,16,15,'#ffb6b1',null,0,8)}
line('M-13 15Q-6 27 0 16Q6 27 13 15',ink,5)
})})
dot(-184,4,37,'#ffdfcd',ink,6,40)
group(x,y,1.52*v,1,()=>{
shape('M-386 -54V0C-386 61 54 61 54 0V-54Z','#e8ac65',ink,7)
dot(-166,-54,220,'#f5d196',ink,7,49)
line('M-214 -58V-95H-116V-58',ink,17)
})
dot(x,y,35,'#ffdfcd',ink,6,39)
})
for(let j=0;j<7;j++){let f=(t-22-j*2)/21;if(f<0||f>1)continue
fade(.58*sin(f*PI),()=>dot(-179+j*46,-202-218*f+21*cos(j),31+43*f,cream))}
}})
