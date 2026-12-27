const {execFileSync:run}=require('node:child_process');
const path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
if(process.platform!=='win32'||process.arch!=='x64')throw Error('Build on Windows x64');
const compiler=path.join(process.env.SystemRoot,'Microsoft.NET/Framework64/v4.0.30319/csc.exe');
run(compiler,['/nologo','/optimize+','/out:'+path.resolve('src/FullscreenWatch.exe'),path.resolve('tools/FullscreenWatch.cs')],{stdio:'inherit'});
for(const mode of ['regular','coat']){
  run(process.execPath,['tools/motion/build-coat.cjs','src/'+mode+'-scenes.js','--'+mode],{stdio:'inherit'});
}
run(process.execPath,['action/你确定？/render.cjs',path.resolve('picture/amadeus-default.png')],{stdio:'inherit'});
