const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const watch=t=>key(t,0,0,12,-.12,31,-.07,49,.015,63,.135,77,.085,90,0)
run(__dirname,{name:'Photo Finish',n:98,shots:[17,43,61,72],
pose(t){let q=watch(t),u=key(t,0,0,13,1,52,1,62,-.19,72,.28,85,0)
return {nod:q,lean:q*.58,hair:-watch(t-4)*.54,dip:56*u,blink:t>=32&&t<36||t>62&&t<68,mouth:t>56&&t<63?14:t>=63&&t<85?'smile':0}},
front({t,group,line,dot,shape,cream,ink,gold,rose,ice,star}){
let s=key(t,0,0,10,1,74,1,89,0)
if(!s)return
group(1055,1246,0,s,()=>{
line('M0 0 V-354',ink,13)
for(let i=0;i<5;i++)for(let j=0;j<3;j++)group(-156+31*i,-354+31*j,0,1,()=>shape('M0 0 H32 V32 H0Z',(i+j)%2?ink:cream))
dot(0,-365,16,gold,ink,5)
})
let x=key(t,0,-158,18,126,36,256,44,261,56,702,63,1052,79,1375)
group(x,1215+3*sin(.54*t),0,s,()=>{
shape('M-133 22 Q-62 -13 21 -25 Q38 -103 79 -91 Q123 -83 96 -16 Q89 27 44 30Z','#99c985',ink,7)
for(let j of [-1,1]){line('M72 -70 l'+(j*22)+' -42',ink,7);dot(72+j*22,-114,14,cream,ink,5);dot(76+j*22,-114,6,ink)}
dot(-28,-48,75,'#ec9269',ink,7)
let d='M-28 -48'
for(let a=0;a<11;a+=.22)d+=' L'+(-28+5*a*cos(a))+' '+(-48+5*a*sin(a))
line(d,'#813f40',8)
if(t>43&&t<74)for(let j=0;j<3;j++)line('M-132 '+(-25-j*32)+' h-104',cream,8)
})
for(let j=0;j<12;j++){let f=clamp((t-60-j%4)/18),a=j*2.4
star(1050+220*cos(a)*f,968-310*sin(PI*f)+130*f*sin(a),26*sin(f*PI),[rose,gold,ice][j%3],a)}
}})
