import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {db} from './db.mjs';
const DB=db(), origin='https://demo.example',code='NSIA-DEMO-001';
let cookie='';
async function call(route,body,status=200,VISITOR_ID='A'){
 const result=await worker.fetch(new Request(origin+'/api/client/'+route,{
  method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify(body)
 }),{DB,VISITOR_ID});
 const data=await result.json();
 assert.equal(result.status,status,route+' '+JSON.stringify(data));
 if(result.headers.has('set-cookie'))cookie=result.headers.get('set-cookie').split(';')[0];
 return data;
}
async function login(){
 const challenge=await call('start',{channel:'email',contact:'client@example.com',code,purpose:'login'});
 await call('verify',{id:challenge.id,pin:challenge.example});
}
const order={code,product:'VIE',params:[1,0],date:'2090-01-31',cycle:'month',total:120000};
await call('portfolio',{code},401);
await call('subscribe',order,401);
await call('demo-space',{code:'NSIA-DEMO-999'},400);
await call('demo-space',{code:'INVALID'},400);
const direct=await call('demo-space',{code:' nsia-demo-001 '});
assert.equal(direct.account.code,code);
assert.equal(direct.account.channel,'demo');
assert.deepEqual(direct.policies[0].holder,{firstName:'Grâce',lastName:'Mabiala'});
assert.equal(direct.policies[0].payments.length,3);
assert.equal(direct.policies[0].paid,3);
await call('portfolio',{code},401,'B');
await call('portfolio',{code:'NSIA-DEMO-002'},401);
const {policies:[auto]}=await call('portfolio',{code});
assert.equal(auto.product,'AUTO');
assert.deepEqual(direct.policies,[auto]);
for(const invalid of [{params:[0,4]},{total:1},{cycle:'trip'},{date:'2090-02-30'}])await call('subscribe',{...order,...invalid},400);
await call('subscribe',{...order,product:'AUTO'},409);
const {policies:[original,life]}=await call('subscribe',order);
await call('subscribe',order,409);
assert.deepEqual(original,auto);
assert.deepEqual(life.holder,auto.holder);
assert.deepEqual(life.schedule[1],{value:10000,day:'2090-02-28'});
assert.equal(life.paid,0);
const data={code,subscription:'VIE',method:'MTN Mobile Money',amount:15000,balance:120000,start:0};
await call('simulate-payment',data,401,'B');
const updated=await call('simulate-payment',data);
assert.equal(updated.partial,5000);
assert.equal(updated.payments[0].total,15525);
await call('simulate-payment',data,409);
await call('subscribe',{code,product:'VOYAGE',params:[0,2],date:'2090-02-01',end:'2090-02-09',cycle:'trip',total:40000});
await call('logout',{});
await call('simulate-payment',data,401);
await call('portfolio',{code},401);
await login();
const {policies}=await call('portfolio',{code});
assert.equal(policies.length,3);
assert.deepEqual(policies[0],auto);
assert.deepEqual(policies[1],updated);
assert.equal(policies[2].schedule.length,1);
assert.equal(policies[2].schedule[0].value,40000);
const second=await call('demo-space',{code:'NSIA-DEMO-002'});
assert.equal(second.policies[0].product,'SANTE');
await call('portfolio',{code},401);
const reopened=await call('demo-space',{code});
assert.deepEqual(reopened.policies,policies);
DB.prepare('UPDATE client_sessions SET expires=1').run();
await call('portfolio',{code},401);
console.log('OK: souscription, contrôles de session, paiements distincts, échéanciers, reconnexion.');
