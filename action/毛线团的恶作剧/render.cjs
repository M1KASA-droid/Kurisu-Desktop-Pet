const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
let roll=t=>key(t,0,-868,21,438,40,-450,61,469,71,412,89,887)
let knot=t=>key(t,12,0,21,1,40,2,61,3,70,3,82,0)
run(__dirname,{name:'Tangled in Yarn',n:94,shots:[19,39,60,76],
pose(t){let u=key(t,0,0,11,1,73,1,88,0),d=roll(t)*u/500;return{nod:.075*d,lean:.044*d,hair:-.06*d,dip:18*u+key(t,0,0,62,0,68,56,73,0),step:48*u*sin(.31*t),mouth:t>=40&&t<67?'pout':t>=69&&t<78?13:0,y:key(t,0,0,68,0,75,-130,82,0),blink:t>65&&t<73,fly:key(t,0,0,72,0,79,.12,86,0)}},
front({t,group,line,dot,ink,cream,rose,fade,p}){
let x=roll(t),a=knot(t),w='#8e354c'
function yarn(s){line(s,w,19);line(s,'#ff8392',11)}
group(600,1140,0,1,()=>{
if(a>0)fade(Math.min(1,a*3),()=>{
let h=key(t,12,0,21,-25,40,-125,61,-231,70,-231,82,100)
for(let j=0;j<Math.ceil(a);j++)group(0,Math.min(0,(-25-103*j))+Math.min(99,Math.max(0,t-70)*13),j%2?-.2:.24,1,()=>fade(clamp((a-j)*2),()=>{
for(let k=0;k<3;k++)yarn('M-94 '+(-22+k*23)+' Q-19 '+(53-k*9)+' 99 '+(12-k*22))}))
yarn('M0 '+h+' Q'+(x*.49)+' '+(109+sin(t*.4)*27)+' '+x+' -8')
})
group(x,6+6*cos(t*.54),x/95,1,()=>{
dot(0,0,95,rose,w,8)
for(let i=-2;i<=2;i++)group(0,0,.24*i,1,()=>line('M-55 -74 Q-94 8 41 82',w,6))
for(let i=-1;i<=2;i++)group(0,0,.16*i,1,()=>line('M-91 0 Q1 38 78 -47','#ffd1b8',7))
line('M32 -85 Q76 -65 80 -31',cream,9)
})
})}
})
