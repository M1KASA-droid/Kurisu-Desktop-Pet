// Windows x64 portable release. Never copy the source tree or user profile wholesale.
const fs=require('node:fs'),path=require('node:path'),{execFileSync:run}=require('node:child_process');
const {fileURLToPath}=require('node:url');
const root=path.resolve(__dirname,'..');
process.chdir(root);
const pkg=require('../package.json'),library=require('../src/action-library');
const dist=path.join(root,'dist'),dir=path.join(dist,'Kurisu'),app=path.join(dir,'resources','app');
const runtime='node_modules/electron/dist';
const archive=path.join(dist,'Kurisu-'+pkg.version+'-Windows-x64.zip');
if(process.platform!=='win32'||process.arch!=='x64')throw Error('Build on Windows x64');
function copy(src,dst){
  fs.mkdirSync(path.dirname(dst),{recursive:true});
  fs.copyFileSync(src,dst);
}
if(process.argv.includes('--zip')){
  run('tar.exe',['-a','-cf',archive,'--options','zip:hdrcharset=UTF-8','Kurisu'],{cwd:dist,stdio:'inherit'});
  const sum=require('node:crypto').createHash('sha256').update(fs.readFileSync(archive)).digest('hex');
  fs.writeFileSync(archive+'.sha256',sum+'  '+path.basename(archive)+'\n');
  console.log(archive,fs.statSync(archive).size,sum);
  process.exit();
}
fs.mkdirSync(dist,{recursive:true});
if(!process.argv.includes('--refresh')){
  fs.mkdirSync(dir);
  for(const file of fs.readdirSync(runtime,{withFileTypes:true})){
    if(file.isFile() && file.name!=='version')
      copy(path.join(runtime,file.name),path.join(dir,file.name==='electron.exe'?'Kurisu.exe':file.name));
  }
  for(const lang of ['zh-CN','zh-TW','en-US','en-GB','ja'])
    copy(runtime+'/locales/'+lang+'.pak',dir+'/locales/'+lang+'.pak');
}
run(path.join(process.env.SystemRoot,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),['/nologo','/out:'+path.resolve('dist/ReleaseIcon.exe'),path.resolve('tools/ReleaseIcon.cs')],{stdio:'inherit'});
run(path.join(dist,'ReleaseIcon.exe'),[],{stdio:'inherit'});
const files=[
  'quota.js','quota-ui.js',
  'chat-main.js','chat-service.js','chat.html','chat.css','chat.js','chat-preload.js','chat-words.js','manager-ai.js',
  'action-library.js','action-player.js','action-worker.js','chrome.js','circle.js','coat-worker.js',
  'dialogue.json','fullscreen.js','FullscreenWatch.exe','idle.js','interaction.js','locale.js',
  'main.js','manager.html','manager.js','mini.js','pet-config.js','pet-menu.css','pet-menu.html',
  'pet-menu.js','pet.css','pet.html','pet.js','preload.js','reactions.js','shortcuts.css',
  'shortcuts.html','shortcuts.js','site-icon.js','speech.html','speech.js','styles.css',
  'tab-bridge.js','usage.js','wardrobe.js','websites.js'
];
for(const file of files)copy('src/'+file,app+'/src/'+file);
for(const file of fs.readdirSync('src/icons').filter(f=>f.endsWith('.svg')))copy('src/icons/'+file,app+'/src/icons/'+file);
for(const file of ['amadeus-default.png','amadeus-icon.png','amadeus-icon.ico'])copy('picture/'+file,app+'/picture/'+file);
for(const file of ['manifest.json','targets.json','worker.js'])copy('chrome-extension/'+file,app+'/chrome-extension/'+file);
fs.writeFileSync(app+'/package.json',JSON.stringify({name:'kurisu',productName:'Kurisu',version:pkg.version,main:pkg.main}));
const actions=library.listActions();
if(!library.matchesArtwork({asset:'amadeus-default.png',width:1254,height:1254},app+'/picture') ||
   actions.length!==Object.keys(require('../src/dialogue.json')).length)throw Error('Artwork or action count mismatch');
const catalog=actions.map(({name,fullFrame,url})=>{
  if(!require('../src/dialogue.json')[name])throw Error(name);
  // Keep the original full-frame tilt, whose pixel sampler is costly on slower PCs.
  if(fullFrame){
    const file=path.basename(fileURLToPath(url));
    copy(fileURLToPath(url),path.join(app,'action',name,file));
    return {name,fullFrame,file};
  }
  return {name,fullFrame};
});
fs.writeFileSync(app+'/src/actions.json',JSON.stringify(catalog));
for(const mode of ['coat','regular'])run(process.execPath,['tools/motion/build-coat.cjs',app+'/src/'+mode+'-scenes.js','--'+mode],{stdio:'inherit'});
copy('tools/QuickStart.txt',dir+'/QuickStart.txt');
