import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath,pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
const puppeteer=createRequire(path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','threejs','package.json'))('puppeteer-core');
// usage: node render.mjs <storyId> <still|one|frames|view> [t | "ex,ey,ez,ax,ay,az,fov"]
const T=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(T,'..'),id=process.argv[2],mode=process.argv[3]||'still',S=path.join(ROOT,'stories',id);
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
await new Promise(o=>srv.listen(0,'127.0.0.1',o));
const exe=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>p&&fs.existsSync(p));
const b=await puppeteer.launch({executablePath:exe,headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist'],protocolTimeout:170000});
try{
const p=await b.newPage();p.on('console',m=>{const t=m.text();if(!/404/.test(t))console.log('page:',t)});p.on('pageerror',e=>console.log('pageerror:',e.message));
await p.goto(`http://127.0.0.1:${srv.address().port}/library/engine/stage.html?story=${id}`,{timeout:240000});await p.waitForFunction('window.ready',{timeout:240000});
const meta=await p.evaluate(()=>window.meta),dur=meta.duration,fps=meta.fps;
const fr=path.join(S,'frames');fs.mkdirSync(fr,{recursive:true});
const save=(d,f)=>fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
const shot=async(t,f)=>save(await p.evaluate(t=>window.frame(t),t),f);
if(mode==='one'){await shot(+(process.argv[4]||1),path.join(S,'one.png'))}
else if(mode==='view'){const v=process.argv[4].split(',').map(Number);save(await p.evaluate(v=>window.view([v[0],v[1],v[2]],[v[3],v[4],v[5]],v[6]),v),path.join(S,'view.png'))}
else if(mode==='still'){const ts=process.argv[4]?process.argv[4].split(',').map(Number):[.5,1,1.5,2,2.5,3,3.5,3.9].map(x=>x*dur/4);
 for(let i=0;i<ts.length;i++)await shot(ts[i],path.join(fr,`s${i}.png`));
 const r=spawnSync('ffmpeg',['-y','-v','error','-i',path.join(fr,'s%d.png'),'-vf',`scale=420:-2,tile=${Math.min(4,ts.length)}x${Math.ceil(ts.length/4)}`,'-frames:v','1',path.join(S,'sheet.png')],{encoding:'utf8'});console.log(r.stderr||'sheet ok')}
else{const t0=Date.now(),n=Math.round(dur*fps);for(let i=0;i<n;i++)await shot(i/fps,path.join(fr,`f${String(i).padStart(4,'0')}.png`));
 // sfx
 const sp=path.join(S,'sfx.mjs');if(fs.existsSync(sp)){const SR=44100,n2=Math.round(SR*dur),x=(await import(pathToFileURL(sp).href+'?'+Date.now())).default(SR,n2);
  const w=Buffer.alloc(44+n2*2);w.write('RIFF',0);w.writeUInt32LE(36+n2*2,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(SR,24);w.writeUInt32LE(SR*2,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(n2*2,40);
  for(let i=0;i<n2;i++)w.writeInt16LE(Math.round(Math.tanh(x[i])*30000),44+i*2);fs.writeFileSync(path.join(S,'sfx.wav'),w)}
 console.log('frames ok',n,'seconds',(Date.now()-t0)/1000)}
}finally{await b.close();srv.close()}
