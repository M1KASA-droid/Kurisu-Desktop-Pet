const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const cool=t=>key(t,0,0,15,0,19,1.07,23,1,56,1,68,0)
run(__dirname,{name:'Deal With It',n:79,shots:[11,21,38,57],
pose(t){let u=cool(t);return {x:22*u,anchor:22*u,lean:.044*u,nod:key(t,10,0,17,.09,26,-.082,49,-.05,61,.066,72,0),hair:-.083*cool(t-3),dip:key(t,14,0,18,51,26,0,59,0,62,22,72,0),blink:t>=15&&t<20||t>=59&&t<64,mouth:t>21&&t<58?'smile':0}},
expression({t,group,shape,line,star,cream,gold}){
if(t<1||t>69)return
let f=clamp(t/17),y=t<17?-322+755*f*f:key(t,17,433,18,465,21,439,25,449,56,449,69,-322)
group(600,y,-.12+.21*(1-f),1,()=>{
line('M-236 -51 H238 M-29 -17 Q0 -37 29 -17','#151224',19)
for(let i of [-1,1])group(i*114,0,0,i,()=>{
shape('M-98 -48 H109 V-12 H95 V23 H77 V47 H54 V66 H-50 V46 H-74 V14 H-90Z','#222133','#110f22',9)
for(let j=0;j<4;j++)shape('M'+(-61+j*19)+' '+(-34+j*17)+' h19 v17 h-19Z',cream)
for(let j=0;j<2;j++)shape('M'+(-13+j*19)+' '+(-34+j*17)+' h19 v17 h-19Z',cream)
},1)
star(180,-41,key(t,28,0,33,59,41,0),gold,.22)
star(126,16,key(t,33,0,38,24,44,0),cream)
})},
behind({t,group,line,gold,rose}){
let u=key(t,16,0,21,1,38,.96,52,0)
if(!u)return
for(let i=0;i<22;i++)group(600,490,i*PI/11+.006*t,u,()=>line('M0 -421 V-609',i%2?gold:rose,18))
}})
