// Rebuild only stories/<id>/sfx.wav from sfx.mjs (same format render.mjs writes), no frame rendering.
// usage: node gen_sfx.mjs <id>
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const ROOT=path.dirname(path.dirname(fileURLToPath(import.meta.url)));const id=process.argv[2];const S=path.join(ROOT,'stories',id);
const TL=JSON.parse(fs.readFileSync(path.join(S,'timeline.json'),'utf8'));const dur=TL.duration;
const SR=44100,n2=Math.round(SR*dur);const x=(await import(pathToFileURL(path.join(S,'sfx.mjs')).href+'?'+Date.now())).default(SR,n2);
const w=Buffer.alloc(44+n2*2);w.write('RIFF',0);w.writeUInt32LE(36+n2*2,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(SR,24);w.writeUInt32LE(SR*2,28);w.writeUInt16LE(2,32);w.writeUInt16LE(16,34);w.write('data',36);w.writeUInt32LE(n2*2,40);
for(let i=0;i<n2;i++)w.writeInt16LE(Math.round(Math.tanh(x[i])*30000),44+i*2);fs.writeFileSync(path.join(S,'sfx.wav'),w);console.log('SFX_WAV_OK',dur);
