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
const {render,fps,n}=require('../../src/idle.js')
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

const shots=[0,47,147,463].map(t=>Math.round(t*fps/24)),sheet=Buffer.alloc(S*S*4*4)
const out=header(S,S)
out.push(chunk('acTL',num(n),num(0)))
let seq=0,prev
for(let t=0;t<n;t++){
 const p=downsample(render(t,R,pix)),f=shots.indexOf(t)
 if(f>=0)for(let y=0;y<S;y++)p.copy(sheet,4*S*(4*y+f),4*S*y,4*S*(y+1))
 let l=0,r=S-1,a=0,b=S-1
 if(prev){
 const A=new Uint32Array(p.buffer,p.byteOffset,S*S),B=new Uint32Array(prev.buffer,prev.byteOffset,S*S)
 l=a=S;r=b=0
 for(let i=0;i<A.length;i++)if(A[i]!==B[i]){
 const x=i%S,y=(i/S)|0
 l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,y);b=y
 }
 if(l===S)l=a=0
 }
 const w=r-l+1,h=b-a+1,region=Buffer.alloc(w*h*4)
 for(let y=0;y<h;y++)p.copy(region,4*w*y,4*((y+a)*S+l),4*((y+a)*S+l+w))
 out.push(chunk('fcTL',num(seq++),num(w),num(h),num(l),num(a),Buffer.from([0,1,0,fps,0,0])))
 const data=encode(region,w,h)
 out.push(t?chunk('fdAT',num(seq++),data):chunk('IDAT',data))
 prev=p
 if(t%96===0)console.log('frame',t)
}
fs.writeFileSync('motion.png',Buffer.concat([...out,chunk('IEND')]))
fs.writeFileSync('poses.png',Buffer.concat([...header(S*4,S),chunk('IDAT',encode(sheet,S*4,S)),chunk('IEND')]))

