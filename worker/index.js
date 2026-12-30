const assets=/*PUBLIC_FILES*/{};
const demo={code:'NSIA-DEMO-001',phone:'+242000000001',email:'client@example.com'};
function demoProfile(n){
 if(n===1)return demo;
 const suffix=String(n).padStart(3,'0');
 return {code:'NSIA-DEMO-'+suffix,phone:'+24200'+String(n).padStart(7,'0'),email:'client'+suffix+'@example.com'};
}
// Fictional policies. Allocate each payment to the earliest outstanding instalment first.
const demoOffers=[
 ['AUTO',8500],['SANTE',25000],['VIE',5000],['VOYAGE',10000],['MRH',4000],
 ['ACCIDENTS',3000],['RETRAITE',15000],['ETUDES',10000],['PRO',18000]
];
const paymentMethods=['MTN Mobile Money','Airtel Money'];
const sampleClients=demoOffers.map((_,i)=>demoProfile(i+1));
const sampleCodes=new Set(sampleClients.map(p=>p.code));
function monthFrom(anchor,offset){
 const [year,month,day]=anchor.split('-').map(Number);
 const limit=new Date(Date.UTC(year,month+offset,0)).getUTCDate();
 return new Date(Date.UTC(year,month-1+offset,Math.min(day,limit))).toISOString().slice(0,10);
}
function seedPolicy(code,day){
 const number=Number(code.slice('NSIA-DEMO-'.length));
 const [product,value]=demoOffers[(number-1)%demoOffers.length];
 const trip=product==='VOYAGE',paid=trip?0:3;
 const schedule=Array.from({length:trip?1:12},(_,i)=>({day:monthFrom(day,i-paid),value}));
 const payments=schedule.slice(0,paid).map((s,i)=>({day:s.day,method:paymentMethods[i%2],start:i,count:1,amount:value}));
 return {product,schedule,payments,paid};
}
// Stable fictitious names for the sample policies and newly activated demo codes.
const demoNames=[
 ['Mabiala','Grâce'],['Ngoma','Cédric'],['Mouanda','Sarah'],
 ['Kimbembe','Paul'],['Bikouta','Élodie'],['Moukala','Fabrice'],
 ['Nsimba','Chantal'],['Bakala','Yann'],['Mavoungou','Nadia']
];
function demoHolder(code){
 const index=Number(code.slice('NSIA-DEMO-'.length))-1;
 const lastName=demoNames[index%demoNames.length][0];
 const firstName=demoNames[(index+Math.floor(index/demoNames.length))%demoNames.length][1];
 return {firstName,lastName};
}
function statement(policy){
 const {product,paid,code}=policy;
 const payments=JSON.parse(policy.payments);
 const extra=policy.options?{subscription:product,...JSON.parse(policy.options)}:{};
 return {code,product,holder:demoHolder(code),paid,schedule:JSON.parse(policy.schedule),payments,partial:payments.at(-1)?.partial??0,...extra};
}
function validDay(day,min,max){
 return typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&day>=min&&day<=max&&
  Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day;
}
async function portfolio(sql,owner,code,now,order){
 const result=await billing(sql,owner,{code},'payment-profile',now);
 if(!result.ok)return result;
 const primary=await result.json();
 if(order){
  const {product,params,date,end,cycle}=order;
  const id=productCodes.indexOf(product),p=products[id];
  const today=new Date(now+3600000).toISOString().slice(0,10);
  if(!p||!Array.isArray(params)||params.length!==p.fields.length||
     !p.fields.every((f,i)=>Number.isInteger(params[i])&&params[i]>=(f.min??0)&&params[i]<=(f.max??f.options.length-1))||
     !validDay(date,today,'2100-12-31')||
     (p.trip?cycle!=='trip'||!validDay(end,date,'2101-12-31'):!['month','year'].includes(cycle)))return fail('invalid');
  if(primary.product===product)return fail('subscribed',409);
  const {schedule,total}=quotePolicy(id,params,date,end,cycle);
  if(total!==order.total)return fail('invalid');
  const options=JSON.stringify({params,cycle,end:p.trip?end:null});
  const added=await sql('INSERT OR IGNORE INTO demo_subscriptions(owner,code,product,options,schedule) VALUES(?,?,?,?,?) RETURNING product',
   owner,code,product,options,JSON.stringify(schedule)).first();
  if(!added)return fail('subscribed',409);
 }
 const {results}=await sql('SELECT code,product,options,schedule,payments,paid FROM demo_subscriptions WHERE owner=? AND code=? ORDER BY rowid',owner,code).all();
 return json({policies:[primary,...results.map(statement)]});
}
async function billing(sql,owner,body,route,now){
 const code=typeof body.code==='string'?body.code.trim().toUpperCase():'';
 if(!/^NSIA-DEMO-\d{3,7}$/.test(code))return fail('paymentProfile');
 if(!sampleCodes.has(code)&&!await sql('SELECT 1 FROM demo_access WHERE owner=? AND code=?',owner,code).first())return fail('paymentProfile');
 const local=new Date(now+3600000).toISOString(); // Congo, UTC+1
 const day=local.slice(0,10),time=local.slice(11,19);
 const extra=body.subscription!==undefined;
 const find=()=>extra?
  sql('SELECT code,product,options,schedule,payments,paid FROM demo_subscriptions WHERE owner=? AND code=? AND product=?',owner,code,body.subscription).first():
  sql('SELECT code,product,schedule,payments,paid FROM demo_policies WHERE owner=? AND code=?',owner,code).first();
 let policy=await find();
 if(!policy&&!extra&&route==='payment-profile'){
  const seed=seedPolicy(code,day);
  await sql('INSERT OR IGNORE INTO demo_policies(owner,code,product,schedule,payments,paid) VALUES(?,?,?,?,?,?)',
   owner,code,seed.product,JSON.stringify(seed.schedule),JSON.stringify(seed.payments),seed.paid).run();
  policy=await find();
 }
 if(!policy)return fail('refresh',409);
 const current=statement(policy);
 if(route==='payment-profile')return json(current);
 const {start,method}=body;
 if(!Number.isInteger(start)||!paymentMethods.includes(method))return fail('invalid');
 if(start!==current.paid)return fail('refresh',409);
 const pending=current.schedule.slice(start);
 const balance=pending.reduce((n,s)=>n+s.value,0)-current.partial;
 let amount=body.amount;
 if(body.count!==undefined){
  // Older forms submit a count only and cannot account for a partial payment.
  if(current.partial)return fail('refresh',409);
  if(amount!==undefined||!Number.isInteger(body.count)||body.count<1||body.count>pending.length)return fail('invalid');
  amount=pending.slice(0,body.count).reduce((n,s)=>n+s.value,0);
 }else if(body.balance!==balance)return fail('refresh',409);
 if(!Number.isSafeInteger(amount)||amount<1||amount>balance)return fail('invalid');
 const {fee,total}=paymentCost(amount);
 if(body.total!==undefined&&body.total!==total)return fail('refresh',409);
 let partial=current.partial+amount,count=0;
 while(count<pending.length&&partial>=pending[count].value){
  partial-=pending[count++].value;
 }
 const payments=[...current.payments,{day,time,method,start,count,amount,fee,total,partial,reference:'SIM-'+crypto.randomUUID().slice(0,13).toUpperCase()}];
 // Partial transfers can leave the number of settled instalments unchanged.
 const table=extra?'demo_subscriptions':'demo_policies';
 const updated=await sql(`UPDATE ${table} SET paid=?,payments=? WHERE owner=? AND code=? AND product=? AND paid=? AND payments=? RETURNING *`,
  start+count,JSON.stringify(payments),owner,code,policy.product,start,policy.payments).first();
 return updated?json(statement(updated)):fail('refresh',409);
}
const cookieName='__Host-nsia-client';
const minutes=n=>n*60000;
const token=()=>crypto.randomUUID();
async function hash(value){
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
function json(data,status=200,headers={}){
 return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
}
function fail(error,status=400){return json({error},status)}
function cleanContact(v,channel){
 if(typeof v!=='string'||v.length>200)return '';
 if(channel==='email'){
  const address=v.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)?address:'';
 }
 const digits=v.replace(/[\s.()-]/g,'').replace(/^(?:\+242|00242|242)/,'');
 return /^\d{9}$/.test(digits)?'+242'+digits:'';
}
const validCode=value=>typeof value==='string'&&/^[A-Z0-9][A-Z0-9._/-]{2,39}$/.test(value);
const cookie=(value,seconds)=>({'Set-Cookie':cookieName+'='+value+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age='+seconds});

// The insurer's gateway owns the client directory, the registered destination
// and all real OTP generation, delivery, attempt limits and verification.
async function gateway(env,route,payload){
 const base=new URL(env.NSIA_IDENTITY_URL);
 if(base.protocol!=='https:'||base.username||base.password||base.search||base.hash)throw Error('configuration');
 const response=await fetch(base.href.replace(/\/$/,'')+'/'+route,{
  method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
  headers:{'Content-Type':'application/json','Authorization':'Bearer '+env.NSIA_IDENTITY_TOKEN},
  body:JSON.stringify(payload)
 });
 if(!response.ok)throw Error('indisponible');
 return response.json();
}
async function access(request,env,route){
 const user=env.VISITOR_ID;
 if(!user)return fail('private',401);
 const live=env.NSIA_AUTH_MODE==='live';
 if((live&&(!env.NSIA_IDENTITY_URL||!env.NSIA_IDENTITY_TOKEN))||
    (!live&&(env.NSIA_IDENTITY_URL||env.NSIA_IDENTITY_TOKEN||!['demo',undefined].includes(env.NSIA_AUTH_MODE))))return fail('unavailable',503);
 const owner=await hash((live?'nsia:':'demo:')+user);
 const db=env.DB,now=Date.now();
 const sql=(text,...args)=>args.length?db.prepare(text).bind(...args):db.prepare(text);
 async function startSession(code,channel,data={}){
  const sessionId=token(),expires=now+minutes(20);
  await db.batch([sql('DELETE FROM client_sessions WHERE owner=?',owner),
   sql('INSERT INTO client_sessions(id,owner,code,channel,expires) VALUES(?,?,?,?,?)',await hash(sessionId),owner,code,channel,expires)]);
  return json({...data,account:{code,channel,expires}},200,cookie(sessionId,1200));
 }
 async function profiles(){
  const last=await sql('SELECT code FROM demo_access WHERE owner=? ORDER BY activated DESC LIMIT 1',owner).first();
  const n=last?Number(last.code.slice('NSIA-DEMO-'.length)):1;
  return {existing:demoProfile(n),next:demoProfile(Math.max(n,sampleClients.length)+1)};
 }
 const session=request.headers.get('cookie')?.split(/;\s*/).find(item=>item.startsWith(cookieName+'='))?.slice(cookieName.length+1);
 const sid=session?await hash(session):'';
 if(request.method==='GET'&&route==='session'){
  const account=sid?await sql('SELECT code,channel,expires FROM client_sessions WHERE id=? AND owner=? AND expires>?',sid,owner,now).first():null;
  return json({account,demo:!live,...(!live?{profiles:await profiles()}:{})});
 }
 if(request.method!=='POST')return fail('method',405);
 if(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('content-type')?.split(';')[0]!=='application/json')return fail('origin',403);
 if(route==='logout'){
  await db.batch([sql('DELETE FROM client_sessions WHERE id=? AND owner=?',sid,owner),sql('DELETE FROM client_challenges WHERE owner=?',owner)]);
  return json({ok:true},200,cookie('',0));
 }
 if(Number(request.headers.get('content-length'))>2048)return fail('invalid');
 const body=await request.json().catch(()=>null);
 if(!body||typeof body!=='object')return fail('invalid');
 // Direct entry is exclusive to fictional, browser-scoped demo portfolios.
 if(route==='demo-space'){
  if(live)return fail('unavailable',503);
  const code=typeof body.code==='string'?body.code.trim().toUpperCase():'';
  const result=await portfolio(sql,owner,code,now);
  if(!result.ok)return result;
  return startSession(code,'demo',await result.json());
 }
 const memberRoute=route==='portfolio'||route==='subscribe';
 if(memberRoute||((route==='payment-profile'||route==='simulate-payment')&&body.subscription!==undefined)){
  if(live)return fail('unavailable',503);
  const account=sid&&await sql('SELECT code FROM client_sessions WHERE id=? AND owner=? AND expires>?',sid,owner,now).first();
  if(!account||account.code!==body.code)return fail('session',401);
  if(memberRoute)return portfolio(sql,owner,account.code,now,route==='subscribe'?body:null);
  if(!productCodes.includes(body.subscription))return fail('invalid');
 }
 if(route==='payment-profile'||route==='simulate-payment'){
  if(live)return fail('unavailable',503);
  return billing(sql,owner,body,route,now);
 }
 if(route==='start'){
  const {purpose,channel}=body;
  if(!['login','recover','register'].includes(purpose)||!['phone','email'].includes(channel))return fail('invalid');
  const contact=cleanContact(body.contact,channel);
  const code=typeof body.code==='string'?body.code.trim().toUpperCase():'';
  if(!contact||(purpose!=='recover'&&!validCode(code)))return fail('invalid');
  const limit=await sql(`INSERT INTO client_limits(owner,count,expires) VALUES (?,1,?)
   ON CONFLICT(owner) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END,
   expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING count`,owner,now+minutes(10),now,now).first();
  if(limit.count>(live?6:24))return fail('limit',429);
  await db.batch(['client_challenges','client_sessions','client_limits'].map(table=>sql('DELETE FROM '+table+' WHERE expires<=?',now)));
  const id=token();
  let handle,example;
  if(live){
   const result=await gateway(env,'start',{purpose,channel,contact,...(purpose!=='recover'?{code}:{})});
   if(typeof result.challengeId!=='string'||!result.challengeId||result.challengeId.length>256)throw Error('gateway');
   handle=result.challengeId;
  }else{
   const {next}=await profiles();
   await db.batch([...sampleClients,next].map(p=>sql('INSERT OR IGNORE INTO demo_clients(code,phone,email) VALUES(?,?,?)',p.code,p.phone,p.email)));
   const match=await sql('SELECT code FROM demo_clients WHERE '+(channel==='phone'?'phone':'email')+'=? AND (?=1 OR code=?)',contact,purpose==='recover'?1:0,code).first();
   if(!match)return fail('example');
   const active=sampleCodes.has(match.code)||await sql('SELECT 1 FROM demo_access WHERE owner=? AND code=?',owner,match.code).first();
   if(!active&&match.code!==next.code)return fail('example');
   if(purpose==='register'&&active)return fail('registered',409);
   if(purpose==='login'&&!active)return fail('inactive',403);
   example=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
   handle=match.code+':'+await hash(id+':'+example);
  }
  await sql('INSERT OR REPLACE INTO client_challenges(owner,id,purpose,channel,handle,remaining,expires) VALUES(?,?,?,?,?,5,?)',owner,id,purpose,channel,handle,now+minutes(5)).run();
  return json({id,expires:now+minutes(5),...(!live?{example}:{})});
 }
 if(route==='verify'){
  if(typeof body.id!=='string'||body.id.length!==36||typeof body.pin!=='string'||!/^\d{6}$/.test(body.pin))return fail('invalid');
  const challenge=await sql('UPDATE client_challenges SET remaining=remaining-1 WHERE owner=? AND id=? AND remaining>0 AND expires>? RETURNING *',owner,body.id,now).first();
  if(!challenge)return fail('expired',410);
  let code;
  if(live){
   const reply=await gateway(env,'verify',{challengeId:challenge.handle,purpose:challenge.purpose,pin:body.pin});
   if(reply.verified===true&&validCode(reply.code))code=reply.code;
  }else{
   const [client,digest]=challenge.handle.split(':');
   if(digest===await hash(body.id+':'+body.pin))code=client;
  }
  if(!code)return challenge.remaining?fail('wrong',400):fail('expired',410);
  const used=await sql('DELETE FROM client_challenges WHERE id=? AND owner=? AND expires>? RETURNING id',body.id,owner,Date.now()).first();
  if(!used)return fail('expired',410);
  if(challenge.purpose==='recover')return json({recovered:code});
  if(!live&&challenge.purpose==='register'){
   const created=await sql('INSERT OR IGNORE INTO demo_access(owner,code,activated) VALUES(?,?,?) RETURNING code',owner,code,Date.now()).first();
   if(!created)return fail('registered',409);
  }
  return startSession(code,challenge.channel);
 }
 return fail('missing',404);
}
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(path.startsWith('/api/client/')){
   try{return await access(request,env,path.slice('/api/client/'.length))}
   catch{return fail('unavailable',503)}
  }
  if(env.ASSETS)return env.ASSETS.fetch(request);
  const file=assets[path==='/'?'/index.html':path];
  if(!file)return new Response('Page introuvable',{status:404});
  const [type,data]=file;
  return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{headers:{
   'Content-Type':type,'Cache-Control':path.startsWith('/assets/')?'public, max-age=86400':'no-cache',
   'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'
  }});
 }
};
