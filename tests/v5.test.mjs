import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
import worker from '../dist/server/index.js';
import {BASE} from '../web/itinerary.js';
import {BASE_DETAILS} from '../web/details-data.js';
import {empty,update} from '../web/state.js';
import {
  v5Daypart,
  resolveHeroCover,
  EXPANDED_TRANSIT_IDS,
  PUSH_TRANSIT_IDS,
  buildPushSchedule,
  duePushTargets,
  tripPhase,
  computeNextDestination,
  transitElapsedMinutes,
  nextDepartureCountdown,
  googlePlaceSearchUrl,
  mergeShoppingChecks,
  JOYPOLIS_FLOOR_URL,
  DISNEY_APP_KR_URL
} from '../web/v5.js';

function b64u(bytes){
  return Buffer.from(bytes).toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}

async function generateEphemeralVapid(){
  const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const rawPub=new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey));
  const jwkPriv=await crypto.subtle.exportKey('jwk',pair.privateKey);
  return {publicKey:b64u(rawPub),privateKey:jwkPriv.d};
}

async function generateEphemeralSubscription(){
  const pair=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const rawPub=new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey));
  const auth=crypto.getRandomValues(new Uint8Array(16));
  return {p256dh:b64u(rawPub),auth:b64u(auth)};
}

function makeMockD1(){
  const db=new DatabaseSync(':memory:');
  db.exec(fs.readFileSync('drizzle/0000_trips.sql','utf8'));
  db.exec(fs.readFileSync('drizzle/0001_media.sql','utf8'));
  db.exec(fs.readFileSync('drizzle/0002_v5_push_shopping.sql','utf8'));
  return {
    db,
    prepare(query){
      const execWith=(args=[])=>({
        async first(){return db.prepare(query).get(...args)||null;},
        async all(){return {results:db.prepare(query).all(...args)};},
        async run(){const info=db.prepare(query).run(...args);return {meta:{changes:Number(info.changes||0)}};}
      });
      return {
        ...execWith([]),
        bind(...args){return execWith(args);}
      };
    }
  };
}

test('V5.0 4-band Tokyo time photography exact boundaries and manual theme override',()=>{
  const cases=[
    [4*60+59,'night'],
    [5*60,'morning'],
    [8*60+59,'morning'],
    [9*60,'day'],
    [15*60+59,'day'],
    [16*60,'sunset'],
    [17*60+59,'sunset'],
    [18*60,'night'],
    [23*60+59,'night']
  ];
  for(const [m,want] of cases)assert.equal(v5Daypart(m),want,`minute ${m}`);

  assert.equal(resolveHeroCover('system',6*60).key,'morning');
  assert.equal(resolveHeroCover('system',12*60).key,'day');
  assert.equal(resolveHeroCover('system',17*60).key,'sunset');
  assert.equal(resolveHeroCover('system',22*60).key,'night');

  // Manual light/dark overrides time
  assert.equal(resolveHeroCover('light',22*60).key,'day');
  assert.equal(resolveHeroCover('dark',12*60).key,'night');

  // All 4 covers point to existing local WebP files
  for(const m of [6*60,12*60,17*60,22*60]){
    const c=resolveHeroCover('system',m);
    assert.ok(fs.existsSync('web/'+c.desktop.slice(2)),'missing desktop cover: '+c.desktop);
    assert.ok(fs.existsSync('web/'+c.mobile.slice(2)),'missing mobile cover: '+c.mobile);
  }
});

