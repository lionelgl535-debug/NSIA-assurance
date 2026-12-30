import assert from 'node:assert/strict';
import {db} from './db.mjs';
import worker from '../dist/server/index.js';
const env={DB:db()};
const host='https://test.example';
let cookie='';
async function call(route,body,status=200,user='one',origin=host){
 const req=new Request(host+'/api/client/'+route,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',origin,cookie},body:body?JSON.stringify(body):undefined});
 const res=await worker.fetch(req,{...env,VISITOR_ID:user});
 const result=await res.json();
 assert.equal(res.status,status,route+' '+JSON.stringify(result));
 if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];
 return result;
}
const prefix={channel:'phone',contact:'00 000 00 01',code:'nsia-demo-001',purpose:'login'};
const email={channel:'email',contact:'CLIENT@example.com'};
assert.equal((await call('session')).demo,true);
assert.equal((await call('payment-profile',{code:prefix.code})).code,'NSIA-DEMO-001');
const holders=new Set();
const names=['AUTO','SANTE','VIE','VOYAGE','MRH','ACCIDENTS','RETRAITE','ETUDES','PRO'];
for(const [i,product] of names.entries()){
 const code='NSIA-DEMO-00'+(i+1);
 const policy=await call('payment-profile',{code});
 assert.equal(policy.product,product);
 assert.ok(policy.holder.firstName && policy.holder.lastName);
 holders.add(policy.holder.lastName+' '+policy.holder.firstName);
 assert.equal(policy.schedule.length,product==='VOYAGE'?1:12);
 assert.equal(policy.payments.length,policy.paid);
 assert.ok(policy.schedule.every((s,j)=>s.value>0&&(!j||s.day>policy.schedule[j-1].day)));
}
assert.equal(holders.size,names.length);
const instalment={code:prefix.code,start:3,count:3,method:'Airtel Money'};
const simulate=(input,status=200,user='one')=>call('simulate-payment',input,status,user);
for(const count of [0,10,-1,1.5,'2'])await simulate({...instalment,count},400);
for(const method of ['other','Carte bancaire',null,''])await simulate({...instalment,method},400);
await simulate({...instalment,start:5},409);
await simulate(instalment,401,'');
await simulate({...instalment,amount:1},400);
const updated=await simulate({...instalment,product:'VIE'});
assert.equal(updated.product,'AUTO');
assert.deepEqual(updated.holder,{firstName:'Grâce',lastName:'Mabiala'});
assert.equal(updated.paid,6);
assert.match(updated.payments.at(-1).time,/^\d{2}:\d{2}:\d{2}$/);
assert.equal(updated.payments.at(-1).amount,25500);
assert.equal(updated.payments.at(-1).fee,893);
assert.equal(updated.payments.at(-1).total,26393);
assert.equal(updated.payments[0].fee,undefined);
assert.equal(updated.payments.at(-1).method,'Airtel Money');
await simulate(instalment,409);
assert.deepEqual(await call('payment-profile',{code:prefix.code}),updated);
assert.equal((await call('payment-profile',{code:prefix.code},200,'two')).paid,3);
assert.equal((await call('payment-profile',{code:'NSIA-DEMO-002'})).paid,3);
assert.equal((await simulate({...instalment,start:6,count:6})).paid,12);
await simulate({...instalment,start:12,count:1},400);
const trip={...instalment,code:'NSIA-DEMO-004',start:0,count:1};
await simulate({...trip,count:2},400);
assert.equal((await simulate(trip)).payments[0].amount,10000);
await simulate(trip,409);
const monthly={code:'NSIA-DEMO-001',start:3,balance:76500,amount:8500,method:'MTN Mobile Money',total:8798};
const charged=await simulate(monthly,200,'two');
assert.equal(charged.paid,4);
assert.equal(charged.partial,0);
assert.equal(charged.payments.at(-1).fee,298);
assert.equal(charged.payments.at(-1).total,8798);
const free={code:'NSIA-DEMO-002',start:3,amount:10000,balance:225000,method:'MTN Mobile Money'};
for(const amount of [0,-100,0.5,225001,null,'1000'])await simulate({...free,amount},400);
await simulate({...free,method:'Carte bancaire'},400);
await simulate({...free,total:10000},409);
const deposit=await simulate({...free,fee:0,total:10350});
assert.equal(deposit.payments.at(-1).fee,350);
assert.equal(deposit.payments.at(-1).total,10350);
assert.match(deposit.payments.at(-1).reference,/^SIM-[A-F0-9-]+$/);
assert.equal(deposit.partial,10000);
assert.equal(deposit.paid,3);
assert.equal(deposit.payments.at(-1).count,0);
await simulate(free,409);
assert.deepEqual(await call('payment-profile',{code:free.code}),deposit);
const mixed=await simulate({...free,balance:215000,amount:45000});
assert.equal(mixed.paid,5);
assert.equal(mixed.partial,5000);
const full=await simulate({...free,start:5,balance:170000,amount:170000});
assert.equal(full.paid,12);
assert.equal(full.partial,0);
assert.equal(full.payments.reduce((n,p)=>n+p.amount,0),300000);
await simulate({...free,start:12,balance:0,amount:1},400);
await call('payment-profile',{code:'AUTO-001'},400);
await call('payment-profile',{code:'NSIA-DEMO-999'},400);
await call('payment-profile',{code:prefix.code},401,'');
await call('start',prefix,401,'');
await call('start',prefix,403,'one','https://other.example');
await call('start',{...prefix,contact:'011234567'},400);
await call('start',{...prefix,...email,code:'wrong'},400);
for(const contact of [{},email]){
 for(const purpose of ['recover','login']){
  const details={...prefix,...contact,purpose};
  if(purpose==='recover')delete details.code;
  const {id,example}=await call('start',details);
  assert.match(example,/^[0-9]{6}$/);
  const verify={id,pin:example};
  await call('verify',verify,410,'two');
  await call('verify',{id,pin:'000000'},400);
  const result=await call('verify',verify);
  await call('verify',verify,410);
  const account=(await call('session')).account;
  if(purpose==='recover'){
   assert.equal(result.recovered,'NSIA-DEMO-001');assert.equal(account,null);
  }else{
   assert.equal(account.channel,details.channel);assert.equal(account.code,'NSIA-DEMO-001');
   assert.equal((await call('session',null,200,'two')).account,null);
   await call('logout',{});assert.equal((await call('session')).account,null);
  }
 }
}
const a=await call('start',prefix),b=await call('start',prefix);
await call('verify',{id:a.id,pin:a.example},410);
for(let i=1;i<=5;i++)await call('verify',{id:b.id,pin:'000000'},i===5?410:400);
await call('verify',{id:b.id,pin:b.example},410);
const expired=await call('start',prefix);
env.DB.prepare('UPDATE client_challenges SET expires=1').run();
await call('verify',{id:expired.id,pin:expired.example},410);
const last=await call('start',prefix);
await call('verify',{id:last.id,pin:last.example});
env.DB.prepare('UPDATE client_sessions SET expires=1').run();
assert.equal((await call('session')).account,null);
for(let i=0;i<24;i++)await call('start',prefix,200,'limit');
await call('start',prefix,429,'limit');
for(const channel of ['email','phone']){
 const visitor='new-'+channel;
 const profile=(await call('session',null,200,visitor)).profiles.next;
 const signup={code:profile.code,channel,contact:profile[channel],purpose:'register'};
 await call('start',{...signup,purpose:'login'},403,visitor);
 await call('start',{...signup,code:'NSIA-DEMO-001'},400,visitor);
 const {id,example}=await call('start',signup,200,visitor);
 await call('verify',{id,pin:'000000'},400,visitor);
 assert.equal((await call('session',null,200,visitor)).account,null);
 const result=await call('verify',{id,pin:example},200,visitor);
 assert.equal(result.account.code,profile.code);
 assert.equal((await call('payment-profile',{code:profile.code},200,visitor)).code,profile.code);
 await call('payment-profile',{code:profile.code},400,'stranger');
 await call('logout',{},200,visitor);
 await call('start',signup,409,visitor);
 await call('start',{...signup,purpose:'login'},403,'stranger');
 const alt=channel==='email'?'phone':'email';
 for(const purpose of ['recover','login']){
  const op=await call('start',{purpose,code:profile.code,channel:alt,contact:profile[alt]},200,visitor);
  const done=await call('verify',{id:op.id,pin:op.example},200,visitor);
  assert.equal(done.account?.code||done.recovered,profile.code);
 }
 await call('logout',{},200,visitor);
}
env.NSIA_AUTH_MODE='live';
await call('start',prefix,503);
env.NSIA_IDENTITY_URL='https://example.invalid/nsia';env.NSIA_IDENTITY_TOKEN='unit-test-only';
await call('payment-profile',{code:prefix.code},503);
await call('demo-space',{code:prefix.code},503);
await simulate(instalment,503);
globalThis.fetch=async (url,options)=>{
 const input=JSON.parse(options.body);
 assert.equal(options.headers.Authorization,'Bearer unit-test-only');
 if(url.endsWith('/start'))return Response.json({challengeId:'test-ref',example:'000000'});
 return Response.json({verified:input.pin==='123456',code:'TEST-002'});
};
const live=await call('start',prefix);
assert.equal(live.example,undefined);
await call('verify',{id:live.id,pin:'123455'},400);
assert.equal((await call('verify',{id:live.id,pin:'123456'})).account.code,'TEST-002');
const page=await (await worker.fetch(new Request(host+'/'),env)).text();
assert.match(page,/>Mon assurance<\/li>/);
assert.match(page,/<main class="pay-home"[\s\S]+id="pay-stage"[\s\S]+<\/main>\s*<footer class="site-credit">© <span id="credit-year">\d{4}<\/span> NSIA Assurances Congo<\/footer>\s*<dialog/);
assert.doesNotMatch(page,/pay-top|pay-nav|<header|class="hero"|id="assurances"|id="guide"/);
for(const path of ['/','/app.js','/account.js','/payment.js','/assets/paiement.jpg','/assets/fond-assurances.svg','/assets/icones-assurances.svg','/style.css','/assets/nsia.png','/assets/carrousel/mobile.jpg']){
 const r=await worker.fetch(new Request(host+path),env);
 assert.equal(r.status,200);assert.ok((await r.arrayBuffer()).byteLength>200);
}
console.log('OK: nine insurance profiles, payment history, amount, duplicate, balance, single trip, isolated payments, registration, duplicate, cross-channel login, recovery, phone and email, isolated sessions, rejected contacts, retry, expiry, rate limit, logout, gateway mock, assets');
