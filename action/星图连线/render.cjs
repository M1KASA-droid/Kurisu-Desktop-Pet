const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const stars=[[-515,506],[-540,217],[-344,-9],[-118,-79],[198,-91],[465,42],[541,301],[438,534]]
const trace=t=>key(t,0,0,10,-.103,30,-.065,49,.072,62,.122,79,0)
run(__dirname,{name:'Mapping the Sky',n:90,shots:[12,34,51,65],
pose(t){let q=trace(t),u=key(t,0,0,10,1,70,1,81,0);return {nod:q,lean:q*.52,dip:34*u,hair:-.61*trace(t-4),blink:t>=36&&t<40||t>=66&&t<71,mouth:t>53&&t<74?'smile':0}},
behind({t,group,shape,ice,cream,star,line,fade,gold,dot}){
let u=key(t,0,0,12,1,65,1,82,0)
if(!u)return
fade(u,()=>{
group(600,0,0,1,()=>{
shape('M-604 560 Q-685 -175 0 -166 Q687 -172 605 560 Q0 910 -604 560Z','#1d2649','#5a75a9',7)
for(let j=0;j<56;j++)dot(560*cos(j*1.68),274+355*sin(j*.62),2+1.7*sin(j+t*.21),cream)
for(let j=0;j<stars.length;j++){
let [x,y]=stars[j],f=clamp((t-7-j*6)/6)
if(j){let [a,b]=stars[j-1];line('M'+a+' '+b+' L'+(a+(x-a)*f)+' '+(b+(y-b)*f),ice,6)}
dot(x,y,9,'#6e85b7')
star(x,y,36*f+17*sin(f*PI),gold,.15)
}
})
})},
front({t,group,line,cream,star,fade}){
let f=clamp((t-52)/17)
if(f>0&&f<1)fade(sin(f*PI),()=>group(1250-1180*f,-45+285*f,-.23,1,()=>{
line('M0 0 H180',cream,8);star(0,0,42,cream)}))
}})
