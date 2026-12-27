const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const dodge=t=>key(t,5,0,12,-.08,21,1,36,.91,50,.32,66,0)
run(__dirname,{name:'Mind the Ink',n:79,shots:[16,26,40,56],
pose(t){let u=dodge(t)
return {x:98*u,anchor:43*u,lean:.169*u,nod:.066*u,hair:-.145*dodge(t-3),feet:.079*u,step:84*u,dip:42*u,blink:t>=22&&t<29,mouth:t>19&&t<33?14:t>46&&t<63?'pout':0}},
front({t,group,shape,dot,line,fade,ice,ink,cream,rose}){
let f=clamp((t-9)/27),v=clamp((t-36)/21)
if(f<1)group(405-101*f-171*f*f,-82+1282*f*f,0,key(t,0,0,10,1,35,1,36,0),()=>{
shape('M0 -111 C-20 -58 -102 20 -53 62 Q0 113 53 62 C92 16 33 -46 0 -111Z','#434295','#22203d',8)
line('M-38 23 Q-33 -1 -18 -19',cream,9)
dot(-26,50,6,cream)
})
if(t>=36)fade(key(t,54,1,72,0),()=>{
dot(133,1237,144*smooth((t-35)/6),'#434295','#201a43',5,24)
for(let i=0;i<10;i++){
 let a=i*2.4,x=133+v*(68+127*cos(a)),y=1220-(434+343*sin(a))*v*(1-v)
 dot(x,y,14+i%3*5,'#49499d',ink,4,14*(1+sin(v*PI)))
}
})
let s=key(t,18,0,24,1,40,1,51,0)
if(s)group(1135,371,.17,s,()=>shape('M0 -67 Q-59 10 -28 34 Q0 61 28 34 Q57 7 0 -67',ice,cream,6))
}})
