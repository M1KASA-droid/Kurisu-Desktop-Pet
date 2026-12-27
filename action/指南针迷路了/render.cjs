const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const needle=t=>key(t,0,0,18,-.75,40,11.7,51,13.55,58,12.1,65,12.4)
const look=t=>key(t,0,0,13,-.082,22,.12,28,-.12,35,.115,42,-.099,52,.08,63,-.108,77,0)
run(__dirname,{name:'Lost North',n:86,shots:[16,31,47,65],
pose(t){let a=look(t);return {lean:.47*a,nod:a,hair:-.48*look(t-4),dip:14*(1-cos(11*a)),blink:t>40&&t<46,mouth:t>28&&t<43?13:t>49&&t<70?'pout':0}},
front({t,group,shape,line,ice,cream,gold,ink,rose,dot,c,star}){
let s=key(t,0,0,12,1,66,1,80,0);if(!s)return
group(138,846,-.06,s,()=>{
dot(0,-192,35,null,ink,22);dot(0,-192,35,null,gold,11)
dot(0,0,175,gold,ink,9);dot(0,0,149,'#243e56',ink,6)
for(let i=0;i<32;i++)group(0,0,i*PI/16,1,()=>line(i%4?'M0 -136 V-127':'M0 -137 V-113',cream,i%4?4:8))
c.fillStyle=cream;c.font='bold 42px Arial';c.textAlign='center';c.fillText('N',0,-74)
group(0,0,needle(t),1,()=>{
shape('M0 -139 L26 0 H-26Z',rose,ink,5)
shape('M0 139 L26 0 H-26Z',cream,ink,5)
dot(0,0,18,gold,ink,5)})
})
for(let i of [-1,1]){
let f=key(t,18,0,27,1,44,1,60,0);if(!f)continue
group(600+i*494,327,0,i*f,()=>shape('M-82 -24 H10 V-66 L89 0 L10 66 V24 H-82Z',i>0?ice:rose,cream,7),f)}
for(let j=0;j<3;j++)star(38+82*j,554-27*(j%2),key(t-j*2,57,0,61,27,68,0),gold)
}})
