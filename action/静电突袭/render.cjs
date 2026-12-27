const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
run(__dirname,{name:'Static Shock',n:61,shots:[0,12,20,30],
pose(t){
 const f=clamp((t-14)/14)
 return {y:-660*f*(1-f),x:key(t,0,0,12,18,25,-93,38,-93,49,0),dip:key(t,8,0,13,61,15,0,28,0,31,74,36,0,40,14,45,0),nod:key(t,0,0,10,.08,17,-.14,29,-.08,34,.13,46,0),feet:.16*sin(PI*f),hair:key(t,12,0,21,-.09,32,.08,42,-.03,50,0),fly:key(t,12,0,18,-.07,26,.17,32,-.03,42,0),blink:t>=11&&t<=14||t>=29&&t<=32}
},
front({t,group,star,dot,shape,line,fade,ice,cream,ink,gold}){
 let s=key(t,0,0,8,1,13,1.2,19,0)
 if(s>0)group(1080,761,-.22,s,()=>{shape('M4 -127 L-78 12 L-6 8 L-34 112 L87 -35 L19 -29 L64 -127Z',gold,ink,11);line('M-45 -3 L-5 -76',cream,10)})
 for(let i=0;i<7;i++){let f=clamp((t-12-i%3)/12),a=i*PI*2/7;star(1040+cos(a)*180*f,750+sin(a)*230*f,34*sin(f*PI),i%2?ice:gold,a)}
 for(let i of [-1,1]){let f=clamp((t-28)/10);fade(1-f,()=>{if(f)for(let j=0;j<3;j++)dot(505+i*(110+f*(200+j*64)),1230-230*f*(1-f)-j*13,42*sin(f*PI),cream)})}
}})
