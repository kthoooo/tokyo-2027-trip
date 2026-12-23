import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {V3_CHAPTERS} from '../web/v3.js';
import {BASE_DETAILS} from '../web/details-data.js';
import {DISNEY_ATTRACTIONS} from '../web/disney-data.js';
import {foodModesFor} from '../web/phrases.js';

test('V4 design system wired into HTML, SW, and build auto-hash',()=>{
  const html=fs.readFileSync('web/index.html','utf8');
  const sw=fs.readFileSync('web/sw.js','utf8');
  const build=fs.readFileSync('build.mjs','utf8');
  assert.ok(fs.existsSync('web/v4.css'));
  assert.ok(html.includes('href="./v4.css"'));
  assert.ok(sw.includes("'./v4.css'"));
  assert.ok(sw.includes("const cacheKey='tokyo-v5-"));
  assert.ok(sw.includes("startsWith('tokyo-v5-')"));
  assert.ok(html.includes("var expected='tokyo-v5-"));
  assert.ok(build.includes('/tokyo-v[45]-[\\w-]+/g'));
  for(const filler of ['YOUR JOURNEY','>CHAPTERS<','OUTBOUND ·','RETURN ·','BASECAMP ·']){
    assert.ok(!html.includes(filler),'filler kicker left in HTML: '+filler);
  }
});

test('V4.2 hotel card uses real Randor suite photo and keeps station photo strictly in accessPhotos',()=>{
  const html=fs.readFileSync('web/index.html','utf8');
  assert.ok(html.includes('href="./v42.css"'));
  assert.ok(html.includes('v3-hotel-card hotel-strip has-real-photo'));
  assert.ok(html.includes('./media/hotel-randor-w10.webp'));
  assert.ok(!html.includes('afed07619797.webp'));
  const hotel=BASE_DETAILS['d1-12'];
  assert.ok(hotel&&Array.isArray(hotel.photos)&&hotel.photos.length>=10);
  assert.equal(hotel.photos[0].url,'./media/hotel-randor-w10.webp');
  assert.equal(hotel.photos[0].cover,true);
  assert.ok(!hotel.photos.some(p=>p.url.includes('afed07619797')));
  assert.ok(Array.isArray(hotel.accessPhotos)&&hotel.accessPhotos.length===1);
  const stPhoto=hotel.accessPhotos.find(p=>p.id==='p-d1-12-1');
  assert.ok(stPhoto);
  assert.equal(stPhoto.cover,false);
  assert.ok(stPhoto.caption.includes('숙소 사진 아님'));
  for(const ph of hotel.photos){
    assert.ok(fs.existsSync('web/'+ph.url.slice(2)),'missing Randor photo: '+ph.url);
  }
  const sw=fs.readFileSync('web/sw.js','utf8');
  assert.ok(sw.includes("'./v42.css'"));
  assert.ok(sw.includes("'./v43.css'"));
  assert.ok(sw.includes("'./v46.css'"));
  assert.ok(sw.includes("'./media/hero-day-v46-1920.webp'"));
  assert.ok(sw.includes("'./media/hero-night-v46-1920.webp'"));
  assert.ok(sw.includes("'./media/hero-day-v46-mob-1080.webp'"));
  assert.ok(sw.includes("'./media/hero-night-v46-mob-1080.webp'"));
  assert.ok(sw.includes("'./media/hotel-randor-w10.webp'"));
  for(const f of [
    'hero-day-v46-1920.webp','hero-day-v46-2560.webp','hero-day-v46-3840.webp','hero-day-v46-5120.webp',
    'hero-day-v46-mob-1080.webp','hero-day-v46-mob-1440.webp',
    'hero-night-v46-1920.webp','hero-night-v46-2560.webp','hero-night-v46-3840.webp','hero-night-v46-5120.webp',
    'hero-night-v46-mob-1080.webp','hero-night-v46-mob-1440.webp'
  ]){
    assert.ok(fs.existsSync('web/media/'+f),'missing V4.6 hero tier: '+f);
  }
  assert.ok(html.includes('id="coverImgDay"')&&html.includes('id="coverImgNight"'));
  assert.ok(html.includes('<picture class="cine-picture cine-layer-day">'));
  assert.ok(html.includes('(max-width: 760px) and (orientation: portrait)'));
  assert.ok(html.includes('hero-day-v46-3840.webp 3840w'));
  assert.ok(html.includes('hero-day-v46-mob-1440.webp 1440w'));
  const v5src=fs.readFileSync('web/v5.js','utf8');
  assert.ok(v5src.includes('hero-night-v46-3840.webp 3840w')&&v5src.includes('hero-night-v46-mob-1440.webp 1440w'));
});

