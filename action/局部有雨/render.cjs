const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const rain=t=>key(t,0,0,10,1,61,1,76,0)
run(__dirname,{name:'Personal Rain Cloud',n:94,shots:[15,34,58,78],
pose(t){let f=rain(t);return {dip:62*f,nod:.089*f,lean:-.057*f,hair:.05*rain(t-4),blink:t>24&&t<34||t>=49&&t<60,mouth:f>.8?'pout':0}},
front({t,group,shape,cream,ink,ice,dot,line,fade,star,gold}){
 let u=rain(t)
 if(u)group(544,-49+9*sin(t*.19),0,u,()=>{
 shape('M-156 53 C-280 48 -243 -90 -142 -57 C-113 -152 32 -148 64 -65 C141 -112 191 -23 160 -15 C245 -6 206 77 137 54Z','#78759a',ink,8)
 line('M-204 1 Q-197 -54 -132 -32 Q-99 -120 -13 -96','#c4cbea',13)
 for(let i of [-1,1])dot(i*53,-18,9,ink,null,0,14)
 line('M-23 6 Q0 -17 23 6',ink,6)})
 for(let j=0;j<53;j++){let f=clamp((t-8-j)/12),x=354+(j*73)%364
 if(f>0&&f<1)group(x-f*24,-13+f*f*(95+.0018*(x-543)**2),.18,1,()=>line('M0 0 V31',ice,8))
 if(t-20-j>=0&&t-20-j<6){let h=(t-20-j)/6;for(let i of [-1,1])dot(x-24+i*25*h,85+.0018*(x-543)**2-23*sin(h*PI),8*(1-h),ice)}
 }
 for(let i=0;i<6;i++){
 let f=clamp((t-25-i*6)/23);if(f>0&&f<1)group(i%2?871:280,225+f*398,0,sin(f*PI),()=>shape('M0 -46 Q-38 14 0 20 Q37 14 0 -46','#80dffa',cream,4))}
 for(let i=0;i<5;i++)star(300+i*129,20+i%2*68,key(t-i,69,0,74,35,84,0),gold)
}})
