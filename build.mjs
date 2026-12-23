import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {weatherEndpoint} from './web/extras.js';
import {execFileSync} from 'node:child_process';
const assets={},types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',jpg:'image/jpeg',webp:'image/webp',webmanifest:'application/manifest+json'};
fs.rmSync('dist/public',{recursive:true,force:true});
fs.mkdirSync('dist/public',{recursive:true});
function walkWeb(dir,prefix=''){
 for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
  const rel=prefix?prefix+'/'+ent.name:ent.name;
  if(ent.isDirectory()){walkWeb(dir+'/'+ent.name,rel);continue}
  const type=types[ent.name.split('.').at(-1)];if(!type)throw Error(rel);
  if(ent.name.endsWith('.js'))execFileSync(process.execPath,['--check',dir+'/'+ent.name]);
  // Serve WebP media via Cloudflare Workers Static Assets (zero Worker bundle bloat!)
  if(type==='image/webp'){
   const dst='dist/public/'+rel;
   fs.mkdirSync(dst.slice(0,dst.lastIndexOf('/')),{recursive:true});
   fs.copyFileSync(dir+'/'+ent.name,dst);
   continue;
  }
  assets[rel]=[type,fs.readFileSync(dir+'/'+ent.name,type.startsWith('image/')?'base64':'utf8')];
 }
}
walkWeb('web');
const hash=createHash('sha256').update(JSON.stringify(assets)).digest('hex').slice(0,14);
assets['sw.js'][1]=assets['sw.js'][1].replace(/tokyo-v[45]-[\w-]+/g,'tokyo-v5-'+hash);
assets['index.html'][1]=assets['index.html'][1].replace(/tokyo-v[45]-[\w-]+/g,'tokyo-v5-'+hash);
const validators=['itinerary.js','details-data.js','state.js','v5.js'].map(f=>assets[f][1].replace(/^import .*?;$/gm,'').replace(/^export /gm,'')).join('\n');
const worker='const assets='+JSON.stringify(assets)+';\nconst weatherEndpoint='+JSON.stringify(weatherEndpoint)+';\n'+validators+'\n'+fs.readFileSync('owner-auth.js','utf8')+'\n'+fs.readFileSync('web-push.js','utf8')+'\n'+fs.readFileSync('server.js','utf8');
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js',worker);
execFileSync(process.execPath,['--check','dist/server/index.js']);
console.log('Worker build',hash,Buffer.byteLength(worker));