test('V4.4 real official food photos (Aona, Ichiyoshi, Minokin) and distinct Mermaid Lagoon WebPs',()=>{
  for(const [id,file] of [['d2-06','./media/aona-1.webp'],['d4-03','./media/ichiyoshi-real-1.webp'],['d4-05','./media/minokin-1.webp']]){
    const d=BASE_DETAILS[id];
    assert.ok(d?.photos?.length>0,'missing food photo for '+id);
    assert.equal(d.photos[0].url,file);
    assert.equal(d.photos[0].kind,'food');
    assert.ok(fs.existsSync('web/'+file.slice(2)));
  }
  assert.ok(BASE_DETAILS['d4-05'].photos.some(p=>p.url==='./media/minokin-g2.webp'));
  assert.ok(BASE_DETAILS['d4-05'].accessPhotos?.some(p=>p.id==='p-d4-05-1'));
  const mermaidIds=['jellyfish','blowfish','whirlpool'];
  const urls=mermaidIds.map(id=>DISNEY_ATTRACTIONS.find(a=>a.id===id)?.photoUrl);
  assert.deepEqual(urls,['./disney/jellyfish.webp','./disney/blowfish.webp','./disney/whirlpool.webp']);
  assert.equal(new Set(urls).size,3);
  const sw=fs.readFileSync('web/sw.js','utf8');
  assert.ok(sw.includes("'./v44.css'"));
  assert.ok(sw.includes("'./v45.css'"));
  for(const id of mermaidIds){
    assert.ok(fs.existsSync(`web/disney/${id}.webp`));
    assert.ok(sw.includes(`'${id}'`),'sw.js must precache '+id);
  }
});

