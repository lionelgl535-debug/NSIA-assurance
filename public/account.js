'use strict';
window.nsiaAccount=(()=>{

 const feedback={
  session:'Votre session a expiré. Reconnectez-vous pour continuer.',
  subscribed:'Cette assurance figure déjà dans votre espace.',
  refresh:'Un autre versement a modifié votre solde. Vérifiez les échéances actualisées.',
  paymentProfile:'Code client de test inconnu. Vérifiez votre code ou utilisez celui proposé.',
  invalid:'Vérifiez le format des informations saisies.',
  wrong:'Code de vérification incorrect. Vérifiez les six chiffres et réessayez.',
  expired:'Ce code a expiré ou a déjà été utilisé. Demandez un nouveau code.',
  limit:'Trop de demandes de vérification. Réessayez dans dix minutes.',
  private:'Rechargez la page pour relancer la démonstration.',
  origin:'Rechargez la page pour rétablir la connexion.',
  unavailable:'Le service client est momentanément indisponible. Veuillez réessayer.'
 };
 const nav=()=>'<div class="access-history">'+action('account','Mon espace','link')+'</div>';
 const errBox='<div role="alert" class="access-error"></div>';
 const localError=key=>Object.assign(new Error(feedback[key]||feedback.unavailable),{key});
 let ticker;
 function stop(){clearInterval(ticker)}
 modal.addEventListener('close',stop);
 async function api(route,data){
  const options={method:data?'POST':'GET',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(14000)};
  if(data){options.headers={'Content-Type':'application/json'};options.body=JSON.stringify(data)}
  let res,value;
  try{res=await fetch('/api/client/'+route,options);value=await res.json()}catch{throw localError('unavailable')}
  if(!res.ok)throw localError(value.error);
  return value;
 }
 function view(title,html,kind=''){
  stop();show('Mon espace',title,`<div class="member ${kind}">${html}</div>`);
  return $('#title');
 }
 const alive=title=>modal.open&&title.isConnected;
 async function recover(onRecovered){
  const title=view('Code client oublié ?','<p role="status">Ouverture…</p>','recovery');
  try{
   const info=await api('session');
   if(alive(title))form({...info,contact:'',channel:'phone',onRecovered});
  }catch(error){
   if(!alive(title))return;
   view('Code client oublié ?',`<p role="alert">${esc(error.message)}</p><button class="btn blue" id="retry-recovery">Réessayer</button>`,'recovery');
   $('#retry-recovery').onclick=()=>recover(onRecovered);
  }
 }
 function contactField(state){
  const sms=state.channel==='phone';
  const label=sms?'Votre numéro de téléphone':'Votre adresse e-mail';
  const sample=state.demo?'<button type="button" class="link" id="example">Profil de test</button>':'';
  return `<div class="label-row"><label for="contact">${label}</label>${sample}</div>
    ${sms?`<div class="tel-wrap"><b>+242</b><input type="tel" id="contact" placeholder="06 123 45 67" required maxlength="24" inputmode="tel" value="${esc(state.contact)}"></div>`:
      `<input type="email" id="contact" placeholder="nom@exemple.com" required maxlength="200" value="${esc(state.contact)}">`}`;
 }
 function recoveryForm(state){
  const sms=state.channel==='phone';
  return view('Code client oublié ?',`
   <p class="access-note">Renseignez ${sms?'le numéro de téléphone associé':'l’adresse e-mail associée'} au profil de test. Utilisez uniquement les coordonnées fictives proposées.</p>
   <form class="access-form" id="client-form" autocomplete="off">
    <div>${contactField(state)}</div>
    ${errBox}
    <button type="submit" class="btn gold">Retrouver mon code client</button>
   </form>
   <div class="recovery-links">
    <button type="button" class="link" id="other-channel">${sms?'Utiliser mon e-mail':'Utiliser mon téléphone'}</button>
   </div>
   <p class="recovery-help">Si vous n’avez plus accès à ${sms?'ce numéro':'cette adresse'}, contactez NSIA Congo au <a href="tel:+242066336421">+242 06 633 64 21</a>.</p>`,'recovery');
 }
 function form(state){
  const sms=state.channel==='phone';
  const title=recoveryForm(state);
  const contact=$('#contact'),entry=$('#client-form');
  if(state.demo)$('#example').onclick=()=>{
   const sample=state.profiles.existing;
   contact.value=sms?sample.phone.slice(4).replace(/(\d{2})(\d{3})(\d{2})(\d{2})/,'$1 $2 $3 $4'):sample.email;
   entry.querySelector('.access-error').textContent='';entry.querySelector('[type=submit]').focus();
  };
  $('#other-channel').onclick=()=>{
   form({...state,channel:sms?'email':'phone',contact:''});$('#contact').focus();
  };
  entry.onsubmit=async e=>{
   e.preventDefault();state.contact=contact.value.trim();
   const error=entry.querySelector('.access-error');
   const normalized=sms?state.contact.replace(/[\s.()-]/g,'').replace(/^(?:\+242|00242|242)/,''):state.contact.toLowerCase();
   if(sms&&!/^\d{9}$/.test(normalized)){error.textContent='Indiquez les neuf chiffres du numéro congolais.';return}
   const example=sms?/^00\d{7}$/:/^client\d{0,7}@example\.com$/;
   if(state.demo&&!example.test(normalized)){
    error.textContent='Démonstration uniquement. Utilisez le profil de test.';return;
   }
   const submit=entry.querySelector('[type=submit]');submit.disabled=true;error.textContent='';
   try{
    const result=await requestPin(state);
    if(alive(title))verify(state,result);
   }catch(ex){error.textContent=ex.message}
   finally{submit.disabled=false}
  };
 }
 const requestPin=state=>api('start',{purpose:'recover',channel:state.channel,contact:state.contact});
 function verify(state,challenge){
  const sms=state.channel==='phone';
  const hint=sms?'au numéro se terminant par '+state.contact.replace(/\D/g,'').slice(-2):'à l’adresse '+state.contact.slice(0,1)+'•••@'+state.contact.split('@')[1];
  const title=view('Vérifier mon identité',`
   <p class="access-note">${state.demo?'Code de démonstration. Aucun envoi par '+(sms?'SMS':'e-mail')+'.':'Si ces informations correspondent à un compte, un code a été envoyé '+esc(hint)+'.'}</p>
   <form class="access-form" id="verify-form">
    ${state.demo&&challenge.example?`<div class="test-box"><strong class="test-pin">${esc(challenge.example)}</strong><button type="button" id="use-pin">Utiliser ce code</button></div>`:''}
    <label class="pin-field">Code de vérification<input id="pin" inputmode="numeric" type="text" maxlength="6" pattern="[0-9]{6}" required autocomplete="one-time-code" placeholder="000000"></label>
    <span class="small" id="countdown"></span>${errBox}
    <button type="submit" class="btn blue">Retrouver mon code client</button>
   </form>
   <div class="access-foot"><button class="link" id="edit-access">Modifier mes informations</button><button class="link" id="resend">Nouveau code</button></div>`);
  const entry=$('#verify-form'),pin=$('#pin'),resend=$('#resend'),remaining=$('#countdown'),submit=entry.querySelector('[type=submit]'),error=entry.querySelector('.access-error');
  const until=Date.now()+300000,unlock=Date.now()+(state.demo?0:30000);
  let busy=false;
  function update(){
   const seconds=Math.max(0,Math.ceil((until-Date.now())/1000));
   const delay=Math.max(0,Math.ceil((unlock-Date.now())/1000));
   remaining.textContent=seconds?'Validité restante · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Code expiré. Demandez un nouveau code.';
   resend.textContent=delay?'Renvoyer dans '+delay+' s':'Nouveau code';
   resend.disabled=busy||delay>0;submit.disabled=busy||seconds===0;
  }
  update();ticker=setInterval(()=>{if(!alive(title))stop();else update()},1000);
  $('#edit-access').onclick=()=>form(state);
  if($('#use-pin'))$('#use-pin').onclick=()=>{pin.value=challenge.example;submit.focus()};
  async function run(check){
   if(busy)return;
   busy=true;update();error.textContent='';
   try{
    const data=check?await api('verify',{id:challenge.id,pin:pin.value}):await requestPin(state);
    if(!alive(title))return;
    if(!check){verify(state,data);return}
    view('Votre code client',`<div class="result-code">${icon('shield')}<div>${state.demo?'Compte de démonstration':'Code client NSIA'}<strong>${esc(data.recovered)}</strong></div></div>
      <button type="button" id="use-client" class="pay-cta">Utiliser ce code client</button>`);
    $('#use-client').onclick=()=>{modal.close();state.onRecovered(data.recovered)};
   }catch(ex){error.textContent=ex.message;pin.value='';pin.focus()}
   finally{busy=false;if(alive(title))update()}
  }
  entry.onsubmit=e=>{e.preventDefault();run(true)};resend.onclick=()=>run(false);
  pin.focus({preventScroll:true});
 }
 return {nav,recover,demoSpace:code=>api('demo-space',{code}),session:()=>api('session'),logout:()=>api('logout',{}),portfolio:code=>api('portfolio',{code}),subscribe:data=>api('subscribe',data),paymentProfile:(code,subscription)=>api('payment-profile',{code,subscription}),simulatePayment:data=>api('simulate-payment',data)};
})();
