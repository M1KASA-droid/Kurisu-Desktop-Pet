const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const rise=t=>key(t,0,0,15,1,61,1,76,0)
run(__dirname,{name:'Make a Wish',n:84,shots:[16,32,40,55],
pose(t){let q=key(t,0,0,17,.3,24,-.18,33,1,39,.96,52,.27,70,0)
return {lean:.1*q,nod:.068*q,dip:33*q,hair:-.07*q,blink:t>=16&&t<=37,mouth:t>=25&&t<=39?11:t>=44&&t<65?'smile':0,blush:.78*rise(t)}},
front({t,group,shape,cream,ink,dot,line,star,rose,gold,fade}){
let s=rise(t);if(!s)return
group(1043,888+24*(1-s),0,s,()=>{
dot(0,0,195,'#a7deea',ink,7,38)
shape('M-154 -146 H154 V-15 Q0 31 -154 -15Z','#e89976',ink,7)
line('M-147 -74 Q0 -43 147 -74',cream,18)
shape('M-154 -146 Q-151 -190 0 -187 Q154 -186 154 -146 V-99 Q121 -66 104 -108 Q84 -132 62 -99 Q39 -65 11 -102 Q-14 -132 -40 -103 Q-63 -72 -88 -110 Q-103 -132 -117 -110 Q-156 -76 -154 -109Z',cream,ink,6)
for(let x of [-92,92]){dot(x,-165,29,rose,ink,5,34);dot(x-6,-190,19,'#71ac68',ink,3,8)}
line('M0 -169 V-280',ink,39);line('M0 -169 V-280','#61bacd',30)
for(let j=0;j<3;j++)line('M-12 '+(-188-j*31)+' l24 -14',cream,7)
line('M0 -280 V-311',ink,6)
let f=key(t,31,1,37,0)
if(f)group(0,-300,.16*sin(t*.72)+1.1*(1-f),f,()=>{
shape('M0 0 Q-65 -16 0 -103 Q64 -20 0 0',gold,'#ec7640',6);dot(0,-28,13,cream,null,0,22)})
for(let j=0;j<4;j++){let v=clamp((t-35-j*2)/16);fade(sin(v*PI)*.63,()=>dot(100*v+17*sin(v*8),-318-154*v,12+18*v,cream))}
})
for(let j=0;j<7;j++)star(170+151*j,20+93*(j%2),key(t-j,38,0,43,34,55,0),j%2?rose:gold)
}})
