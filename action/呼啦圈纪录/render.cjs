const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const active=t=>key(t,0,0,14,1,58,1,78,0)
const spin=t=>key(t,0,0,10,.8,53,25,67,28)
function hoop({t,c,group,line,ink,ice,gold,rose},front){
let u=active(t),a=spin(t),f=key(t,0,1,14,0,54,0,65,1)
if(!u)return
group(600+104*cos(a)*u,805+415*f,.116*sin(a)*(1-f),smooth(u*2),()=>{
for(let j=0;j<32;j++){
let m=a+j*PI/16,n=m+PI/16
if((sin(m+.098)>0)!==front)continue
let d='M'+380*cos(m)+' '+(94-38*f)*sin(m)+' L'+380*cos(n)+' '+(94-38*f)*sin(n)
line(d,[ice,gold,rose,gold][(j>>1)%4],26)
}
})
}
run(__dirname,{name:'One More Spin',n:88,shots:[14,39,51,67],
pose(t){let u=active(t),q=u*cos(spin(t));return {x:60*q,anchor:60*q,lean:-.096*q,nod:.09*q,hair:.09*active(t-3)*cos(spin(t-3)),dip:17*u*(1+sin(spin(t))),blink:t>23&&t<30||t>55&&t<62,mouth:t>=15&&t<52?'smile':t>56&&t<71?'pout':0,blush:u*.45}},
behind(env){hoop(env,false)},
front(env){hoop(env,true)
const {t,star,group,ice,line}=env
for(let i=0;i<3;i++)star(126+i*53,644-i*73,key(t-i*3,22,0,28,34,36,0))
let v=key(t,55,0,60,1,70,1,77,0)
if(v)group(1030,269,-.28,v,()=>line('M0 -42 Q-47 30 0 36 Q51 32 0 -42',ice,14))
}})
