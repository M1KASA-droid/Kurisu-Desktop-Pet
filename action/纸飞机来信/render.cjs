const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
run(__dirname,{name:'Air Mail',n:91,shots:[9,21,32,56],
pose(t){let shock=t=>key(t,20,0,24,1,30,-.22,38,0)
return {dip:shock(t)*45,lean:.078*shock(t),nod:.14*shock(t)+key(t,35,0,48,.13,61,.11,75,0),hair:-.09*shock(t-4),blink:t>=21&&t<29||t>57&&t<62,mouth:t>21&&t<34?14:t>50&&t<73?'smile':0,blush:key(t,36,0,46,.78,61,.88,79,0)}},
front({t,line,group,shape,dot,cream,ink,star,rose,fade,gold}){
 const at=t=>[key(t,0,-200,20,234,31,83,51,260,68,82),key(t,0,745,10,251,20,338,27,273,43,859,68,1192)]
 let [x,y]=at(t),s=key(t,0,0,6,1,36,1,62,.83,69,0)
 for(let i=1;i<9;i++){let [a,b]=at(t-i*1.45);if(t<40&&t>i*1.45)fade(.84-i*.084,()=>dot(a,b,8-i*.42,cream))}
 if(s)group(x,y,key(t,0,-1,12,.28,20,.17,27,-1.25,43,1.21,67,3.75),s,()=>{
 shape('M-134 -69 L147 0 L-97 82 L-48 11Z','#fff5dc',ink,7)
 shape('M-48 11 L147 0 L-39 36 L-97 82Z','#98b8e1',ink,5)
 shape('M-39 36 L147 0 L-14 100Z','#daeafd',ink,5)
 line('M-82 -41 L-15 -20','#c66853',7)})
 for(let i=0;i<5;i++){let a=i*1.257,f=clamp((t-19)/12);star(331+cos(a)*143*f,343+sin(a)*136*f,35*sin(f*PI),gold,a)}
 let h=key(t,40,0,49,1.12,54,1,66,1,80,0)
 if(h)group(1020,405-(t-40)*5,.23,h,()=>shape('M0 74 C-192 -57 -34 -129 0 -52 C46 -132 174 -39 0 74',rose,cream,9))
}})