test('V5.0 unified next destination, transit policy, and required time scenarios',()=>{
  assert.equal(tripPhase('2027-01-24'),'before');
  assert.equal(tripPhase('2027-01-25'),'during');
  assert.equal(tripPhase('2027-01-28'),'during');
  assert.equal(tripPhase('2027-01-29'),'after');

  assert.equal(computeNextDestination(BASE,'2027-01-24',12*60).phase,'before');
  assert.equal(computeNextDestination(BASE,'2027-01-29',12*60).phase,'after');

  // 2027-01-25 12:38 Nippori locker expanded & destination preserved
  assert.ok(EXPANDED_TRANSIT_IDS.has('d1-06'));
  const at1238=computeNextDestination(BASE,'2027-01-25',12*60+38);
  assert.equal(at1238.phase,'during');
  assert.equal(at1238.transit.id,'d1-06');
  assert.equal(at1238.target.id,'d1-07');
  assert.equal(at1238.target.title,'라멘 바리오 신바시 본점');

  // 2027-01-25 18:50 transit elapsed 20 min (never mutates completion) & full 50m duration (not 13m leg!)
  const d10=BASE.find(e=>e.id==='d1-10');
  const at1850=computeNextDestination(BASE,'2027-01-25',18*60+50);
  assert.equal(at1850.transit.id,'d1-10');
  assert.equal(at1850.target.id,'d1-13');
  assert.ok(at1850.travelText.includes('약 50분'),`expected 약 50분, got: ${at1850.travelText}`);
  const el1850=transitElapsedMinutes(d10,'2027-01-25',18*60+50);
  assert.equal(el1850.elapsedMin,20);
  assert.equal(el1850.label,'예정 시각 20분 경과');

  // 2027-01-25 20:55 Torikizoku walk duration separated from departure countdown
  const at2055=computeNextDestination(BASE,'2027-01-25',20*60+55);
  assert.equal(at2055.target.title,'토리키조쿠 닛포리점');
  assert.equal(at2055.travelText,'도보 약 5분');
  assert.equal(at2055.departInMin,5);

  // 2027-01-27 16:40 -> 50 min until 17:30 exit
  const d3Cd=nextDepartureCountdown(BASE.filter(e=>e.day===3),'2027-01-27',16*60+40);
  assert.equal(d3Cd.item.id,'d3-07');
  assert.equal(d3Cd.minutesLeft,50);
  assert.equal(d3Cd.label,'다음 출발까지 50분');

  // Day ended & last day ending
  const d1End=computeNextDestination(BASE,'2027-01-25',23*60+55);
  assert.equal(d1End.dayEnded,true);
  assert.equal(d1End.isLastDay,false);
  assert.equal(d1End.nextDay,2);

  const d4End=computeNextDestination(BASE,'2027-01-28',23*60+55);
  assert.equal(d4End.dayEnded,true);
  assert.equal(d4End.isLastDay,true);
  assert.equal(d4End.nextDay,null);

  // Google Maps Search URL (no forced /dir/)
  const url=googlePlaceSearchUrl('鳥貴族 日暮里店');
  assert.ok(url.startsWith('https://www.google.com/maps/search/?api=1&query='));
  assert.ok(!url.includes('/dir/'));
});

test('V5.0 Web Push exact target schedule, no duplicate d1-02, 5-min window & patch tracking',()=>{
  assert.deepEqual([...PUSH_TRANSIT_IDS],['d1-01','d1-05','d3-07','d4-11']);
  const schedule=buildPushSchedule(BASE);
  assert.equal(schedule.length,4);
  assert.deepEqual(
    schedule.map(x=>[x.itemId,x.sendAtIsoUtc]),
    [
      ['d1-01','2027-01-24T18:45:00.000Z'], // 03:45 JST
      ['d1-05','2027-01-25T02:47:00.000Z'], // 11:47 JST
      ['d3-07','2027-01-27T08:15:00.000Z'], // 17:15 JST (distinct from 17:00 prep!)
      ['d4-11','2027-01-28T07:10:00.000Z']  // 16:10 JST
    ]
  );
  assert.ok(!schedule.some(x=>x.itemId==='d1-02'));
  assert.equal(duePushTargets(schedule,Date.parse('2027-01-27T08:14:59.000Z')).length,0);
  assert.equal(duePushTargets(schedule,Date.parse('2027-01-27T08:15:00.000Z'))[0].itemId,'d3-07');
  assert.equal(duePushTargets(schedule,Date.parse('2027-01-27T08:19:59.000Z'))[0].itemId,'d3-07');
  // 5-minute late window blocks stale bursts
  assert.equal(duePushTargets(schedule,Date.parse('2027-01-27T08:20:00.000Z')).length,0);

  // Respects user-patched departure time
  const patched=BASE.map(e=>e.id==='d3-07'?{...e,time:'17:40–18:30'}:e);
  const patchedSched=buildPushSchedule(patched);
  assert.equal(patchedSched.find(x=>x.itemId==='d3-07').sendAtIsoUtc,'2027-01-27T08:25:00.000Z');
});

