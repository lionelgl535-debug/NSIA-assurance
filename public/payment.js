'use strict';
window.paymentPortal=(()=>{
 const stepNames=['Mon assurance','Ma cotisation','Paiement','Fiche'];
 const stage=$('#pay-stage'),steps=$$('.pay-steps li'),accountBar=$('#pay-account');
 const codes=productCodes;
 let timer,client,active,version=0;
 function session(account){
  version++;clearTimeout(timer);
  const previous=client;client=account;
  window.memberSpace.identify(account);
  if((previous&&account?.code!==previous.code)||(active&&account&&active.code!==account.code))entry('',false);
  if($('#pick-test'))$('#pick-test').textContent=exampleCode();
  if(account){
   accountBar.innerHTML='<button class="signed-in" type="button">'+icon('user')+' Mon espace</button>';
   accountBar.firstElementChild.onclick=()=>window.memberSpace.open();
   timer=setTimeout(()=>session(null),Math.max(1000,account.expires-Date.now()+500));
  }else{
   accountBar.innerHTML='<button id="pay-login">Me connecter</button><span></span><button id="pay-register">M’inscrire</button>';
   $('#pay-login').onclick=()=>window.nsiaAccount.open('login');
   $('#pay-register').onclick=()=>window.nsiaAccount.open('register');
  }
 }
 function render(n,title,html,focus=true){
  steps.forEach((el,i)=>{
   if(i===n)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
   el.classList.toggle('passed',i<n);
   const link=el.querySelector('button');
   if(link)el.textContent=stepNames[i];
  });
  stage.innerHTML='<h1 tabindex="-1">'+title+'</h1>'+html;
  if(focus&&!modal.open){
   stage.querySelector('h1').focus({preventScroll:true});
   if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'start'});
  }
 }
 let paymentCode='';
 const exampleCode=()=>/^NSIA-DEMO-\d{3,7}$/.test(client?.code)?client.code:'NSIA-DEMO-001';
 function entry(value='',focus=true){
  active=null;
  render(0,'Payez votre cotisation.',`<form id="find-client">
   <label for="payment-code">Code client</label>
   <input id="payment-code" value="${esc(value)}" placeholder="Saisissez votre code client" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" aria-describedby="pay-tip payment-error" required>
   <div id="pay-tip">Code de test · <button type="button" class="link" id="pick-test">${esc(exampleCode())}</button> · <button type="button" class="link" id="examples">Autres codes</button></div>
   <p class="access-error" id="payment-error" role="alert"></p>
   <button type="button" class="link" id="forgot-payment">Code client oublié ?</button>
   <button type="submit" class="pay-cta" id="client-next">Continuer</button>
  </form>`,focus);
  const field=$('#payment-code'),error=$('#payment-error'),next=$('#client-next'),form=$('#find-client');
  const fill=code=>{if(!form.isConnected)return;field.value=code;error.textContent='';next.focus()};
  $('#examples').onclick=()=>chooseExample(fill);
  $('#pick-test').onclick=()=>fill(exampleCode());
  $('#forgot-payment').onclick=()=>window.nsiaAccount.recover(fill);
  field.oninput=()=>{error.textContent=''};
  form.onsubmit=async e=>{
   e.preventDefault();
   const code=field.value.trim().toUpperCase();
   if(!/^NSIA-DEMO-\d{3,7}$/.test(code)){
    error.textContent='Utilisez le code client de test indiqué ci-dessus.';field.focus();return;
   }
   next.disabled=true;next.textContent='Vérification…';error.textContent='';
   try{
    const result=await window.nsiaAccount.paymentProfile(code);
    if(!form.isConnected||field.value.trim().toUpperCase()!==code||modal.open)return;
    loadPolicy(result);
    dues();
   }catch(ex){error.textContent=ex.message}
   finally{next.disabled=false;next.textContent='Continuer'}
  };
 }
 function chooseExample(fill){
  show('Démonstration','Codes clients de test',`<p>Chaque profil fictif possède sa propre assurance et son historique de versements.</p>
   <div class="sample-policies">${products.map((p,i)=>`<button type="button" data-sample="NSIA-DEMO-00${i+1}"><span>${icon(p.icon)}${p.name}</span><b>NSIA-DEMO-00${i+1}</b></button>`).join('')}</div>`);
  $$('.sample-policies button').forEach(btn=>btn.onclick=()=>{modal.close();fill(btn.dataset.sample)});
 }
 const totalOf=list=>list.reduce((n,item)=>n+item.value,0);
 function policyInfo(data){
  const id=codes.indexOf(data.product),p=products[id];
  if(!p||!data.schedule?.length)throw new Error('Assurance de test indisponible.');
  const date=data.schedule[0].day;
  const r={...data,id,date,end:data.end||date,params:data.params||p.fields.map(f=>f.min??0),cycle:data.cycle||(p.trip?'trip':'month'),
   contract:data.product+'-'+data.code.slice('NSIA-DEMO-'.length),ref:'policy:'+data.code+(data.subscription?':'+data.subscription:''),
   total:totalOf(data.schedule),method:data.payments.at(-1)?.method||methods[0]};
  return r;
 }
 function loadPolicy(data){
  const r=policyInfo(data);
  paymentCode=r.code;active=r;
  return r;
 }
 function back(label){return '<button type="button" class="pay-back" id="pay-back">'+label+'</button>'}
 function holderName(r){
  return r.holder?r.holder.lastName.toLocaleUpperCase('fr-FR')+' '+r.holder.firstName:'';
 }
 function customer(r){
  return r.holder?'<p class="policy-holder">'+icon('user')+esc(holderName(r))+'</p>':'';
 }
 function detail(r){
  const p=products[r.id];
  return `<div class="policy-id">${icon(p.icon)}<div><strong>${pname(p)}</strong><span>${esc(r.code)}</span></div>
   <span class="policy-progress">${p.trip?(r.paid?'Séjour réglé':'Séjour'):r.paid+' / '+r.schedule.length+' tranches réglées'}</span></div>`;
 }
 const countLabel=n=>n+' tranche'+(n>1?'s':'');
 function period(r,start,count){
  const first=dateFmt(r.schedule[start].day);
  return count===1?first:first+' au '+dateFmt(r.schedule[start+count-1].day);
 }
 function outstanding(r){
  return r.schedule.slice(r.paid).map((s,i)=>i?s:{...s,value:s.value-(r.partial||0)});
 }
 function covered(r,tx){
  const settled=tx.count>1?countLabel(tx.count)+' du '+period(r,tx.start,tx.count):tx.count?'Échéance du '+dateFmt(r.schedule[tx.start].day):'';
  if(!tx.partial)return settled;
  return (settled?settled+' + '+money(tx.partial)+' sur la tranche':'Versement partiel sur l’échéance')+' du '+dateFmt(r.schedule[tx.start+tx.count].day);
 }
 function paymentRows(r,limit=Infinity){
  return r.payments.slice(-limit).reverse().map((tx,i)=>`<div class="transaction"><span>${dateFmt(tx.day)}</span><span>${esc(tx.method)}</span><strong>${money(tx.amount)}</strong>${limit===Infinity?`<small>${covered(r,tx)}${tx.fee!=null?`<br>Frais · ${money(tx.fee)} · Total payé · ${money(tx.total)}`:''}</small><button type="button" class="link no-print" data-receipt="${r.payments.length-1-i}">Télécharger le reçu PDF</button>`:''}</div>`).join('')||'<p class="no-payment">Aucun versement pour cette assurance.</p>';
 }
 function ledger(r){
  show('Démonstration · '+esc(r.code),'Mes versements',detail(r)+
   '<div class="pay-summary">'+row('Cotisations hors frais',amountPaid(r))+row('Total des frais',money(r.payments.reduce((n,tx)=>n+(tx.fee||0),0)))+row('Solde à régler',money(totalOf(outstanding(r))))+'</div>'+
   '<h3>Historique des versements</h3>'+paymentRows(r)+
   schedule(r,r.paid)+'<div class="actions">'+action('print','Imprimer','btn outline')+action('close','Fermer')+'</div>');
  $('#body').querySelectorAll('[data-receipt]').forEach(btn=>btn.onclick=()=>downloadReceipt(r,Number(btn.dataset.receipt)));
 }
 function dues(initial,message=''){
  const r=active,remaining=outstanding(r),next=remaining[0],left=remaining.length;
  const balance=totalOf(remaining);
  const inAccount=client?.code===r.code;
  const controls=next?`
   <div class="current-due"><div><strong>${r.partial?'Reste sur l’échéance':'Échéance actuelle'}</strong><span>${dateFmt(next.day)}</span></div><b>${money(next.value)}</b></div>
   ${left>1?`<div class="quantity-row"><div><strong>Tranches à payer</strong><span id="period"></span></div>
    <div class="counter" role="group" aria-label="Tranches à payer">
     <button type="button" id="less" aria-label="Retirer une tranche">−</button><output id="quantity">1</output><button type="button" id="more" aria-label="Ajouter une tranche">+</button>
    </div></div>`:''}
   <div class="amount-row"><label for="pay-amount">Cotisation hors frais</label>
    <div><input id="pay-amount" type="text" inputmode="numeric" autocomplete="off" maxlength="15" aria-describedby="allocation fee-line"><span>FCFA</span></div>
   </div>
   <p id="allocation" aria-live="polite"></p>
   <div class="balance"><span>Solde actuel</span><strong>${money(balance)}</strong></div>
   <div class="balance projected" aria-live="polite"><span>Solde après paiement</span><strong id="after"></strong></div>
   <div class="balance fee-line" id="fee-line"><span>Frais</span><strong id="fee"></strong></div>
   <div class="balance projected total-line"><span>Total à payer</span><strong id="gross"></strong></div>
   <button type="submit" class="pay-cta" id="pay-total" aria-live="polite"></button>`:
   '<div class="settled">'+icon('shield')+'Cotisation soldée · 0 FCFA restant</div><button type="button" class="pay-cta" id="receipt">Voir le dernier reçu</button>';
  render(1,'Ma cotisation',`${customer(r)}<form id="dues-form">
   ${detail(r)}
   ${message?`<p class="billing-error" role="alert">${esc(message)}</p>`:''}
   <div class="recent-title"><strong>Derniers versements</strong><button type="button" class="link" id="ledger">Tout voir</button></div>
   ${paymentRows(r,2)}
   ${controls}${back(inAccount?'Retour à mon espace':'Changer de code client')}
  </form>`);
  $('#ledger').onclick=()=>ledger(r);
  $('#pay-back').onclick=()=>inAccount?window.memberSpace.open(r.product):entry(paymentCode);
  if(!left){$('#receipt').onclick=receipt;return}
  const field=$('#pay-amount'),submit=$('#pay-total'),hint=$('#allocation');
  const levels=[0];
  remaining.forEach(s=>levels.push(levels.at(-1)+s.value));
  let count=0,sum;
  function update(){
   const raw=field.value.replace(/\s/g,'');
   sum=/^\d+$/.test(raw)?Number(raw):0;
   const valid=sum>0&&sum<=balance;
   count=valid?levels.filter(v=>v<=sum).length-1:0;
   const extra=valid?sum-levels[count]:0;
   if(left>1){
    $('#quantity').value=valid?String(count):'–';
    $('#less').disabled=!valid||sum<=levels[1];
    $('#more').disabled=valid&&count===left;
    $('#period').textContent=count<2?countLabel(left)+' restantes':'Du '+period(r,r.paid,count);
   }
   field.setAttribute('aria-invalid',String(!valid));
   hint.textContent=!valid?(sum>balance?'Le montant dépasse le solde de '+money(balance)+'.':'Saisissez un montant entier de 1 FCFA ou plus.'):
    extra?(count?money(extra)+' sur la tranche suivante. ':'Versement partiel. ')+money(remaining[count].value-extra)+' resteront à régler sur cette échéance.':'';
   $('#after').textContent=valid?money(balance-sum):'–';
   const {fee,total}=paymentCost(valid?sum:0);
   $('#fee').textContent=valid?money(fee):'–';
   $('#gross').textContent=valid?money(total):'–';
   submit.disabled=!valid;
   submit.textContent=valid?'Continuer · '+money(total):'Continuer';
  }
  function fill(value){field.value=Number(value).toLocaleString('fr-FR');update()}
  field.oninput=update;
  field.onfocus=()=>{field.value=field.value.replace(/\s/g,'');field.select()};
  field.onblur=()=>{if(!submit.disabled)fill(sum)};
  if(left>1){
   $('#less').onclick=()=>fill(levels[sum===levels[count]?count-1:count]);
   $('#more').onclick=()=>fill(levels[count+1]);
  }
  fill(initial??next.value);
  $('#dues-form').onsubmit=e=>{
   e.preventDefault();update();
   if(!submit.disabled)checkout({count,sum,balance,extra:sum-levels[count]});
  };
 }
 function checkout({count,sum,balance,extra}){
  const r=active,start=r.paid,{fee,total}=paymentCost(sum);
  const coverage=count?countLabel(count)+' · '+period(r,start,count):'Versement partiel du '+dateFmt(r.schedule[start].day);
  render(2,'Mode de paiement',detail(r)+`<form id="checkout">
   <div class="billing-range">${coverage}${count&&extra?' + '+money(extra)+' sur la suivante':''}</div>
   <div class="cost-breakdown">${row('Cotisation',money(sum))}${row('Frais',money(fee))}${row('Total à payer',money(total))}</div>
   <label for="momo">Numéro Mobile Money</label>
   <div class="momo-field"><span>+242</span><input id="momo" aria-required="true" type="tel" inputmode="tel" placeholder="06 000 00 00" autocomplete="off" maxlength="25" aria-describedby="network-tip momo-error"></div>
   <div id="network-tip" aria-live="polite">Utilisez un numéro fictif. L’opérateur sera détecté automatiquement.</div>
   <div class="networks">
    <button type="button" class="network" aria-pressed="false"><span class="mtn-mark" aria-hidden="true"><b>MTN</b></span>MTN MoMo</button>
    <button type="button" class="network" aria-pressed="false"><span class="airtel-mark" aria-hidden="true"></span>Airtel Money</button>
   </div>
   <p class="billing-error" id="momo-error" role="alert"></p>
   <button class="pay-cta" type="submit">Simuler le paiement · ${money(total)}</button>${back('Modifier ma cotisation')}
  </form>`);
  const form=$('#checkout'),submit=form.querySelector('[type=submit]');
  const mobile=$('#momo'),networks=form.querySelectorAll('.network'),tip=$('#network-tip'),error=$('#momo-error');
  const defaultTip=tip.textContent;
  let selected=-1;
  mobile.value=r.mobileDraft||'';
  function detect(){
   const value=mobile.value.replace(/[\s()-]/g,'').replace(/^(?:\+|00)?242/,'');
   selected=/^06/.test(value)?0:/^0[45]/.test(value)?1:-1;
   networks.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)));
   tip.textContent=selected<0?defaultTip:(selected?'Airtel Money':'MTN MoMo')+' sélectionné · Numéro fictif uniquement.';
   error.textContent='';
   mobile.removeAttribute('aria-invalid');
   return value;
  }
  mobile.oninput=()=>{
   mobile.value=mobile.value.replace(/^\s*(?:\+|00)?242[\s-]*/,'');
   detect();
  };
  networks.forEach((el,i)=>el.onclick=()=>{
   const value=detect();
   if(selected!==i&&value.length<=2)mobile.value=i?'05':'06';
   detect();
   mobile.focus();
   if(selected!==i){mobile.select();error.textContent=i?'Saisissez un numéro commençant par 04 ou 05.':'Saisissez un numéro commençant par 06.'}
  });
  detect();
  $('#pay-back').onclick=()=>{r.mobileDraft=mobile.value;dues(sum)};
  form.onsubmit=async e=>{
   e.preventDefault();
   if(submit.disabled||r!==active)return;
   const number=detect();
   if(!/^0[456]\d{7}$/.test(number)){
    error.textContent='Saisissez les 9 chiffres du numéro, en commençant par 04, 05 ou 06.';
    mobile.setAttribute('aria-invalid','true');mobile.focus();return;
   }
   const method=methods[selected];
   const controls=[...form.elements];
   controls.forEach(c=>c.disabled=true);
   form.querySelector('.billing-error').textContent='';
   try{
    const result=await window.nsiaAccount.simulatePayment({code:r.code,subscription:r.subscription,start,amount:sum,total,balance,method});
    if(!form.isConnected||active!==r)return;
    const updated=loadPolicy(result);
    records=[updated,...records.filter(item=>item.ref!==updated.ref)];
    storeRecords();
    receipt();
   }catch(ex){
    if(!form.isConnected||active!==r)return;
    if(ex.key==='refresh'){
     try{
      const fresh=await window.nsiaAccount.paymentProfile(r.code,r.subscription);
      if(form.isConnected&&active===r){loadPolicy(fresh);dues(undefined,ex.message)}
      return;
     }catch{}
    }
    form.querySelector('.billing-error').textContent=ex.message;
   }finally{controls.forEach(c=>c.disabled=false)}
  };
 }
 function receiptDetails(r,index){
  const tx=r.payments[index],end=tx.start+tx.count;
  const partial=tx.partial||0,next=r.schedule[end];
  const date=tx.day.split('-').reverse().join('/')+(tx.time?' '+tx.time:'');
  const coveredDates=tx.count>1?'Du '+period(r,tx.start,tx.count):'Échéance du '+dateFmt(r.schedule[tx.start].day);
  return {
   ref:tx.reference||r.code+'-'+String(index+1).padStart(3,'0'),
   date,holder:holderName(r),code:r.code,product:pname(products[r.id]),
   coveredDates,instalment:money(r.schedule[tx.start].value),
   quantity:tx.count?String(tx.count):'Partielle',
   progress:products[r.id].trip?(end?'Séjour réglé':'Séjour en cours'):end+' / '+r.schedule.length+' tranches réglées',
   method:tx.method==='MTN Mobile Money'?'MTN MoMo':tx.method,
   amount:money(tx.amount),fee:tx.fee==null?null:money(tx.fee),total:money(tx.total??tx.amount),
   balance:money(totalOf(r.schedule.slice(end))-partial),
   allocation:partial?'Versement partiel de '+money(tx.count?partial:tx.amount)+' sur l’échéance du '+dateFmt(next.day):'',
   next:next?(partial?'Reste sur l’échéance':'Prochaine échéance')+' du '+dateFmt(next.day)+' · '+money(next.value-partial):'Cotisation soldée'
  };
 }
 function downloadReceipt(r,index){
  const data=receiptDetails(r,index);
  const link=document.createElement('a');
  link.href=URL.createObjectURL(receiptPDF(data));
  link.download=(language.english?'NSIA-Receipt-':'Recu-NSIA-')+data.ref+'.pdf';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
 }
 function receipt(){
  const r=active,index=r.payments.length-1;
  render(3,`<svg class="paid-check" aria-hidden="true" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill="#e4f7ed"/>
    <circle cx="50" cy="50" r="42" fill="currentColor"/>
    <path d="M30 51l13 13 27-29" fill="none" stroke="white" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
   </svg>Payé`,`<button class="pay-cta" id="download-receipt">Télécharger le reçu</button>`);
  $('#download-receipt').onclick=()=>downloadReceipt(r,index);
  // Keep the return paths in the existing stepper, outside the confirmation.
  [()=>entry(),()=>dues()].forEach((go,i)=>{
   const button=document.createElement('button');
   button.type='button';button.textContent=stepNames[i];
   button.onclick=go;steps[i].replaceChildren(button);
  });
 }
 session(null);
 const rev=version;
 window.nsiaAccount.session().then(data=>{
  if(rev!==version)return;
  session(data.account);
  if(data.account&&location.hash==='#mon-espace')window.memberSpace.open();
 }).catch(()=>{});
 entry('',false);
 return {session,policyInfo,outstanding,ledger,downloadReceipt,
  payPolicy(r){loadPolicy(r);dues();window.scrollTo({top:0,behavior:'instant'})},
  contract(code,subscription){
   if(client?.code===code){window.memberSpace.open(subscription);return}
   entry(code);$('.pay-home').scrollIntoView();$('#client-next').focus({preventScroll:true});
  }
 };
})();
