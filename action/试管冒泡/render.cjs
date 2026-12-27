const {run,key,clamp,smooth,PI,sin,cos}=require('../../tools/motion/stage.cjs')
const up=t=>key(t,1,0,14,1,49,1,66,0)
run(__dirname,{name:'Fizz Test',n:80,shots:[16,31,42,52],
pose(t){let u=up(t),f=key(t,31,0,39,1,47,-.1,52,0);return {arm:{u,x:130+111*u,y:-94-131*u},lean:.046*u-.13*f,nod:.098*u-.144*f,hair:.078*f,dip:24*f,blink:t>=36&&t<42,mouth:f>.18?16:t>49&&t<65?'pout':0}},
hand({t,p,group,shape,line,ink,cream,ice,dot,fade,star}){
const {u,x,y}=p.arm;if(!u)return
group(x,y,0,smooth(3*u),()=>{
shape('M-97 45 Q-83 -11 -40 -12 L31 16 Q-34 101 -83 88Z','#d5a980',ink,6)
group(12,-17,.19,1,()=>{
shape('M-40 -205 H40 V23 C40 79 -40 79 -40 23Z','#c4e8ffcc',ink,6)
shape('M-32 -116 H32 V24 C32 67 -32 67 -32 24Z',t<34?'#47d9cb':'#a584ff')
dot(0,-205,50,ice,ink,6,12)
line('M-21 -177 V-73',cream,7)
for(let j=0;j<12;j++){let v=((t+j*3)%30)/30;fade(sin(PI*v),()=>dot(17*sin(t*.25+j),-43-154*v,5+j%5,cream))}
for(let j=0;j<10;j++){let v=clamp((t-20-j*2)/18);if(v>0&&v<1)dot(116*v*cos(j*2.4),-209-v*(153+93*sin(j)),(18+j%4*6)*sin(PI*v),'#7be7ef93',cream,4)}
})
shape('M-42 13 Q-63 -9 -40 -45 Q-18 -66 6 -44 Q54 -53 49 -27 Q62 2 33 15Z','#ffe2ce',ink,6)
line('M44 -31 L12 -24 M43 -13 L19 -9','#b47766',4)
shape('M-49 9 Q0 -3 51 12 L46 41 Q-3 28 -49 41Z',cream,ink,6)
for(let i=0;i<4;i++)star(60+cos(i*1.57)*119,-218+sin(i*1.57)*110,key(t-i,33,0,37,28,44,0))
})
}})
