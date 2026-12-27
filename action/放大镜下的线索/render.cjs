const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const lift=t=>key(t,2,0,18,1,51,1,69,0)
run(__dirname,{name:'A Closer Look',n:78,shots:[9,21,39,59],
pose(t){const u=lift(t),r=.043*sin(t*.18)*u;return {arm:{u,x:137+56*u,y:-91-264*u},lean:r,nod:-r*.91,dip:16*u,hair:-.04*lift(t-3),blink:t>=11&&t<15||t>52&&t<56,mouth:t>39&&t<57?'smile':0}},
hand({c,t,p,group,line,shape,dot,cream,gold,ink,fade,star}){
 const {u,x,y}=p.arm;if(!u)return
 const s=smooth(u*2.6)
 group(x,y,.06*sin(t*.26),s,()=>{
 line('M-67 -128 L12 15',ink,46);line('M-67 -128 L12 15','#77413a',30)
 dot(-93,-167,104,'#d1f7ff99',ink,23);dot(-93,-167,106,null,gold,12)
 if(u>.93)fade((u-.93)/.07,()=>{
 dot(-94,-163,74,'#fcf5f4',null,0,56)
 dot(-98+9*sin(t*.27),-170,46,'#807494',ink,6,59)
 dot(-99+9*sin(t*.27),-182,23,'#373045',null,0,31)
 dot(-82+9*sin(t*.27),-187,10,'white')
 line('M-167 -183 Q-103 -211 -20 -202',ink,14)})
 line('M-166 -212 Q-151 -237 -121 -243',cream,10)
 shape('M-35 -13 Q-55 -23 -41 -42 Q-55 -57 -38 -71 L10 -77 Q41 -73 39 -49 Q64 -17 29 0Z','#ffe1cf',ink,6)
 line('M-38 -45 L-8 -51 M-34 -25 L-8 -31','#b8745f',4)
 shape('M-50 -12 Q3 -30 48 -9 L51 21 Q0 7 -50 22Z',cream,ink,6)
 star(-14,-242,key(t,29,0,35,44,43,0))
 })
}})
