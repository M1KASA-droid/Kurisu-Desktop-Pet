const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const cold=t=>key(t,0,0,13,1,58,1,74,0)
run(__dirname,{name:'A Tiny Sneeze',n:82,shots:[14,29,36,54],
pose(t){let v=key(t,5,0,17,-.23,22,.07,30,-.44,35,1,41,-.22,47,.11,52,0)
return {dip:77*v,lean:-.087*v,nod:-.088*v,hair:.096*v,fly:.12*v,blink:t>=29&&t<40||t===46||t===47,mouth:v<-.12?15:v>.25?'pout':0,blush:.65*cold(t)}},
hand({p,t,group,shape,ink,line,cream}){
let f=cold(t);if(!f)return
group(0,-328+.35*p.dip,-.07,f,()=>{
group(83,26,-.63+.11*sin(t*.31)-.87*key(t,31,0,36,1,48,0),1,()=>{
shape('M-35 0 Q-71 132 -35 272 L47 278 Q24 158 51 0Z','#b43940',ink,7)
for(let i=0;i<5;i++)line('M'+(i*17-31)+' 275 l3 23','#c34a4a',8)
line('M-38 226 L39 234 M-36 249 L44 257',cream,9)})
shape('M-117 -21 Q-22 14 109 -30 Q143 17 109 59 Q9 101 -113 61 Q-145 15 -117 -21','#c94043',ink,8)
line('M-120 15 Q-9 67 119 5','#882e3e',11)
})},
front({t,star,ice,cream,line,group,fade}){
for(let i=0;i<8;i++){
let v=clamp((t-32-i%3)/15),a=2.35+i*.18
if(v>0&&v<1)star(500+cos(a)*516*v,624+sin(a)*440*v,33*sin(v*PI),ice,a)}
for(let j=0;j<8;j++){let f=clamp((t-5*j)/39);if(f>0&&f<1)group((j%2?1040:125)+71*sin(f*6+j),50+971*f,3*f,sin(PI*f),()=>{for(let i=0;i<3;i++)group(0,0,i*PI/3,1,()=>line('M-28 0 H28',cream,6))})}
}})
