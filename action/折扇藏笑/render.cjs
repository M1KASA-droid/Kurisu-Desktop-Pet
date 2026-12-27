const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const lift=t=>key(t,1,0,15,1,56,1,71,0)
run(__dirname,{name:'Behind the Fan',n:81,shots:[12,23,38,62],
pose(t){let u=lift(t),q=u*key(t,14,0,23,1,48,1,57,0)*sin(.92*t)
return {arm:{u,x:128-73*u,y:-81-67*u},lean:-.042*u,nod:.124*u+.015*q,dip:u*13+9*q,hair:-.072*lift(t-3),blink:t>=26&&t<47,mouth:t>19&&t<65?'smile':0,blush:.89*lift(t-8)}},
hand({t,p,group,line,shape,dot,ink,cream,gold,fade}){
let {u,x,y}=p.arm;if(!u)return
let open=key(t,8,0,17,1.06,21,1,52,1,62,0)
fade(smooth(u*3),()=>group(x,y-42,-.32+.19*open+.06*sin(t*.42),smooth(2.6*u),()=>{
let step=.146*open+.006
for(let i=-7;i<=7;i++)group(0,0,step*i,1,()=>{
shape('M-12 -95 L-21 -263 L21 -263 L12 -95Z',i%2?'#ba3542':'#df5b61',ink,2)
line('M0 35 V-108','#6b342a',8)
line('M-19 -251 H19 M-12 -109 H12',gold,6)
if(i%3===0)for(let j=0;j<5;j++)dot(10*cos(j*1.257),-192+10*sin(j*1.257),6,cream)
})
dot(0,0,11,gold,ink,3)
shape('M-37 39 Q-59 20 -32 -10 Q-10 -22 -8 3 Q30 -21 41 6 Q56 18 29 36Z','#ffdecb',ink,6)
shape('M-47 38 Q0 22 48 35 L51 65 Q0 51 -49 64Z',cream,ink,6)
line('M-44 49 Q0 36 46 49','#5c5266',7)
}))
}})
