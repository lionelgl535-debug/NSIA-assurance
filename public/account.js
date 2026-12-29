'use strict';
window.nsiaAccount=(()=>{

 const feedback={
  session:'Votre session a expiré. Reconnectez-vous pour continuer.',
  subscribed:'Cette assurance figure déjà dans votre espace.',
  refresh:'Un autre versement a modifié votre solde. Vérifiez les échéances actualisées.',
  paymentProfile:'Code client de test inconnu. Vérifiez votre code ou utilisez celui proposé.',
  registered:'Cet espace est déjà activé. Choisissez « Me connecter ».',
  inactive:'Ce profil de test n’est pas encore activé. Choisissez « M’inscrire ».',
  example:'Ce code client ou cette coordonnée ne correspond pas au compte fictif. Utilisez les données de test.',
  invalid:'Vérifiez le format des informations saisies.',
  wrong:'Code de vérification incorrect. Vérifiez les six chiffres et réessayez.',
  expired:'Ce code a expiré ou a déjà été utilisé. Demandez un nouveau code.',
  limit:'Trop de demandes de vérification. Réessayez dans dix minutes.',
  private:'Rechargez la page pour relancer la démonstration.',
  origin:'Rechargez la page pour rétablir la connexion.',
  unavailable:'Le service client est momentanément indisponible. Veuillez réessayer.'
 };
 const nav=()=>'<div class="access-history">'+action('account','Mon espace','link')+'</div>';
 const portal=()=>`<div class="access-foot">${external('https://nsiadirect.cg/','NSIA Direct')}${external('https://nsiachapchap.cg/','NSIA Chap Chap · Vie')}</div>`;
 const errBox='<div role="alert" class="access-error"></div>';
 const localError=key=>Object.assign(new Error(feedback[key]||feedback.unavailable),{key});
 let ticker,expiry;
 function stop(){clearInterval(ticker);clearTimeout(expiry)}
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
 function accessView(heading,html){
  return view('Mon espace',`<h3 class="access-heading">${heading}</h3>${html}`,'welcome');
 }
 const alive=title=>modal.open&&title.isConnected;
 const shortcuts=`<div class="shortcuts"><button data-action="historyView">${icon('doc')}Mes simulations</button><button data-action="help">${icon('help')}Besoin d’aide ?</button></div>`;
 async function open(initialChoice=""){
  const title=view('Mon espace',`<div class="entrance">
   <button class="btn blue" id="login">Me connecter</button>
   <button class="btn outline" id="register">M’inscrire</button>
  </div>${shortcuts}`,'welcome');
  const session=api('session').catch(()=>null);
  let choice=initialChoice;
  function chooseFlow(purpose){
   choice=purpose;
   if(!ready){
    $('.entrance').setAttribute('aria-busy','true');
    $(purpose==='login'?'#login':'#register').textContent='Ouverture…';
   }else start();
  }
  let ready=false,info;
  function start(){
   if(!alive(title))return;
   if(info?.account){dashboard(info);return}
   if(!choice)return;
   if(!info){
    view('Accès indisponible',`<p role="alert">${feedback.unavailable}</p>${action('account','Réessayer')}${shortcuts}`);return;
   }
   form({...info,purpose:choice,channel:'phone',contact:'',code:''});
  }
  $('#login').onclick=()=>chooseFlow('login');
  $('#register').onclick=()=>chooseFlow('register');
  if(initialChoice){$('.entrance').innerHTML='<span role="status">Ouverture…</span>'}
  info=await session;ready=true;
  if(info)notify(info.account);start();
 }
 async function recover(onRecovered){
  const title=view('Code client oublié ?','<p role="status">Ouverture…</p>','recovery');
  try{
   const info=await api('session');
   if(alive(title))form({...info,purpose:'recover',contact:'',code:'',channel:'phone',onRecovered});
  }catch(error){
   if(!alive(title))return;
   view('Code client oublié ?',`<p role="alert">${esc(error.message)}</p><button class="btn blue" id="retry-recovery">Réessayer</button>`,'recovery');
   $('#retry-recovery').onclick=()=>recover(onRecovered);
  }
 }
 function contactField(state){
  const sms=state.channel==='phone',recovery=state.purpose==='recover';
  const label=sms?'Votre numéro de téléphone':'Votre adresse e-mail';
  const sample=state.demo&&recovery?'<button type="button" class="link" id="example">Profil de test</button>':'';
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
    ${state.onRecovered?'':'<button type="button" id="back-login">Retour</button>'}
    <button type="button" class="link" id="other-channel">${sms?'Utiliser mon e-mail':'Utiliser mon téléphone'}</button>
   </div>
   <p class="recovery-help">Si vous n’avez plus accès à ${sms?'ce numéro':'cette adresse'}, contactez NSIA Congo au <a href="tel:+242066336421">+242 06 633 64 21</a>.</p>`,'recovery');
 }
 function form(state){
  const recovery=state.purpose==='recover',signup=state.purpose==='register',sms=state.channel==='phone';
  const backTo=state.backTo||'login';
  const heading=signup?'Activer mon espace':'Me connecter';
  const instructions=state.demo?'Utilisez le profil de test proposé ci-dessous. Ne saisissez aucune donnée personnelle.':signup?'Pour votre première connexion, munissez-vous du code client figurant sur votre contrat NSIA.':'Utilisez le code client et les coordonnées de votre dossier NSIA.';
  const title=recovery?recoveryForm(state):accessView(heading,`
   <p class="access-note">${instructions}</p>
   <form class="access-form" id="client-form" autocomplete="off">
    <div><div class="label-row"><label for="client-code">Code client</label><button id="forgot" type="button" class="link">Code client oublié ?</button></div>
     <input id="client-code" type="text" minlength="3" maxlength="40" placeholder="Votre code client" autocapitalize="characters" spellcheck="false" required value="${esc(state.code)}"></div>
    <fieldset><legend>Vérification par</legend>
     <div class="channel-picker">${['phone','email'].map(v=>`<label><input type="radio" name="channel" value="${v}" ${state.channel===v?'checked':''}>${v==='phone'?'Téléphone':'E-mail'}</label>`).join('')}</div>
     ${contactField(state)}
    </fieldset>
    ${state.demo?`<div class="sample"><span>Démonstration · Données fictives uniquement</span>
     <button type="button" class="link" id="example">Utiliser un profil de test</button></div>`:''}
    ${errBox}
    <button type="submit" class="btn blue">${state.demo?'Continuer':sms?'Recevoir le code par SMS':'Recevoir le code par e-mail'}</button>
   </form>
   <div class="access-foot"><button type="button" id="back-login">Retour</button><button type="button" id="switch">${signup?'Me connecter':'M’inscrire'}</button></div>`);
  const contact=$('#contact'),code=$('#client-code'),entry=$('#client-form');
  function read(){
   state.contact=contact.value.trim();state.code=code?.value.trim().toUpperCase()||'';
  }
  if(state.demo)$('#example').onclick=()=>{
   const sample=state.profiles[signup||(recovery&&backTo==='register')?'next':'existing'];
   contact.value=sms?sample.phone.slice(4).replace(/(\d{2})(\d{3})(\d{2})(\d{2})/,'$1 $2 $3 $4'):sample.email;
   if(code)code.value=sample.code;
   entry.querySelector('.access-error').textContent='';entry.querySelector('[type=submit]').focus();
  };
  if(recovery)$('#other-channel').onclick=()=>{
   form({...state,channel:sms?'email':'phone',contact:''});$('#contact').focus();
  };
  if($('#back-login'))$('#back-login').onclick=()=>{if(!recovery)return open();read();form({...state,purpose:backTo})};
  if(!recovery){
   $('#forgot').onclick=()=>{read();form({...state,purpose:'recover',backTo:state.purpose,code:''})};
   $('#switch').onclick=()=>form({...state,purpose:signup?'login':'register',contact:'',code:''});
  }
  entry.onchange=e=>{
   if(e.target.name!=='channel')return;
   read();form({...state,channel:e.target.value,contact:''});$('#contact').focus();
  };
  entry.onsubmit=async e=>{
   e.preventDefault();read();
   const error=entry.querySelector('.access-error');
   const normalized=sms?state.contact.replace(/[\s.()-]/g,'').replace(/^(?:\+242|00242|242)/,''):state.contact.toLowerCase();
   if(sms&&!/^\d{9}$/.test(normalized)){error.textContent='Indiquez les neuf chiffres du numéro congolais.';return}
   const example=sms?/^00\d{7}$/:/^client\d{0,7}@example\.com$/;
   if(state.demo&&(!example.test(normalized)||(!recovery&&!/^NSIA-DEMO-\d{3,7}$/.test(state.code)))){
    error.textContent=recovery?'Démonstration uniquement. Utilisez le profil de test.':feedback.example;return;
   }
   const submit=entry.querySelector('[type=submit]');submit.disabled=true;error.textContent='';
   try{
    const result=await requestPin(state);
    if(alive(title))verify(state,result);
   }catch(ex){error.textContent=ex.message}
   finally{submit.disabled=false}
  };
 }
 const requestPin=state=>api('start',{purpose:state.purpose,channel:state.channel,contact:state.contact,...(state.purpose!=='recover'?{code:state.code}:{})});
 function verify(state,challenge){
  const recovery=state.purpose==='recover',signup=state.purpose==='register',sms=state.channel==='phone';
  const hint=sms?'au numéro se terminant par '+state.contact.replace(/\D/g,'').slice(-2):'à l’adresse '+state.contact.slice(0,1)+'•••@'+state.contact.split('@')[1];
  const render=recovery?view:accessView;
  const title=render(recovery?'Vérifier mon identité':signup?'Confirmer mon inscription':'Confirmer la connexion',`
   <p class="access-note">${state.demo?'Code de démonstration. Aucun envoi par '+(sms?'SMS':'e-mail')+'.':'Si ces informations correspondent à un compte, un code a été envoyé '+esc(hint)+'.'}</p>
   <form class="access-form" id="verify-form">
    ${state.demo&&challenge.example?`<div class="test-box"><strong class="test-pin">${esc(challenge.example)}</strong><button type="button" id="use-pin">Utiliser ce code</button></div>`:''}
    <label class="pin-field">Code de vérification<input id="pin" inputmode="numeric" type="text" maxlength="6" pattern="[0-9]{6}" required autocomplete="one-time-code" placeholder="000000"></label>
    <span class="small" id="countdown"></span>${errBox}
    <button type="submit" class="btn blue">${recovery?'Retrouver mon code client':signup?'Activer mon espace':'Me connecter'}</button>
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
    if(recovery&&state.onRecovered){
     view('Votre code client',`<div class="result-code">${icon('shield')}<div>${state.demo?'Compte de démonstration':'Code client NSIA'}<strong>${esc(data.recovered)}</strong></div></div>
      <button type="button" id="use-client" class="pay-cta">Utiliser ce code client</button>`);
     $('#use-client').onclick=()=>{modal.close();state.onRecovered(data.recovered)};
    }else if(recovery){
     view('Votre code client',`<div class="result-code">${icon('shield')}<div>${state.demo?'Compte de démonstration':'Code client NSIA'}<strong>${esc(data.recovered)}</strong></div></div>
     <p>Utilisez ce code pour vous connecter avec votre téléphone ou votre e-mail.</p><button class="btn blue" id="use-client">${state.backTo==='register'?'Reprendre mon inscription':'Retour à la connexion'}</button>`);
     $('#use-client').onclick=()=>form({...state,purpose:state.backTo||'login',code:data.recovered});
    }else dashboard({account:data.account,demo:state.demo,activated:signup});
   }catch(ex){error.textContent=ex.message;pin.value='';pin.focus()}
   finally{busy=false;if(alive(title))update()}
  }
  entry.onsubmit=e=>{e.preventDefault();run(true)};resend.onclick=()=>run(false);
  pin.focus({preventScroll:true});
 }
 function dashboard({account,demo,activated}){
  notify(account);
  if(demo){modal.close();window.memberSpace.open();return}
  const title=view(activated?'Votre espace est activé':'Mon compte',`<div class="result-code">${icon('shield')}<div>${demo?'Compte de démonstration':'Code client'}<strong>${esc(account.code)}</strong></div></div>
   <p>${demo?'Connexion simulée':'Connexion vérifiée'} par ${account.channel==='phone'?'SMS':'e-mail'}.</p>
   ${demo?'<p class="notice">Ce profil fictif ne donne accès à aucun contrat réel.</p>':''}
   <div class="actions">${demo?'<button class="btn blue" id="pay-contract">Payer ma cotisation</button>':action('choose','Nouvelle simulation')}<button class="btn outline" id="signout">Se déconnecter</button></div>
   ${errBox}${shortcuts}${portal()}`);
  if($('#pay-contract'))$('#pay-contract').onclick=()=>{modal.close();window.paymentPortal.contract(account.code)};
  expiry=setTimeout(()=>{if(alive(title))open()},Math.max(1000,account.expires-Date.now()+500));
  $('#signout').onclick=async e=>{
   e.target.disabled=true;
   try{await api('logout',{});notify(null);if(alive(title))open()}
   catch(ex){if(alive(title)){$('.access-error').textContent=ex.message;e.target.disabled=false}}
  };
 }
 function notify(account){window.paymentPortal?.session(account)}
 return {open,nav,recover,session:()=>api('session'),logout:()=>api('logout',{}),portfolio:code=>api('portfolio',{code}),subscribe:data=>api('subscribe',data),paymentProfile:(code,subscription)=>api('payment-profile',{code,subscription}),simulatePayment:data=>api('simulate-payment',data)};
})();
