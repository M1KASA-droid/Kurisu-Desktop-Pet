const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const glass=require('../../tools/motion/node_modules/@napi-rs/canvas').createCanvas(1200,1000),g=glass.getContext('2d')
const mist=t=>key(t,0,0,12,1,71,1,88,0)
const hand=t=>key(t,10,0,19,1,67,1,78,0)
const sweep=t=>key(t,17,0,30,1,43,2,56,3,67,4)
const point=t=>{let q=sweep(t);return [657+217*cos(q*PI),765-87*q+36*sin(q*PI)]}
run(__dirname,{name:'Wipe the Fog Away',n:94,shots:[12,31,46,65],
pose(t){let a=hand(t),s=cos(sweep(t)*PI)*a;return{x:s*97,lean:s*.106,nod:-.075*s,dip:40*(mist(t)-a),hair:-.095*cos(sweep(t-2)*PI)*a,step:53*s,blink:t>30&&t<36||t>55&&t<60,mouth:t>61&&t<79?'smile':0,blush:.56*a}},
front({t,p,c,group,line,dot,shape,ink,cream,ice,gold,star,fade}){
let u=mist(t),a=hand(t);if(!u)return
g.clearRect(0,0,1200,1000);g.beginPath();g.roundRect(69,50,1062,922,97)
g.fillStyle='rgba(175,223,241,'+.54*u+')';g.fill()
g.save();g.globalCompositeOperation='destination-out';g.fillStyle='black';g.beginPath()
for(let j=17;j<=Math.min(67,t);j+=.25){
let [x,y]=point(j)
g.moveTo(x+125,y);g.arc(x,y,125,0,2*PI,true)
}
g.fill();g.restore();c.drawImage(glass,0,0)
fade(u,()=>{
line('M121 280V157Q121 102 183 102H307M1096 777V858Q1096 930 1011 930',ice,14)
for(let i=0;i<16;i++){
let x=i%2?1010+68*sin(i*4):170+70*cos(i*3),y=143+(i*137+t*2)%716
dot(x,y,8+i%5,ice,cream,3,14+i%6)
}})
if(!a)return
let [x,y]=point(t)
x=751+(x-751)*a;y=839+(y-839)*a
fade(a,()=>{
let s='M'+(758+p.x)+' 816 Q'+(742+p.x)+' 922 '+x+' '+y
line(s,ink,108);line(s,'#ce9c76',94)
group(x,y,.32*sin(t*.27),1,()=>{
shape('M-119 -103Q-4 -132 110 -102L128 97Q33 132 -116 111Z','#8bd5c3',ink,8)
line('M-96 -78L-87 84L92 77',cream,9)
dot(0,28,53,'#ffdfcb',ink,7,56)
})})
if(t>=45)for(let i=0;i<4;i++)star(305+i*191,665-83*sin(i*2),u*37*Math.abs(sin(.22*t+i)),gold)
}})
