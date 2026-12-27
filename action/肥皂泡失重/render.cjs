const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const flight=t=>key(t,12,0,32,1,45,.84,55,1,65,0)
const bubble=t=>key(t,0,0,16,1.03,23,1,55,1,57,0)
run(__dirname,{name:'Bubble Lift',n:86,shots:[9,32,58,68],
pose(t){let u=flight(t),a=sin(t*.14)*u
return {zoom:1-.24*key(t,0,0,16,1,56,1,66,0),y:-335*u,x:106*a,lean:.103*a,nod:.088*u,hair:-.13*a,feet:.18*u,step:a*83,blink:t>54&&t<61||t>64&&t<70,dip:key(t,64,0,67,61,73,0),mouth:t>52&&t<66?15:t>21&&t<48?'smile':0}},
front({t,group,dot,fade,cream,ice,star,line}){
let r=bubble(t),u=flight(t)
if(r)group(600+110*sin(t*.14)*u,620-335*u,0,r,()=>{
dot(0,0,647,'#88c7fc16','#b4f9ffce',10)
line('M-576 -254 Q-480 -476 -263 -548','#ffe6f9c2',28)
line('M262 565 Q441 500 538 306','#88edffb3',15)
dot(-489,-267,28,cream);dot(-456,-329,14,cream)
star(437,-479,53,cream,.21)})
for(let j=0;j<15;j++){let f=clamp((t-54-j%3)/12),a=j*2*PI/15
if(f>0&&f<1)dot(670+(477+143*f)*cos(a),475+f*211+555*sin(a),31*sin(f*PI),'#89d7f637',ice,6)}
}})