test('V5.0 web-push RFC 8291 encryption, VAPID ES256 header & SSRF guard',async()=>{
  const wpCode=fs.readFileSync('web-push.js','utf8');
  const ctx={crypto,TextEncoder,URL,btoa,atob,Uint8Array,fetch,JSON,Date,Math,String,Error};
  vm.runInNewContext(wpCode,ctx);

  assert.equal(ctx.isValidPushEndpoint('https://fcm.googleapis.com/fcm/send/abc123def456'),true);
  assert.equal(ctx.isValidPushEndpoint('http://fcm.googleapis.com/fcm/send/abc123def456'),false);
  assert.equal(ctx.isValidPushEndpoint('https://localhost/push/123456789012345'),false);
  assert.equal(ctx.isValidPushEndpoint('https://127.0.0.1/push/123456789012345'),false);
  assert.equal(ctx.isValidPushEndpoint('https://192.168.1.10/push/123456789012345'),false);

  const vapid=await generateEphemeralVapid();
  const sub=await generateEphemeralSubscription();
  const hdr=await ctx.buildVapidHeader('https://fcm.googleapis.com/fcm/send/test1234','mailto:test@example.com',vapid.publicKey,vapid.privateKey,1799999999);
  assert.match(hdr,/^vapid t=[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+, k=[A-Za-z0-9_-]+$/);

  const body=await ctx.encryptWebPushPayload({title:'테스트',body:'본문'},sub.p256dh,sub.auth);
  assert.ok(body instanceof Uint8Array);
  // RFC 8188 header: 16(salt) + 4(rs) + 1(idlen) + 65(keyid) + ciphertext + tag(16) + pad(1)
  assert.ok(body.byteLength>103,`encrypted body too short: ${body.byteLength}`);
  assert.equal(body[20],65); // idlen == 65 (uncompressed P-256 key)
});

test('V5.0 Worker push API, scheduled cron dedup & 410 deactivation',async()=>{
  const d1=makeMockD1();
  const vapid=await generateEphemeralVapid();
  const testKey='ab12'.repeat(16);
  const env={OWNER_KEY:testKey,DB:d1,VAPID_PUBLIC_KEY:vapid.publicKey,VAPID_PRIVATE_KEY:vapid.privateKey,VAPID_SUBJECT:'mailto:test@example.com'};
  const origin='https://example.org';

  // Unconfigured key returns configured:false and never leaks secrets
  const uncfg=await (await worker.fetch(new Request(origin+'/api/push/config'),{...env,VAPID_PRIVATE_KEY:undefined})).json();
  assert.equal(uncfg.configured,false);
  assert.equal(uncfg.publicKey,'');

  // Configured returns public key only
  const cfg=await (await worker.fetch(new Request(origin+'/api/push/config'),env)).json();
  assert.equal(cfg.configured,true);
  assert.equal(cfg.publicKey,vapid.publicKey);
  assert.ok(!JSON.stringify(cfg).includes(vapid.privateKey));

  // Invalid endpoint rejected
  const badSub=await worker.fetch(new Request(origin+'/api/push/subscribe',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({endpoint:'https://127.0.0.1/bad',keys:{p256dh:'a'.repeat(80),auth:'b'.repeat(22)}})}),env);
  assert.equal(badSub.status,400);

  // Subscribe two devices
  const s1=await generateEphemeralSubscription();
  const s2=await generateEphemeralSubscription();
  const ep1='https://fcm.googleapis.com/fcm/send/device-one-12345';
  const ep2='https://fcm.googleapis.com/fcm/send/device-two-67890';
  for(const [ep,k] of [[ep1,s1],[ep2,s2]]){
    const r=await worker.fetch(new Request(origin+'/api/push/subscribe',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({endpoint:ep,keys:k})}),env);
    assert.equal(r.status,200);
  }
  const st1=await (await worker.fetch(new Request(origin+'/api/push/status',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({endpoint:ep1})}),env)).json();
  assert.equal(st1.subscribed,true);

  // Mock fetch: ep1 -> 201 OK, ep2 -> 410 Gone
  const sent=[];
  const origFetch=globalThis.fetch;
  globalThis.fetch=async(url,opts)=>{
    sent.push({url,headers:opts.headers,len:opts.body?.byteLength||0});
    return new Response(null,{status:url===ep2?410:201});
  };
  try{
    const t=Date.parse('2027-01-27T08:15:30.000Z'); // d3-07 17:15 JST
    await worker.scheduled({scheduledTime:t},env,{waitUntil:p=>p});
    await new Promise(r=>setTimeout(r,50));
    assert.equal(sent.length,2);
    assert.equal(sent[0].headers['Content-Encoding'],'aes128gcm');
    assert.match(sent[0].headers.Authorization,/^vapid t=/);

    // Second tick at same window MUST NOT re-send (dedup!)
    await worker.scheduled({scheduledTime:t+30000},env,{waitUntil:p=>p});
    await new Promise(r=>setTimeout(r,50));
    assert.equal(sent.length,2);
  }finally{
    globalThis.fetch=origFetch;
  }

  // ep2 deactivated after 410 Gone
  const st2=await (await worker.fetch(new Request(origin+'/api/push/status',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({endpoint:ep2})}),env)).json();
  assert.equal(st2.subscribed,false);

  // Unsubscribe ep1
  const un=await worker.fetch(new Request(origin+'/api/push/unsubscribe',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({endpoint:ep1})}),env);
  assert.equal(un.status,200);
  const st1After=await (await worker.fetch(new Request(origin+'/api/push/status',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({endpoint:ep1})}),env)).json();
  assert.equal(st1After.subscribed,false);
});

