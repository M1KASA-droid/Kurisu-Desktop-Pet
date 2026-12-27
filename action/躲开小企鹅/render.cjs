const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const hop=t=>clamp((t-23)/18),bird=t=>key(t,0,-58,15,102,32,600,49,1110,70,1320)
run(__dirname,{name:'Penguin Crossing',n:83,shots:[16,31,43,61],
pose(t){let h=hop(t),f=4*h*(1-h),a=key(t,0,0,17,-.08,31,0,52,.087,71,0)
return {zoom:1-.1*key(t,12,0,23,1,41,1,55,0),y:-246*f,lean:a*.7,nod:a,feet:.21*f,hair:-a,fly:f*.1,dip:key(t,15,0,22,64,25,0,40,0,43,52,49,0),blink:t>=21&&t<25||t>=41&&t<45,mouth:t>=24&&t<41?14:t>48&&t<64?'smile':0}},
front({t,group,shape,line,ink,cream,dot,star,ice,gold}){
let s=key(t,0,0,7,1,53,1,62,0)
if(!s)return
group(bird(t),1167+6*sin(t*.47),.04*sin(t*.65),s,()=>{
dot(-15,57,135,'#50546945',null,0,16)
for(let i of [-1,1])group(-112,5+i*11,.28*i*sin(t*.7),1,()=>dot(-18,0,38,gold,ink,6,15))
dot(-10,-6,117,'#232d48',ink,6,66)
dot(1,19,101,cream,null,0,42)
dot(76,-44,65,'#232d48',ink,5,72)
dot(91,-34,47,cream,null,0,51)
shape('M126 -49 L177 -30 L125 -16Z',gold,ink,5)
dot(108,-53,9,ink);dot(111,-56,3,cream)
group(-5,-19,.27*sin(t*.49),1,()=>dot(-14,0,69,'#354566',ink,5,23))
})
for(let i=0;i<6;i++){let f=((t+i*2)%12)/12;star(bird(t)-132-106*f,1195-65*sin(PI*f),17*s*sin(PI*f),ice)}
}})