test('V4.7 chapter photography uses Retina 1920w+1080w verified Odaiba, Shibuya, DisneySea, Akihabara assets',()=>{
  assert.equal(V3_CHAPTERS[0].photo,'./media/ch-day1-v47-1920.webp');
  assert.equal(V3_CHAPTERS[1].photo,'./media/ch-day2-v47-1920.webp');
  assert.equal(V3_CHAPTERS[2].photo,'./media/ch-day3-v47-1920.webp');
  assert.equal(V3_CHAPTERS[3].photo,'./media/ch-day4-v47-1920.webp');
  for(const ch of V3_CHAPTERS){
    const p='web/'+ch.photo.replace(/^\.\//,'');
    const st=fs.statSync(p);
    assert.ok(st.size>100000,'chapter Retina photo unexpectedly small: '+p);
    assert.ok(ch.srcset&&ch.srcset.includes('1080w')&&ch.srcset.includes('1920w'),'missing srcset on '+ch.photo);
  }
});

test('V4.4 clean day switch and dedicated full-page appHost views',()=>{
  const app=fs.readFileSync('web/app.js','utf8');
  const setDayBlock=app.slice(app.indexOf('function setDay('),app.indexOf('function clocks('));
  assert.ok(!setDayBlock.includes('withTransition('),'setDay must not use overlapping ViewTransition');
  const features=fs.readFileSync('web/features.js','utf8');
  const extras=fs.readFileSync('web/extras.js','utf8');
  const shopping=fs.readFileSync('web/shopping.js','utf8');
  const vault=fs.readFileSync('web/vault.js','utf8');
  assert.ok(features.includes("appHost('disney'"));
  assert.ok(features.includes("appHost('joypolis'"));
  assert.ok(extras.includes("appHost('expenses'"));
  assert.ok(shopping.includes("appHost('shopping'"));
  assert.ok(vault.includes("appHost('vault'"));
  assert.ok(app.includes("setAppSwitchHandler("));
});

test('V4 restaurant phrase modes exclude AYCE from ramen and flat-price izakaya',()=>{
  const ramen=foodModesFor({id:'d1-07',title:'라멘 바리오 신바시 본점',category:'food',status:'현장'},BASE_DETAILS['d1-07']);
  assert.ok(ramen.has('ramen'));
  assert.ok(!ramen.has('ayce'));
  assert.ok(!ramen.has('reserved'));

  const tori=foodModesFor({id:'d1-16',title:'토리키조쿠 닛포리점',category:'food',status:'현장 방문'},BASE_DETAILS['d1-16']);
  assert.ok(tori.has('izakaya'));
  assert.ok(!tori.has('ayce'));
  assert.ok(!tori.has('reserved'));

  const uotami=foodModesFor({id:'d1-13',title:'우오타미 닛포리 동쪽 출구역앞점',category:'food',status:'예약 권장'},BASE_DETAILS['d1-13']);
  assert.ok(uotami.has('ayce'));
  assert.ok(uotami.has('izakaya'));
});

test('V4.6 direct itinerary navigation, replaceState tab switch, class reset & light dissolve',()=>{
  const html=fs.readFileSync('web/index.html','utf8');
  const ui=fs.readFileSync('web/ui.js','utf8');
  const app=fs.readFileSync('web/app.js','utf8');
  const css=fs.readFileSync('web/v46.css','utf8');
  const sw=fs.readFileSync('web/sw.js','utf8');

  assert.ok(html.includes('id="appBackBtn" class="v44-back-btn" aria-label="여행 일정으로 이동">← 일정으로</button>'));
  assert.ok(ui.includes('closeAppView({goToPlan:true})'));
  assert.ok(ui.includes("if(goToPlan){"));
  assert.ok(ui.includes("scrollIntoView({block:'start',behavior:'auto'})"));
  assert.ok(ui.includes('if(wasInApp){'));
  assert.ok(ui.includes('history.replaceState({v44App:viewKey}'));
  assert.ok(ui.includes("body.className='v44-app-body';"));
  assert.ok(app.includes('closeAppView({fromPop:true,restoreScroll:!isSection})'));
  assert.ok(css.includes('#FAF9F6 100%'));
  assert.ok(css.includes('#0B1320 100%'));
  assert.ok(css.includes('will-change: auto !important;'));
  assert.ok(sw.includes('oldHero'));
  assert.ok(!sw.includes("mc.delete(req)") || sw.includes("oldHero.test(u.pathname)"));
});

test('V4.7 hero purity, detail selector fix, Retina boards, vault slots & segmented shopping toggle',()=>{
  const html=fs.readFileSync('web/index.html','utf8');
  const detail=fs.readFileSync('web/detail.js','utf8');
  const features=fs.readFileSync('web/features.js','utf8');
  const vault=fs.readFileSync('web/vault.js','utf8');
  const shopping=fs.readFileSync('web/shopping.js','utf8');
  const extras=fs.readFileSync('web/extras.js','utf8');
  const sw=fs.readFileSync('web/sw.js','utf8');

  assert.ok(!html.includes('<div class="cine-eyebrow">TOKYO 2027</div>'));
  assert.ok(html.includes('href="./v47.css"')&&sw.includes("'./v47.css'"));
  assert.ok(detail.includes("querySelector('.guide-hero-gallery img')"));
  assert.ok(features.includes('./media/banner-disney-v47-1920.webp'));
  assert.ok(features.includes('./media/banner-joypolis-v47-1920.webp'));
  assert.ok(vault.includes('v47-vault-slots'));
  assert.ok(shopping.includes('v47-segmented')&&shopping.includes('v47-store-switch'));
  assert.ok(extras.includes('v47-exp-grid')&&extras.includes('v47-est-grid'));
});

test('V4.8 mobile-only full-width timeline, 16px Korean typography, docked nav & iOS Safari flat media queries',()=>{
  const html=fs.readFileSync('web/index.html','utf8');
  const sw=fs.readFileSync('web/sw.js','utf8');
  const app=fs.readFileSync('web/app.js','utf8');
  const css=fs.readFileSync('web/v48-mobile.css','utf8');

  assert.ok(html.includes('href="./v48-mobile.css"')&&sw.includes("'./v48-mobile.css'"));
  assert.ok(app.includes("'mob-card-time'"));
  assert.ok(css.includes('.mob-card-time {\n  display: none;\n}'));
  assert.ok(css.includes('grid-template-columns: none !important;'));
  assert.ok(css.includes('word-break: keep-all;'));
  assert.ok(css.includes('font-size: 16px !important;'));
  assert.ok(css.includes('-webkit-line-clamp: 3;'));
  assert.ok(css.includes('min-height: 44px !important;'));
  assert.ok(css.includes('env(safe-area-inset-bottom)'));
  assert.equal((css.match(/^\s{2,}@media\b/gm)||[]).length,0,'no nested @media queries inside v48-mobile.css');
});

test('V4.9 24/24 shopping photos, food photos, structured transit rows, 21:9/16:9 crop & scroll lock',async()=>{
  const {SHOPPING_ITEMS}=await import('../web/shopping-data.js');
  assert.equal(SHOPPING_ITEMS.length,24);
  for(const item of SHOPPING_ITEMS){
    assert.ok(item.photoUrl&&item.photoUrl.startsWith('./media/'),'missing local photo for '+item.id);
    assert.ok(fs.existsSync('web/'+item.photoUrl.slice(2)),'missing shopping file '+item.photoUrl);
    assert.ok(/^[\w-]+\.webp$/.test(item.photoUrl.slice(8)),'unsafe shopping filename '+item.photoUrl);
  }
  for(const [id,url] of [
    ['d1-16','./media/tori-momo-v49.webp'],
    ['d2-02','./media/tsukiji-kanno-don-v49.webp'],
    ['d2-11','./media/maccha-parfait-v49.webp'],
    ['d4-07','./media/eggbaby-pudding-v49.webp']
  ]){
    const d=BASE_DETAILS[id];
    assert.equal(d.photos[0].url,url);
    assert.ok(fs.existsSync('web/'+url.slice(2)));
  }
  const sindbad=DISNEY_ATTRACTIONS.find(a=>a.id==='sindbad');
  assert.equal(sindbad.photoUrl,'./disney/sindbad-v49.webp');
  assert.ok(fs.existsSync('web/disney/sindbad-v49.webp'));
  const centerRaw=fs.readFileSync('web/disney-data.js','utf8');
  assert.equal((centerRaw.match(/photoSourceUrl:/g)||[]).length,DISNEY_ATTRACTIONS.length,'no duplicate photoSourceUrl keys in disney-data.js');

  const html=fs.readFileSync('web/index.html','utf8');
  const sw=fs.readFileSync('web/sw.js','utf8');
  const app=fs.readFileSync('web/app.js','utf8');
  const detail=fs.readFileSync('web/detail.js','utf8');
  const v49=fs.readFileSync('web/v49.css','utf8');
  assert.ok(html.includes('href="./v49.css"')&&sw.includes("'./v49.css'"));
  assert.ok(app.includes('transitFactsFor')&&app.includes('transit-meta-rows'));
  assert.ok(app.includes('is-crop-21-9')&&app.includes('is-crop-16-9'));
  assert.ok(detail.includes('requestAnimationFrame'));
  assert.ok(v49.includes('html:has(dialog[open])')&&v49.includes('object-fit: contain !important;'));
});