test('V5.0 collaborative per-item shopping_checks sync prevents overwrites and isolates unlinked/vault',async()=>{
  const d1=makeMockD1();
  const testKey='cd34'.repeat(16);
  const env={OWNER_KEY:testKey,DB:d1};
  const origin='https://example.org';

  // Login owner & start share link
  const loginRes=await worker.fetch(new Request(origin+'/owner-login',{method:'POST',headers:{origin,'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({key:testKey})}),env);
  const cookie=loginRes.headers.get('set-cookie').split(';')[0];

  // Unlinked owner before start -> rejected (isolated!)
  assert.equal((await worker.fetch(new Request(origin+'/api/shopping-checks',{headers:{cookie}}),env)).status,401);
  // Anonymous -> rejected
  assert.equal((await worker.fetch(new Request(origin+'/api/shopping-checks'),env)).status,401);

  const started=await (await worker.fetch(new Request(origin+'/api/trip',{method:'POST',headers:{cookie,origin,'content-type':'application/json'},body:JSON.stringify({op:'start',revision:0,data:empty()})}),env)).json();
  const share=started.share;

  // Two linked devices concurrently toggle DIFFERENT items (owner -> shop-01, companion -> shop-02)
  const [rOwner,rComp]=await Promise.all([
    worker.fetch(new Request(origin+'/api/shopping-checks',{method:'POST',headers:{cookie,origin,'content-type':'application/json'},body:JSON.stringify({itemId:'shop-01',bought:true})}),env),
    worker.fetch(new Request(origin+'/api/shopping-checks',{method:'POST',headers:{'x-trip-view':share,origin,'content-type':'application/json'},body:JSON.stringify({itemId:'shop-02',bought:true})}),env)
  ]);
  assert.equal(rOwner.status,200);
  assert.equal(rComp.status,200);

  // BOTH items preserved!
  const merged=await (await worker.fetch(new Request(origin+'/api/shopping-checks',{headers:{cookie}}),env)).json();
  assert.equal(merged.checks['shop-01'].bought,true);
  assert.equal(merged.checks['shop-02'].bought,true);

  // Same-item toggle converges to latest server version
  const uncheck=await (await worker.fetch(new Request(origin+'/api/shopping-checks',{method:'POST',headers:{'x-trip-view':share,origin,'content-type':'application/json'},body:JSON.stringify({itemId:'shop-01',bought:false})}),env)).json();
  assert.equal(uncheck.version,2);
  assert.equal(uncheck.bought,false);
  assert.equal(uncheck.checks['shop-02'].bought,true);

  // Local merge helper keeps quantity/custom prices while converging bought flag
  const localMerged=mergeShoppingChecks({'shop-01':{qty:3,actualYen:1200,bought:true}},uncheck.checks);
  assert.equal(localMerged['shop-01'].qty,3);
  assert.equal(localMerged['shop-01'].actualYen,1200);
  assert.equal(localMerged['shop-01'].bought,false);
  assert.equal(localMerged['shop-02'].bought,true);

  // Vault remains 100% local (no server upload endpoint)
  assert.equal((await worker.fetch(new Request(origin+'/api/vault'),env)).status,404);
});

test('V5.0 UI wiring: bottom nav, official board URLs, SW push & CSS Liquid Glass fallback',()=>{
  const app=fs.readFileSync('web/app.js','utf8');
  const html=fs.readFileSync('web/index.html','utf8');
  const ui=fs.readFileSync('web/ui.js','utf8');
  const sw=fs.readFileSync('web/sw.js','utf8');
  const css=fs.readFileSync('web/v5.css','utf8');
  const vault=fs.readFileSync('web/vault.js','utf8');

  // Strictly 홈 / 일정 / 지도 / 티켓 / 더보기 bottom nav (built dynamically in app.js)
  assert.ok(app.includes("['홈','일정','지도','티켓','더보기']"));

  // Official V5.0 board URLs
  assert.equal(JOYPOLIS_FLOOR_URL,'https://tokyo-joypolis.com/floor/');
  assert.equal(DISNEY_APP_KR_URL,'https://www.tokyodisneyresort.jp/kr/tdr/app/');

  // paths() uses Google Maps Search (no forced /dir/)
  const pathsFn=ui.slice(ui.indexOf('export function paths('));
  assert.ok(pathsFn.includes('mapUrl(e.map||e.title)'));
  assert.ok(!pathsFn.includes('directions(')&&!pathsFn.includes('/maps/dir/'));

  // SW skips caching push & shopping-checks and handles push/notificationclick
  assert.ok(sw.includes("'/api/push/'")&&sw.includes("'/api/shopping-checks'"));
  assert.ok(sw.includes("addEventListener('push'")&&sw.includes("addEventListener('notificationclick'"));

  // Klook Skyliner marked 사전 구매 완료 (never conflates scheduled train with confirmed seat)
  assert.ok(vault.includes('사전 구매 완료'));

  // Liquid Glass + opaque fallback + reduced motion + data-v5-cover override
  assert.ok(css.includes('--v5-solid-fallback'));
  assert.ok(css.includes('@supports ((backdrop-filter: blur(1px))'));
  assert.ok(css.includes('prefers-reduced-motion: reduce'));
  assert.ok(css.includes('html[data-v5-cover="day"]'));

  // Every openShoppingPanel call passes getSyncInfo
  const shopCalls=app.split('\n').filter(l=>l.includes('openShoppingPanel(')&&!l.includes('import '));
  assert.ok(shopCalls.length>=6);
  for(const c of shopCalls)assert.ok(c.includes('getSyncInfo'),'missing getSyncInfo in '+c);
});
