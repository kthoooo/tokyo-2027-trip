import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {weatherEndpoint} from './web/extras.js';
import {execFileSync} from 'node:child_process';
const assets={},types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',jpg:'image/jpeg',webmanifest:'application/manifest+json'};
for(const f of fs.readdirSync('web')){
 const type=types[f.split('.').at(-1)];if(!type)throw Error(f);
 if(f.endsWith('.js'))execFileSync(process.execPath,['--check','web/'+f]);
 assets[f]=[type,fs.readFileSync('web/'+f,type.startsWith('image/')?'base64':'utf8')];
}
const hash=createHash('sha256').update(JSON.stringify(assets)).digest('hex').slice(0,14);
assets['sw.js'][1]=assets['sw.js'][1].replace('20261219-a',hash);
assets['index.html'][1]=assets['index.html'][1].replace('20261219-a',hash);
const validators=['itinerary.js','state.js'].map(f=>assets[f][1].replace(/^import .*?;$/gm,'').replace(/^export /gm,'')).join('\n');
const worker='const assets='+JSON.stringify(assets)+';\nconst weatherEndpoint='+JSON.stringify(weatherEndpoint)+';\n'+validators+'\n'+fs.readFileSync('owner-auth.js','utf8')+'\n'+fs.readFileSync('server.js','utf8');
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js',worker);
execFileSync(process.execPath,['--check','dist/server/index.js']);
console.log('Worker build',hash,Buffer.byteLength(worker));
