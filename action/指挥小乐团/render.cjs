const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const wave=t=>key(t,0,0,11,1,62,1,78,0)
const beat=t=>wave(t)*sin(.31*t)
run(__dirname,{name:'Maestro',n:86,shots:[16,31,46,59],
pose(t){let u=wave(t),q=beat(t);return {arm:{u,x:135+96*u+45*q,y:-95-128*u+66*q},nod:.081*beat(t-2),lean:-.038*q,dip:20*(u+q),hair:.045*beat(t-4),blink:t>=19&&t<53,mouth:t>17&&t<65?'smile':0}},
hand({p,t,group,shape,cream,ink,line,dot,gold}){
let {x,y,u}=p.arm;if(!u)return
group(x,y,0,smooth(u*2),()=>{
shape('M-92 49 Q-103 2 -52 -18 L24 24 Q-31 112 -81 79Z','#ca9972',ink,6)
group(0,0,.78+.49*beat(t),1,()=>{
shape('M-11 -23 L0 -306 L12 -23Z',cream,ink,4)
line('M0 14 V-60',ink,23);dot(0,-59,12,gold,ink,3)})
shape('M-33 21 Q-73 -7 -32 -40 Q-18 -55 -2 -32 Q44 -49 43 -14 Q56 6 21 22Z','#ffe1d2',ink,6)
line('M31 -23 L8 -19 M35 -6 L14 -3','#b8746c',4)
shape('M-54 11 Q0 0 50 13 L49 42 Q0 31 -53 44Z',cream,ink,6)
})},
front({t,group,ink,line,dot,gold,rose,ice,fade}){
for(let j=0;j<6;j++){let f=clamp((t-7-j*9)/24);if(!f||f===1)continue
let col=[ice,rose,gold][j%3]
group(1065+sin(f*5+j)*90,575-599*f,.23*cos(f*8),sin(PI*f),()=>{
line('M0 22 V-77 Q48 -61 48 -25',ink,23)
line('M0 22 V-77 Q48 -61 48 -25',col,13)
dot(-26,27,34,col,ink,6,23)})}
}})
