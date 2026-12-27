const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const orbit=t=>key(t,0,0,10,1,68,1,82,0)
const eclipse=t=>key(t,17,0,37,1,42,1,63,0)
run(__dirname,{name:'Pocket Eclipse',n:89,shots:[14,28,41,59],
pose(t){let u=orbit(t),v=eclipse(t);return {nod:u*.122*cos(t*.079),lean:.048*u*cos(t*.079),dip:35*u,blink:t===15||t===16||t>=41&&t<47,mouth:v>.9?11:0,blush:.39*v}},
behind({t,group,fade,dot,ink,cream,gold,star,line}){
let u=orbit(t);if(!u)return
group(595,406,0,u,()=>{
let v=eclipse(t)
dot(0,0,550,'#262847f0','#686ab0',7)
for(let i=0;i<52;i++){let a=i*2.4,r=393+(i*73)%145;star(r*cos(a),r*sin(a),7+6*sin(i+t*.21),cream,a)}
for(let i=0;i<18;i++)group(0,0,i*PI/9+t*.012,1,()=>line('M0 -454 V-496',gold,8))
})
},
front({t,group,fade,dot,gold,cream,star,line,c}){
let u=orbit(t);if(!u)return
let q=key(t,6,-1,36,0,43,0,72,1),v=eclipse(t)
group(601+q*478,-54+271*q*q,0,u,()=>{
for(let i=0;i<14;i++)group(0,0,i*PI/7+t*.015,1,()=>line('M0 -102 V-124',gold,9))
dot(0,0,90,gold,cream,5)
c.save();c.beginPath();c.arc(0,0,90,0,PI*2);c.clip()
dot(212*q,0,83,'#212441');c.restore()
star(71,-49,38*v,cream,.2)
})
for(let i=0;i<8;i++)star(600+cos(i*.785)*570,453+sin(i*.785)*506,v*(26+12*sin(t*.4+i)),cream,i)
}})
