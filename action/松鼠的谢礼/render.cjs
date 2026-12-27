const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const squirrel=t=>key(t,0,1680,29,970,61,970,86,1680)
const gift=t=>key(t,27,0,47,1,72,1,91,0)
const lift=t=>key(t,23,0,40,1,75,1,92,0)
run(__dirname,{name:'An Acorn for You',n:96,shots:[24,37,51,72],
pose(t){let u=lift(t),b=gift(t);return{x:-125*u,lean:.059*u-.09*b,nod:.102*u-.176*b,dip:51*u-33*b,hair:-.046*lift(t-4),blink:t>43&&t<49,mouth:t>30&&t<=44?11:t>=49&&t<80?'smile':0,blush:b*.68}},
front({t,p,group,line,shape,dot,ink,cream,gold,rose,fade}){
let x=squirrel(t),b=gift(t),u=lift(t),h=Math.max(0,1-((t-35)/7)**2)
let run=t<29||t>61?Math.abs(sin(t*.38))*49:0
group(x,1124-run-165*h,0,key(t,59,1,65,-1)||.01,()=>{
group(58,0,.19*sin(t*.25),1,()=>{
shape('M5 24 C309 52 156 -151 130 -193 Q72 -263 132 -328 C-3 -315 -42 -209 25 -135 Q108 -74 5 24Z','#bd6442',ink,8)
line('M53 -37 Q118 -73 66 -147 Q-8 -226 72 -277','#f2a46c',16)
})
dot(0,0,108,'#c76a43',ink,7,109)
dot(-42,9,63,'#ffe1ba',null,0,86)
dot(-43,92,64,'#b56549',ink,7,25)
for(let j of [-1,1])dot(-41+53*j,-219,29,'#cd7047',ink,6,47)
dot(-48,-149,111,'#d27c4e',ink,7,87)
dot(-104,-116,71,'#ffe1ba',null,0,43)
dot(-168,-138,15,ink)
dot(-81,-168,17,ink);dot(-87,-174,6,cream)
dot(-47,-127,18,rose,null,0,9)
dot(-113,-35,40,'#bc6343',ink,6,24)
},1)
let X=600+p.x+146+119*u,Y=850-111*u
if(u)fade(u,()=>{
let s='M'+(p.x+747)+' 817Q'+(p.x+790)+' 905 '+X+' '+Y
line(s,ink,94);line(s,'#c79974',81)
dot(X,Y,49,'#ffdfca',ink,6,31)
})
let f=clamp((t-32)/15)
if(t<92)group((x-142)*(1-f)+X*f,(1095-run-165*h)*(1-f)+(Y-83)*f-772*f*(1-f),f*PI*2+.24,t<75?1:u,()=>{
shape('M-65 -12 Q-66 59 0 81 Q66 59 65 -12Z','#d38a40',ink,7)
line('M0 -34Q-8 -87 28 -93',ink,15)
dot(0,-31,78,'#744135',ink,7,34)
line('M-32 -42H-14M10 -26H32','#bd8153',8)
})
}})
