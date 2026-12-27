const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const jump=t=>{let f=clamp((t-19)/22),g=clamp((t-45)/12);return 4*f*(1-f)+1.6*g*(1-g)}
const pad=t=>key(t,0,0,11,1,17,.34,22,1.35,29,.87,36,1,43,.25,47,1.12,55,.91,59,.4,64,.79,74,0)
run(__dirname,{name:'Springboard',n:83,shots:[16,28,43,51],
pose(t){let f=jump(t);return {zoom:1-.16*f,y:-84*pad(t)-241*f,feet:.21*f,step:58*f,lean:-.041*f,nod:.16*f,hair:-.13*jump(t-4),fly:.10*jump(t-5),dip:key(t,10,0,17,64,20,0,40,0,43,73,48,0,57,26,62,0),blink:t>13&&t<20||t>40&&t<46,mouth:f>.63?14:t>=53&&t<70?'smile':0}},
behind({c,p,t,group,shape,line,ink,gold,ice,dot,cream}){
 let s=key(t,0,0,9,1,64,1,74,0),h=pad(t)*84
 if(!s)return
 c.save();c.translate(600,1246);c.scale(1/p.zoom,1/p.zoom)
 group(0,0,0,s,()=>{
 dot(0,16,230,'#443555',ink,7,26)
 for(let i of [-1,1]){
 let d='M'+(107*i)+' 12'
 for(let j=1;j<=6;j++)d+=' L'+(107*i+(j%2?37:-37))+' '+(12-j*h/6)
 line(d,ink,19);line(d,ice,9)}
 shape('M-218 '+(-h)+' h436 v28 h-436Z','#d37538',ink,7)
 dot(0,-h,218,gold,ink,7,18)
 },1)
 c.restore()
},
front({t,group,line,cream,ice,fade}){
 for(let i of [-1,1])for(let j=0;j<3;j++){let f=clamp((t-19-j*2)/15)
 if(f>0&&f<1)fade(sin(PI*f),()=>group(600+i*(342+j*60),1176-469*f,.08*i,1,()=>line('M0 0 V-167',j%2?cream:ice,11)))}
}})
