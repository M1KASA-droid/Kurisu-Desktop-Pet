const fs=require('fs'),z=require('zlib'),path=require('path')
process.chdir(__dirname)
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../../picture/amadeus-default.png'))
const W=1254,S=960,R=S*2
if(src.readUInt32BE(16)!=W||src.readUInt32BE(20)!=W||src[25]!=6||src[28])throw Error('Expected original RGBA pet')
let data=[]
for(let i=8;i<src.length;){let n=src.readUInt32BE(i);if(src.toString('ascii',i+4,i+8)=='IDAT')data.push(src.subarray(i+8,i+8+n));i+=12+n}
const raw=z.inflateSync(Buffer.concat(data)),pix=Buffer.alloc(W*W*4)
for(let j=0,k=0;j<W;j++){
 let f=raw[k++]
 for(let i=j*W*4;i<(j+1)*W*4;i++){
 let a=i% (4*W)<4?0:pix[i-4],b=pix[i-W*4]||0,c=i%(4*W)<4?0:pix[i-W*4-4]||0
 let l=Math.abs(b-c),m=Math.abs(a-c),r=Math.abs(a+b-2*c)
 pix[i]=raw[k++]+(f===0?0:f===1?a:f===2?b:f===3?(a+b)>>1:l<=m&&l<=r?a:m<=r?b:c)
 }}
