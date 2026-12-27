const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const watch=t=>key(t,0,0,12,.112,26,.086,43,-.037,59,-.135,75,0)
run(__dirname,{name:'Paper Wings',n:85,shots:[12,27,44,61],
pose(t){let u=key(t,2,0,11,1,50,1,61,0)
return {arm:{u,x:130+184*u,y:-90-117*u+key(t,12,0,16,34,23,-50,33,0)},lean:watch(t)*.42,nod:watch(t),hair:-.06*watch(t-3),dip:key(t,8,0,16,35,24,0),blink:t>18&&t<22||t>55&&t<59,mouth:t>=29&&t<70?'smile':0}},
hand({t,p,group,shape,ink,cream,line}){
let {u,x,y}=p.arm;if(!u)return
group(x,y,0,smooth(u*2),()=>{
shape('M-180 45 Q-119 -12 -31 -24 L23 17 Q-54 101 -157 91Z','#d3a27d',ink,7)
shape('M-52 -18 Q-62 -75 -36 -65 Q-3 -43 69 -73 Q109 -81 78 -45 Q53 -24 27 -15Z','#ffe0cb',ink,6)
shape('M-56 -26 L42 -15 L34 24 L-60 14Z',cream,ink,6)
line('M-49 -6 L35 3','#574461',6)
})},
front({t,group,shape,cream,ink,star,gold}){
let f=key(t,1,0,11,1,53,1,73,0);if(!f)return
let x=key(t,0,810,12,979,25,1056,46,367,57,150,72,-54)
let y=key(t,0,746,13,634,16,684,26,321,41,15,51,133,64,-83)
group(x,y,.18*sin(.24*t),f,()=>{
let h=key(t,0,43,16,43,20,57)+66*sin(.69*t)*smooth((t-15)/6)
shape('M-22 16 L-77 '+(-75-h)+' L61 4Z','#e0bcdd',ink,5)
shape('M-163 -21 L-133 -75 L-59 2 L175 -58 L50 57 L-37 43 L-125 -51Z',cream,ink,5)
shape('M-68 8 L120 '+(-22-h)+' L35 47Z','#fa9c96',ink,6)
})
for(let i=0;i<5;i++)star(979-i*131,521-97*i,key(t-i*5,20,0,25,22,34,0),gold)
}})
