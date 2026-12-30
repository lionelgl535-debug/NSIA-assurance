'use strict';
window.memberSpace=(()=>{
 const page=$('#member-page'),payment=$('.pay-wrap');
 const homeTitle='NSIA Démo';
 let account,policies=[],selected,revision=0;
 const portal=()=>window.paymentPortal;
 const sum=items=>items.reduce((n,v)=>n+v,0);
 function identify(next){
  if(account&&next?.code!==account.code){
   if(modal.open)modal.close();
   hide();
   policies=[];selected=null;draft=undefined;
  }
  account=next;
 }
 function hide(){
  revision++;
  page.hidden=true;page.replaceChildren();payment.hidden=false;
  document.title=homeTitle;
  $('.pay-home').setAttribute('aria-label','Paiement des cotisations');
  if(location.hash==='#mon-espace')history.replaceState(null,'',location.pathname+location.search);
 }
 function accessError(error){
  if(error.key!=='session')return false;
  portal().session(null);
  $('#payment-code')?.focus();
  return true;
 }
 async function open(product,initial){
  if(!account){portal().session(null);return}
  const request=++revision;
  if(modal.open)modal.close();
  payment.hidden=true;page.hidden=false;
  document.title='Mon espace · NSIA Démo';
  $('.pay-home').setAttribute('aria-label','Espace client');
  history.replaceState(null,'','#mon-espace');
  page.innerHTML='<div class="space-state" role="status">Chargement de votre espace…</div>';
  try{
   const result=initial||await window.nsiaAccount.portfolio(account.code);
   if(request===revision)display(result,product||selected);
  }catch(err){
   if(request!==revision||accessError(err))return;
   page.innerHTML='<div class="space-state"><p role="alert">'+esc(err.message)+'</p><div class="actions"><button id="retry-space" class="btn blue">Réessayer</button><button id="leave-space" class="btn outline">Retour au paiement</button></div></div>';
   $('#retry-space').onclick=()=>open(product);$('#leave-space').onclick=hide;
  }
 }
 const name=r=>pname(products[r.id]);
 function display(result,product,added=false){
  policies=result.policies.map(portal().policyInfo);
  selected=policies.find(r=>r.product===product)?.product||policies[0].product;
  const {firstName,lastName}=policies[0].holder;
  const transactions=policies.flatMap(r=>r.payments.map((tx,index)=>({r,tx,index})))
   .reverse().sort((a,b)=>(b.tx.day+(b.tx.time||'')).localeCompare(a.tx.day+(a.tx.time||'')));
  const contributions=sum(transactions.map(t=>t.tx.amount));
  const fees=sum(transactions.map(t=>t.tx.fee||0));
  page.innerHTML=`
   <div class="space-nav"><img src="assets/nsia.png" alt="NSIA Assurances">
    <div>${language.tools()}
     <button id="leave-account" aria-label="Se déconnecter"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M10 4H4v16h6m5-13 5 5-5 5m5-5H9"/></svg><span>Se déconnecter</span></button>
    </div></div>
   <div class="space-cover"><div>Mon espace</div>
    <h1 tabindex="-1">Bonjour, ${esc(firstName)} ${esc(lastName)}</h1>
    <p>Code client <strong>${esc(account.code)}</strong></p>
   </div>
   <div class="space-content">
    <p id="space-error" role="alert" class="access-error"></p>
    ${added?'<p class="space-success" role="status">'+icon('shield')+'Souscription simulée enregistrée. Votre assurance a été ajoutée.</p>':''}
    <div class="space-columns">
     <section class="space-contracts">
      <h2>Mes assurances</h2>
      ${policies.length>1?`<label for="policy-choice" class="space-label">Choisir une assurance</label><select id="policy-choice">${policies.map(r=>`<option value="${r.product}" ${selected===r.product?'selected':''}>${name(r)}</option>`).join('')}</select>`:''}
      <div id="selected-policy"></div>
      ${policies.length<products.length?'<button class="btn outline" id="subscribe-other"><span aria-hidden="true">+</span> Souscrire une autre assurance</button>':''}
     </section>
     <section class="space-tx">
      <h2>Mes transactions</h2>
      <p class="space-label">Toutes assurances confondues</p>
      <div class="totals">
       <div>Montant total payé<strong>${money(contributions+fees)}</strong></div>
       <div>Dont frais<strong>${money(fees)}</strong></div>
      </div>
      <h3>Derniers versements</h3><div id="space-history"></div>
      ${transactions.length>3?'<button class="link" id="show-all"></button>':''}
     </section>
    </div>
    <div class="space-bottom">
     <span>${icon('info')}Simulation uniquement. Aucun contrat ni débit réel.</span>
     ${action('historyView','Mes simulations','link')}
    </div>
   </div>`;
  function recent(all=false){
   const rows=all?transactions:transactions.slice(0,3);
   $('#space-history').innerHTML=rows.map(({r,tx,index},i)=>`
    <div class="space-transfer">
     <div><strong>${name(r)}</strong><small>${dateFmt(tx.day)} · ${tx.method==='MTN Mobile Money'?'MTN MoMo':'Airtel Money'}</small></div>
     <div><strong>${money(tx.total??tx.amount)}</strong>
      <button class="link" data-pdf="${i}" aria-label="Télécharger le reçu · ${name(r)} du ${dateFmt(tx.day)}">${icon('doc')}Reçu PDF</button></div>
    </div>`).join('')||'<p class="no-payment">Aucun versement pour le moment.</p>';
   $$('[data-pdf]').forEach(btn=>btn.onclick=()=>{
    const {r,index}=rows[Number(btn.dataset.pdf)];portal().downloadReceipt(r,index);
   });
   const more=$('#show-all');
   if(more){
    more.textContent=all?'Réduire l’historique':'Voir toutes les transactions ('+transactions.length+')';
    more.onclick=()=>recent(!all);
   }
  }
  recent();showPolicy();
  if($('#policy-choice'))$('#policy-choice').onchange=e=>{selected=e.target.value;showPolicy()};
  if($('#subscribe-other'))$('#subscribe-other').onclick=catalog;
  $('#leave-account').onclick=async e=>{
   const button=e.currentTarget;button.disabled=true;
   try{await window.nsiaAccount.logout();portal().session(null);$('#payment-code')?.focus()}
   catch(err){if(button.isConnected){$('#space-error').textContent=err.message;button.disabled=false}}
  };
  page.querySelector('h1').focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
 }
 function showPolicy(){
  const r=policies.find(item=>item.product===selected),p=products[r.id];
  const pending=portal().outstanding(r),next=pending[0],balance=sum(pending.map(s=>s.value));
  const progress=balance?Math.min(99,Math.round(100*(r.total-balance)/r.total)):100;
  $('#selected-policy').innerHTML=`
   <div class="space-policy">
    <div class="space-identity">${icon(p.icon)}<div><strong>${name(r)}</strong><small>${esc(r.contract)} · ${{month:'Mensuel',year:'Annuel',trip:'Par séjour'}[r.cycle]}</small></div></div>
    <div class="space-progress"><span>${r.paid} / ${r.schedule.length} échéance${r.schedule.length===1?'':'s'} réglée${r.schedule.length===1?'':'s'}</span><b>${progress} %</b></div>
    <progress value="${r.total-balance}" max="${r.total}" aria-label="Cotisations réglées"></progress>
    ${row('Cotisations versées',amountPaid(r))}${row('Solde à régler',money(balance))}
    ${next?`<div class="space-due"><div>${r.partial?'Reste sur l’échéance':'Prochaine échéance'}<small>${dateFmt(next.day)}</small></div><strong>${money(next.value)}</strong></div>`:'<p class="space-success">Cotisation soldée</p>'}
   </div>
   <button class="link" id="space-details">Échéancier et versements</button>
   ${next?'<button class="pay-cta" id="space-pay">Payer ma cotisation</button>':''}`;
  $('#space-details').onclick=()=>portal().ledger(r);
  if(next)$('#space-pay').onclick=()=>{hide();portal().payPolicy(r)};
 }
 function catalog(){
  if(!account||page.hidden)return;
  const offers=products.map((p,id)=>policies.some(r=>r.id===id)?'':`<button data-offer="${id}" class="choice">${icon(p.icon)}${p.name}</button>`).join('');
  show('Mon espace','Souscrire une autre assurance',`<p>Choisissez une protection pour personnaliser votre cotisation.</p><div class="choice-grid">${offers}</div><p class="notice">Simulation uniquement. Aucun contrat réel ne sera créé.</p>`);
  $$('[data-offer]').forEach(b=>b.onclick=()=>start(Number(b.dataset.offer),true));
 }
 function review(offer){
  if(!account||page.hidden)return;
  const product=productCodes[offer.id];
  show('Souscription simulée · 2 sur 2',name(offer),summary(offer)+schedule(offer)+
   '<p class="notice">Cette assurance sera ajoutée à votre espace de démonstration. Vous pourrez ensuite simuler le paiement de votre cotisation.</p><p class="access-error" id="order-error" role="alert"></p><div class="actions">'+action('customize','Modifier','btn outline')+'<button class="btn blue" id="confirm-order">Confirmer la souscription</button></div>');
  const confirm=$('#confirm-order');
  confirm.onclick=async()=>{
   if(confirm.disabled)return;
   const {params,date,end,cycle,total}=offer;
   const request=revision;
   confirm.disabled=true;
   const edit=$('#body [data-action="customize"]');edit.disabled=true;
   try{
    const result=await window.nsiaAccount.subscribe({code:account.code,product,params,date,end,cycle,total});
    if(request!==revision||page.hidden)return;
    if(confirm.isConnected)modal.close();
    display(result,product,true);
   }catch(err){
    if(request!==revision||accessError(err))return;
    if(err.key==='subscribed'){open(product);return}
    if(confirm.isConnected){$('#order-error').textContent=err.message;confirm.disabled=edit.disabled=false}
   }
  };
 }
 return {identify,open,catalog,review};
})();