function num(n){let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(t,...args){let a=Buffer.concat([Buffer.from(t),...args]);return Buffer.concat([num(a.length-4),a,num(z.crc32(a))])}
function header(w,h){return [src.subarray(0,8),chunk('IHDR',num(w),num(h),Buffer.from([8,6,0,0,0]))]}
function encode(p,w,h){
 let a=Buffer.alloc(p.length+h)
 for(let y=0,k=0;y<h;y++){a[k++]=1;for(let i=y*w*4;i<(y+1)*w*4;i++)a[k++]=p[i]-(i% (4*w)<4?0:p[i-4])}
 return z.deflateSync(a,{level:4})
}
function smooth(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
function curve(t,...keys){for(let i=2;i<keys.length;i+=2)if(t<=keys[i])return keys[i-1]+(keys[i+1]-keys[i-1])*smooth((t-keys[i-2])/(keys[i]-keys[i-2]));return keys.at(-1)}
const tilt=t=>curve(t,0,0,4,-.2,10,1.08,14,.94,23,1,33,-.06,38,0)
function render(t,S){
 const p=Buffer.alloc(S*S*4),q=tilt(t),lag=tilt(t-2.7),dip=curve(t,0,0,4,1,10,0,25,0,28,.45,34,0)
 const blink=curve(t,1,0,3,1,4,1,6,0,26,0,28,1,30,0)
 const angle=.139*q,co=Math.cos(angle),si=Math.sin(angle)
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){
 let x=(i+.5)*W/S,y=(j+.5)*W/S,dx=x-610,dy=y-594
 const hair=smooth((Math.abs(dx)-147)/115)*smooth((y-520)/340)
 let head=1-smooth((y-540)/235),body=smooth((1140-y)/420)
 let u=x+head*((co-1)*dx-si*dy)+body*12*q+hair*(44*lag-27*q)
 let v=y+head*(si*dx+(co-1)*dy)-body*(dip*20+8*q*q)+hair*(dx/350)*lag*12
 let a=Math.floor(u-.5),b=Math.floor(v-.5)
 if(a<0||a>=W-1||b<0||b>=W-1)continue
 const k=4*(a+b*W),o=4*(i+j*S),l=k+4*W,fx=u-.5-a,fy=v-.5-b
 const A=(1-fx)*(1-fy)*pix[k+3],B=fx*(1-fy)*pix[k+7],C=(1-fx)*fy*pix[l+3],D=fx*fy*pix[l+7]
 const alpha=A+B+C+D
 if(alpha<1)continue
 for(let c=0;c<3;c++)p[o+c]=Math.round((pix[k+c]*A+pix[k+4+c]*B+pix[l+c]*C+pix[l+4+c]*D)/alpha)
 p[o+3]=Math.round(alpha)
 if(blink && v>375&&v<520&&u>390&&u<807){
 const left=u<600,d=left?(u-477)/68:(u-711)/74
 const top=left?435-6*d+3*d*d:399-14*d+2*d*d
 const bottom=left?529-2*d-14*d*d:490-11*d-14*d*d
 const line=top+7+blink*(55-12*d*d)
 const edge=left?Math.max(418+(v-441)*.45-u,u-551,435+(u-530)*1.2-v):Math.max(638-u,u-782+(v-400)*.14,416-(u-644)*.92-v)
 const mask=Math.min(v-top+9,bottom-v,-edge,line+6-v+blink**6*40)
 if(mask>0){
 const m=smooth(mask/5)*(p[o]<180&&p[o]-p[o+1]>42&&v<top+7?0:1),blush=smooth((v-top-28)/68)
 for(let c=0;c<3;c++)p[o+c]=Math.round(p[o+c]*(1-m)+m*[255,232-18*blush,222-14*blush][c])
 }
 if(Math.abs(d)<.94){
 let m=smooth((.94-Math.abs(d))/.18)*smooth((7-Math.abs(v-line))/2)
 for(let c=0;c<3;c++)p[o+c]=Math.round(p[o+c]*(1-m)+m*[48,22,22][c])
 }
 }
 }
 const scale=curve(t,7,0,11,1.14,14,1,22,1,26,0)
 if(scale){
 const points=[[0,37]]
 for(let a=3.3;a<7.3;a+=.07)points.push([28*Math.cos(a),28*Math.sin(a)-40])
 points.push([0,3],[0,12])
 const ratio=S/627
 for(let y=0;y<205*ratio;y++)for(let x=0;x<165*ratio;x++){
 let X=(x/ratio-91)/scale,Y=(y/ratio-126+12*scale)/scale,U=.95*X-.31*Y,V=.31*X+.95*Y
 if(Math.abs(U)>50||V < -92||V>65)continue
 let d=Math.hypot(U,V-40)-11
 for(let n=2;n<points.length;n++){
 let [a,b]=points[n-1],dx=points[n][0]-a,dy=points[n][1]-b
 let f=Math.max(0,Math.min(1,((U-a)*dx+(V-b)*dy)/(dx*dx+dy*dy)))
 d=Math.min(d,Math.hypot(U-a-f*dx,V-b-f*dy)-10)}
 if(d<8)p.set(d<0?[255,209,98,255]:d<5?[75,39,42,255]:[255,248,231,255],4*(y*S+x))
 }}
 return p
}
function downsample(raw){
 const p=Buffer.alloc(S*S*4)
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){
 const a=(j*R+i)*8,b=a+R*4,o=(j*S+i)*4
 const A=raw[a+3],B=raw[a+7],C=raw[b+3],D=raw[b+7],sum=A+B+C+D
 if(!sum)continue
 for(let k=0;k<3;k++)p[o+k]=Math.round((raw[a+k]*A+raw[a+4+k]*B+raw[b+k]*C+raw[b+4+k]*D)/sum)
 p[o+3]=Math.round(sum/4)
 }
 return p
}
let frames=[0,...Array.from({length:40},(_,i)=>i+1)],out=header(S,S),seq=0
out.push(chunk('acTL',num(frames.length),num(0)))
const shots=[0,3,7,11],sheet=Buffer.alloc(4*S*S*4)
for(let t of frames){
 const p=downsample(render(t,R)),f=shots.indexOf(t)
 if(f>=0)for(let y=0;y<S;y++)p.copy(sheet,4*S*(4*y+f),4*S*y,4*S*(y+1))
 out.push(chunk('fcTL',num(seq++),num(S),num(S),num(0),num(0),Buffer.from([0,t?1:23,0,20,0,0])))
 const a=encode(p,S,S)
 out.push(t?chunk('fdAT',num(seq++),a):chunk('IDAT',a))
}
fs.writeFileSync('skeptical.png',Buffer.concat([...out,chunk('IEND')]))
fs.writeFileSync('poses.png',Buffer.concat([...header(S*4,S),chunk('IDAT',encode(sheet,S*4,S)),chunk('IEND')]))
