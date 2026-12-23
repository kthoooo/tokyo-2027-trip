import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {V3_CHAPTERS,V3_COVERS,v3Daypart} from '../web/v3.js';

test('V3 4-band Tokyo time photography exact boundaries (05:00 / 08:00 / 16:00 / 18:30)',()=>{
  assert.equal(v3Daypart(4*60+59),'night');
  assert.equal(v3Daypart(5*60),'sunrise');
  assert.equal(v3Daypart(7*60+59),'sunrise');
  assert.equal(v3Daypart(8*60),'day');
  assert.equal(v3Daypart(15*60+59),'day');
  assert.equal(v3Daypart(16*60),'sunset');
  assert.equal(v3Daypart(18*60+29),'sunset');
  assert.equal(v3Daypart(18*60+30),'night');
  assert.equal(v3Daypart(23*60+59),'night');
  for(const [k,meta] of Object.entries(V3_COVERS)){
    assert.ok(meta.src&&meta.credit&&meta.creditUrl,'missing cover meta: '+k);
    assert.ok(fs.existsSync('web/'+meta.src.replace(/^\.\//,'')),'missing cover file: '+meta.src);
  }
});

test('V3 4-day magazine chapters and dynamic day accent colors exist and match real assets',()=>{
  assert.equal(V3_CHAPTERS.length,4);
  assert.deepEqual(V3_CHAPTERS.map(c=>c.accent),['#D88054','#D9473F','#3177B8','#6876AF']);
  for(const ch of V3_CHAPTERS){
    assert.ok(fs.existsSync('web/'+ch.photo.replace(/^\.\//,'')),'missing chapter photo: '+ch.photo);
  }
});

test('V3 HTML & SW structure: fullscreen intro, boarding passes without fake QR, v3 assets cached',()=>{
  const html=fs.readFileSync('web/index.html','utf8');
  assert.ok(html.includes('id="cineHero"'));
  assert.ok(html.includes('도쿄<span class="cine-dot">.</span>'));
  assert.ok(html.includes('cine-reveal-curtain'));
  assert.ok(html.includes('v3-pass'));
  assert.ok(html.includes('탑승권 아님'));
  assert.ok(!/fake-qr|qr-deco|barcode/i.test(html));
  const sw=fs.readFileSync('web/sw.js','utf8');
  assert.ok(sw.includes('./v3.css')&&sw.includes('./v3.js'));
});
