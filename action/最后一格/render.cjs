const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const watch=t=>key(t,0,0,13,1,47,1,53,-.48,62,.2,73,0)
run(__dirname,{name:'Line Clear',n:85,shots:[18,37,48,57],
pose(t){let u=watch(t),v=clamp((t-48)/11)
return {lean:-.066*u,nod:-.065*u,hair:.08*watch(t-4),y:-484*v*(1-v),feet:.095*sin(PI*v),dip:key(t,41,0,47,45,49,0,59,0,62,39,70,0),blink:t>=48&&t<57,mouth:t>47&&t<70?'smile':0}},
front({t,group,line,shape,ink,cream,ice,gold,rose,fade,star}){
let u=key(t,1,0,10,1,55,1,65,0);if(!u)return
const colors=[ice,gold,rose,'#87da89','#ad8ce7']
group(81,789,0,u,()=>{
shape('M-165 -332 H165 V332 H-165Z','#222036e3',cream,8)
function block(x,y,col){group(x,y,0,1,()=>{
shape('M-24 -24 H24 V24 H-24Z',col,ink,4);line('M-15 9 V-14 H9',cream,5)
})}
let clear=key(t,45,1,50,0)
fade(clear,()=>{
for(let i=0;i<5;i++)for(let j=0;j<4;j++)if(i!==3)block((i-2)*57,283-57*j,t>=43?cream:colors[(i+j*2)%5])
let y=key(t,10,-262,25,-154,37,-40,43,198)
group(key(t,10,0,22,-26,32,57),y,key(t,20,0,26,PI/2),1,()=>{for(let i=0;i<4;i++)block((i-1.5)*57,0,t>=43?cream:ice)})
})
})
for(let j=0;j<15;j++){let f=clamp((t-44-j%4)/20),a=j*2.4
star(117+245*f*cos(a),927-357*f+239*f*sin(a),36*sin(f*PI),colors[j%5],a)}
}})
