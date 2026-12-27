const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const size=t=>key(t,4,0,16,.4,23,.31,36,.86,42,1,44,0)
run(__dirname,{name:'Bubble Trouble',n:79,shots:[15,41,46,57],
pose(t){let f=key(t,42,0,46,1,52,-.17,60,0)
return {lean:-.05*size(t)-.073*f,nod:.07*size(t)+.13*f,hair:-.09*f,dip:41*f,blink:t>=42&&t<=49||t>=57&&t<60,mouth:t>3&&t<45?10:t>=45&&t<67?'pout':0,blush:key(t,41,0,49,.98,60,.84,74,0)}},
expression({t,group,dot,rose,cream,line,fade,star}){
let s=size(t)
if(s)group(622,548+76*s,0,s,()=>{
dot(0,0,161,'#fd96b9ce','#9d355f',7)
line('M-124 -47 Q-96 -111 -40 -119','#fff9f4d9',17)
dot(-126,-9,9,cream)
line('M61 124 Q110 102 123 73','#fa689f',10)})
for(let i=0;i<13;i++){
let a=i*2.4,f=clamp((t-42-i%3)/13)
if(f>0&&f<1)group(622+(138+171*f)*cos(a),612+(138+180*f)*sin(a)+f*f*110,a,sin(f*PI),()=>dot(0,0,27,'#ff91b0',cream,3,11))
}
let g=key(t,43,0,45,1,58,1,64,0)
if(g)group(712,525,.4,g,()=>{dot(0,0,26,'#f48eaa','#be5c83',3,13);dot(-12,-3,5,cream)})
},
front({t,group,line,rose}){for(let i=0;i<3;i++){let f=key(t-2*i,45,0,48,1,58,0)
if(f)group(184-22*i,296+58*i,-.25,f,()=>line('M-17 -24 L23 16',rose,13))}
}})
