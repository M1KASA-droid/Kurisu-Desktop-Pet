const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const show=t=>key(t,0,0,13,1,80,1,96,0)
const puff=t=>key(t,0,0,22,.25,34,-.75,38,-.68,43,1,50,.26,59,0)
function card(e,x,y,r,j){
let {group,shape,dot,ink,cream,rose,line,t}=e
let d=clamp((t-42-Math.floor(j/2))/21)
let rest=15+55*sin(j*3)
group(x*(1-.22*d)+rest*d,y+(-61-j*3-y)*d*d-147*sin(PI*d),r+(j%2?1:-1)*(2*PI+PI/2+Math.abs(r))*d,1,()=>{
shape('M-56 -102H56V102H-56Z',cream,ink,7)
let c=j%2?ink:rose
for(let i of [-1,1])dot(i*34,i*76,9,c)
if(j%2)shape('M0 -46L29 0L0 46L-29 0Z',c)
else shape('M0 38C-88 -22 -24 -58 0 -26C24 -58 88 -22 0 38Z',c)
})}
run(__dirname,{name:'House of Cards',n:100,shots:[19,35,47,70],
pose(t){let a=show(t),s=puff(t);return{x:-225*a,lean:.12*s,nod:.18*s,hair:-.12*puff(t-3),dip:56*Math.max(0,s),blink:t>30&&t<50,mouth:t>25&&t<47?14:t>56&&t<79?'pout':0,blush:Math.abs(s)*.6}},
front(e){let {t,group,line,ink,cream,ice,fade}=e,a=show(t);if(!a)return
group(979,1241,0,a,()=>{
let j=0
for(let k=2;k>=0;k--)for(let n=0;n<3-k;n++){
let x=(n-(2-k)/2)*191,y=-108-k*211
for(let i of [-1,1])card(e,x+44*i,y,-i*.44,j++)
}
})
if(t>=41&&t<=52)fade(sin(PI*(t-41)/11),()=>group(599+(t-41)*21,593,.53,1,()=>{
for(let i of [-1,0,1])line('M0 '+i*23+' q123 '+(-33+i*41)+' 178 '+i*44,ice,11)
}))
}})
