const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
run(__dirname,{name:'Just Resting My Eyes',n:101,shots:[10,39,65,75],
pose(t){
 const tired=f=>key(f,0,0,15,.48,21,.22,40,.86,46,.68,63,1,67,1.12,72,-.21,79,.08,88,0)
 return {nod:.18*tired(t),lean:.072*tired(t),hair:-.12*tired(t-4),dip:69*tired(t),blink:t>=10&&t<19||t>=29&&t<69||t===77||t===78,mouth:t>49&&t<73?12:0,blush:key(t,70,0,76,.81,91,0)}
},
front({t,group,fade,line,ice,cream,ink,star,gold}){
 for(let i=0;i<3;i++){
 let f=clamp((t-28-9*i)/32)
 if(f>0&&f<1)group(947+190*f,395-490*f,.18*sin(f*6),.4+f,()=>fade(sin(PI*f),()=>{
 for(let [col,w] of [[ink,25],[ice,14]])line('M-40 -39 H37 L-36 37 H42',col,w)
 }))
 }
 for(let i=0;i<3;i++){let a=-.56+i*.39,r=key(t,67,0,71,1,79,0)
 if(r)group(300,170,a-.52,r,()=>line('M0 -66 L0 -168',gold,22))}
}})
