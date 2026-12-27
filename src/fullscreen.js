const {spawn} = require('node:child_process');
const {createInterface} = require('node:readline');
const path = require('node:path');

// Only a visibility bit crosses the pipe. No screenshots or window titles.
function watch(onChange, executable=path.join(__dirname,'FullscreenWatch.exe')) {
  const child = spawn(executable,[],{
    windowsHide:true, stdio:['pipe','pipe','ignore']
  });
  let stopped=false;
  const lines=createInterface({input:child.stdout});
  lines.on('line',line=>{
    if (!stopped && (line==='1' || line==='0')) onChange(line==='1');
  });
  child.stdin.on('error',()=>{}); // watcher may have exited during shutdown
  child.once('error',error=>console.warn('Fullscreen detection unavailable:',error.message));
  child.once('close',()=>{
    if (!stopped) onChange(false);
  });
  return ()=>{
    stopped=true;
    lines.close();
    child.stdin.end();
  };
}
module.exports={watch};
