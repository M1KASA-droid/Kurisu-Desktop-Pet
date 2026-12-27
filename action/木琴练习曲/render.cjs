const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const up=t=>key(t,0,0,10,1,66,1,79,0)
const note=t=>key(t,10,0,17,2,24,4,31,3,38,1,45,0,52,2,59,5,66,5)
const tap=t=>up(t)*Math.abs(sin((t-10)*PI/7))
run(__dirname,{name:'Six Notes',n:87,shots:[17,28,41,59],
pose(t){let u=up(t),i=note(t)
return {arm:{u,x:135+u*(-114+38*i),y:-102-u*31-76*tap(t)},lean:.018*i*u,nod:(i-2)*.037*u,dip:17*(u-tap(t)),hair:-.04*up(t-3),blink:t>=35&&t<44,mouth:t>=19&&t<65?'smile':0}},
hand({p,t,group,shape,line,ink,dot,cream,gold,ice,rose}){
let {x,y,u}=p.arm;if(!u)return
let colors=[rose,'#f78943',gold,'#77bd76',ice,'#ac8bf5']
group(116,76,0,u,()=>{
line('M-338 -31 H338 M-338 57 H338',ink,28)
for(let i=0;i<6;i++)group(-289+i*115,0,0,1,()=>{
let h=147-i*11
shape('M-49 '+(-h)+' h98 v'+(2*h)+' h-98Z',colors[i],ink,7)
for(let j of [-1,1])dot(0,j*62,9,cream,ink,3)
})
})
let i=note(t),a=116-289+i*115,b=76-tap(t)*185
group(x,y,0,u,()=>{
let path='M0 0 L'+(a-x)+' '+(b-y)
line(path,ink,23);line(path,'#cf965c',13)
dot(a-x,b-y,39,cream,ink,7)
shape('M-49 -10 Q-54 -68 -4 -57 Q36 -58 46 -17 L35 12 H-36Z','#ffe2cc',ink,6)
line('M-36 13 H34',cream,18)
})
for(let j=0;j<7;j++){let f=clamp((t-10-j*7)/19)
if(f>0&&f<1)group(438+74*sin(f*4),-118-532*f,.24,sin(f*PI),()=>{
line('M0 0 V-74 L37 -51',colors[j%6],16);dot(-20,6,29,colors[j%6],ink,4,19)})}
}})
