const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const lift=t=>key(t,0,0,13,1,83,1,97,0)
const sway=t=>sin((t-13)*PI/18)*lift(t)
const spread=t=>key(t,0,0,12,0,26,1,35,.15,43,.57,49,.12,63,1,76,.05,81,.15,94,0)
run(__dirname,{name:'Pocket Waltz',n:101,shots:[14,26,49,63],
pose(t){let s=sway(t),a=lift(t);return{x:s*55,anchor:s*35,lean:s*.06,nod:-.105*sway(t-4)*a,hair:-.07*sway(t-5)*a,dip:a*(14+13*cos(t*PI/6)),step:s*55,blink:t>=40&&t<68,mouth:t>18&&t<80?'smile':0,blush:.43*a}},
hand({t,group,line,shape,dot,ink,cream,gold,rose,ice,star}){
let a=lift(t),b=spread(t),w=73+114*b;if(!a)return
group(0,-133,.082*sway(t),a,()=>{
for(let i of [-1,1]){
let s='M'+(i*125)+' -5 Q'+(i*193)+' 101 '+(i*(w+89))+' 39'
line(s,ink,92);line(s,'#cd9e79',79)}
group(0,0,0,w/180,()=>{
shape('M-183 -92H183V95H-183Z','#62263b',ink,12)
for(let j=-180;j<180;j+=30)group(j,0,0,1,()=>{
shape('M0 -91L15 -105V107L0 94Z','#e98b68',ink,4)
line('M15 -100V104',gold,5)
})
},1)
for(let i of [-1,1])group(w*i,0,0,i,()=>{
shape('M0 -111H95Q114 -111 114 -90V90Q114 111 95 111H0Z','#bb4052',ink,8)
line('M11 -95V95',gold,6)
if(i===1){
for(let j=0;j<8;j++)group(25,j*24-96,0,1,()=>{
shape('M0 0H66V24H0Z',cream,ink,3)
if(j%3!==2)line('M3 23H33',ink,11)
})
}else{
for(let j=0;j<5;j++)for(let k=0;k<2;k++)dot(39+33*k,-73+j*33+15*k,9,gold,ink,4)}
dot(115,33+19*sin(t*.48),31,'#ffdfc9',ink,6,40)
},1)
})
},
front({t,group,line,dot,fade,rose,ice,gold}){
for(let i=0;i<6;i++){
let q=(t-13-10*i)/27;if(q<=0||q>=1)continue
let s=i%2?1:-1,color=[gold,rose,ice][i%3]
fade(sin(q*PI),()=>group(600+s*(340+143*q),702-500*q,.29*sin(q*6),1,()=>{
dot(0,0,24,color,null,0,16);line('M19 0V-83Q26 -55 54 -48',color,12)
}))}
}})
