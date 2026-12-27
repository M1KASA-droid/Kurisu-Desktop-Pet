const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const pose=t=>key(t,5,0,19,1,36,1,40,1.18,48,.41,58,.69,74,0)
run(__dirname,{name:'Caught on Camera',n:84,shots:[10,31,44,58],
pose(t){let u=pose(t);return {lean:-.065*u,nod:.17*u,hair:-.089*pose(t-3),dip:key(t,32,0,39,53,44,0,55,18,74,0),blink:t>=33&&t<43,blush:key(t,33,0,45,.95,60,1,78,0),mouth:t>15&&t<42?'smile':t>43&&t<65?'pout':0}},
front({t,group,line,cream,dot,rose,star,fade,gold}){
 let s=key(t,1,0,12,1,35,1,45,0)
 if(s)fade(s,()=>group(600,582,0,1.14-.14*s,()=>{
 for(let i of [-1,1])for(let j of [-1,1])group(i*514,j*541,0,i,()=>line('M-114 0 H0 V-114',cream,13),j)
 dot(-429,-460,23,rose)
 for(let j=0;j<3;j++)dot(362+j*48,-460,13,t>8+j*9?gold:cream)
 }))
 let flash=key(t,34,0,36,1,41,0)
 if(flash)fade(.81*flash,()=>dot(609,468,564,cream,null,0,697))
 for(let j=0;j<6;j++){let a=PI*j/3,f=clamp((t-36-j)/17);star(580+cos(a)*482,497+sin(a)*531,46*sin(PI*f),gold,a)}
 for(let j=0;j<3;j++){let f=key(t-j*2,46,0,51,1,64,0);if(f)group(1012+j*38,335+j*51,-.27,f,()=>line('M-26 -23 L26 23',rose,13))}
}})
