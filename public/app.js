'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icons={
 business:'M8 7V5q0-2 2-2h4q2 0 2 2v2M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2zM2 12q10 4 20 0M12 13v3',
 down:'M6 9l6 6 6-6',menu:'M3 6h18M3 12h18M3 18h18',close:'M6 6l12 12M18 6 6 18',
 user:'M20 21v-2a5 5 0 0 0-5-5H9a5 5 0 0 0-5 5v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 help:'M3 14v-3a9 9 0 0 1 18 0v6q0 4-5 4h-3M3 12h3q1 0 1 1v4q0 1-1 1H5q-2 0-2-2zM21 12h-3q-1 0-1 1v4q0 1 1 1h2M11 21h2',
 calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2zM8 6h8v3H8zM8 13h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1M16 17h.1',
 car:'M3 10l2.3-5Q6 4 7 4h10q1 0 1.7 1L21 10M2 9l2 1h16l2-1M4 10l-2 3v5h20v-5l-2-3M4 18v2h2v-2m12 0v2h2v-2M6 14h2m8 0h2',
 health:'M2.5 10C1 4 7 1 11 5l1 1 1-1c4-4 10-1 8.5 5M4.5 15 12 22l7.5-7M1 12h6l2.5-4 4 8 2.5-4h7',
 life:'M12 21C8 19 3 17 3 13V5l9-3 9 3v8c0 4-5 6-9 8zM12 16l-4-4c-2-3 2-6 4-3 2-3 6 0 4 3z',
 plane:'M21 3q-1.5-1.5-4 1l-4.5 4.5L4 6 2 8l7 4-4 5-2.5-.5L1 18l4 2 2 3 1.5-1.5L8 19l5-4 4 7 2-2-2.5-8.5L21 7q2-2.5 0-4z',
 house:'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
 shield:'M12 22C8 20 3 17 3 12V5l9-3 9 3v7c0 5-5 8-9 10zM8 12l3 3 5-6',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM3 10h18M8 3v4m8-4v4M8 15l3 3 5-5',
 doc:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h6',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.2',
 grad:'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3-2v8',
 retire:'M3 19h18M12 3v2M4 7l2 2m14-2-2 2M2 15h2m16 0h2M6 16a6 6 0 0 1 12 0'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
$$('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('fr-FR').format(n)+' FCFA';
const dateFmt=d=>new Date(d+'T12:00:00Z').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Brazzaville'}).format(new Date());
function nextMonth(date,n){
 const [y,m,d]=date.split('-').map(Number);
 return new Date(Date.UTC(y,m-1+n,Math.min(d,new Date(Date.UTC(y,m+n,0)).getUTCDate()))).toISOString().slice(0,10);
}
// Paramètres fictifs de démonstration. Aucune tarification contractuelle.
const select=(label,options)=>({label,options});
const count=(label,min,max)=>({label,min,max});
const products=[
 {name:'Auto',icon:'car',base:8500,desc:'Protégez votre véhicule et les personnes à bord.',official:'nsia-auto',fields:[select('Formule',['Tiers simple','Tiers collision','Tous risques']),select('Puissance fiscale',['1 à 6 CV','7 à 10 CV','11 CV et plus'])],coverage:['Responsabilité civile, vol, incendie et défense et recours.','Formule au tiers avec dommages par collision et vandalisme.','Dommages tous accidents, bris de glace, vol et responsabilité civile.'],factor:(a,b)=>[1,1.6,2.5][a]*[1,1.25,1.55][b]},
 {name:'Santé',title:'NSIA Santé',icon:'health',base:12500,desc:'Facilitez l’accès aux soins pour votre équipe.',official:null,fields:[select('Prise en charge',['Remboursement','Tiers payant']),count('Personnes à couvrir',2,1000)],coverage:['Santé collective avec avance des frais puis remboursement selon le contrat.','Santé collective avec prise en charge directe dans le réseau conventionné.'],factor:(a,b)=>[1,1.2][a]*b},
 {name:'Vie',icon:'life',base:5000,desc:'Prévoyez un capital pour protéger vos proches.',official:'nsia-mobateli',vie:true,fields:[select('Capital souhaité',['1 000 000 FCFA','2 000 000 FCFA','5 000 000 FCFA']),select('Tranche d’âge',['18 à 35 ans','36 à 50 ans','51 ans et plus'])],coverage:['La prévoyance MOBATELI prévoit le versement d’un capital aux bénéficiaires désignés en cas de décès.'],factor:(a,b)=>[1,2,5][a]*[1,1.5,2.4][b]},
 {name:'Voyage',icon:'plane',base:10000,desc:'Partez avec une assistance médicale à l’étranger.',official:'nsia-voyage',trip:true,fields:[select('Destination',['Afrique','Europe','Autre destination']),count('Nombre de voyageurs',1,30)],coverage:['Frais médicaux à l’étranger, assistance et rapatriement selon les conditions du séjour.'],factor:(a,b,days)=>[1,1.5,2][a]*b*Math.ceil(days/7)},
 {name:'Multirisque Habitation',icon:'house',base:4000,desc:'Assurez votre logement et vos biens du quotidien.',official:'nsia-mrh',fields:[select('Type de logement',['Appartement','Maison']),select('Valeur du mobilier',['Jusqu’à 2 millions FCFA','2 à 5 millions FCFA','Plus de 5 millions FCFA'])],coverage:['La multirisque habitation couvre notamment le vol, l’incendie et les dégâts des eaux.'],factor:(a,b)=>[1,1.45][a]*[1,1.5,2.2][b]},
 {name:'Accidents',icon:'shield',base:3000,desc:'Faites face aux conséquences d’un accident.',official:'nsia-individuelle-accidents',fields:[select('Capital souhaité',['1 000 000 FCFA','3 000 000 FCFA','5 000 000 FCFA']),select('Activité',['Bureau','Terrain','Travail en hauteur'])],coverage:['Protection individuelle en cas d’invalidité permanente ou de décès accidentel et participation aux frais médicaux.'],factor:(a,b)=>[1,2.7,4.2][a]*[1,1.4,2][b]},
 {name:'Retraite',icon:'retire',base:15000,desc:'Constituez une épargne pour votre retraite.',official:'nsia-retraite',vie:true,saving:true,fields:[select('Objectif de versements',['3 600 000 FCFA','7 200 000 FCFA','12 000 000 FCFA']),select('Durée d’épargne',['20 ans','15 ans','10 ans'])],coverage:['Complément de retraite en capital ou en rente. L’estimation répartit vos versements sans rendement ni frais.'],factor:(a,b)=>[3600000,7200000,12000000][a]/([20,15,10][b]*12*15000)},
 {name:'Études',icon:'grad',base:10000,desc:'Préparez le financement des études de votre enfant.',official:'nsia-etudes',vie:true,saving:true,fields:[select('Objectif de versements',['1 800 000 FCFA','3 600 000 FCFA','5 400 000 FCFA']),select('Début des études',['Dans 15 ans','Dans 10 ans','Dans 5 ans'])],coverage:['Constituez une épargne pour les études supérieures de votre enfant. Calcul des versements hors rendement et frais.'],factor:(a,b)=>[1800000,3600000,5400000][a]/([15,10,5][b]*12*10000)},
 {name:'Multirisque Professionnelle',icon:'business',base:18000,
  desc:'Assurez vos locaux, votre matériel et vos stocks.',
  official:'nsia-multirisque-pro',
  fields:[select('Activité',['Bureau ou cabinet','Commerce','Atelier ou artisanat']),select('Valeur des biens',['Jusqu’à 5 millions FCFA','De 5 à 20 millions FCFA','Plus de 20 millions FCFA'])],
  coverage:['Locaux, mobilier et équipements informatiques selon les garanties choisies.','Locaux commerciaux, matériel et marchandises selon les garanties choisies.','Atelier, machines, outillage et stocks selon les garanties choisies.'],
  factor:(activity,assets)=>[1,1.35,1.65][activity]*[1,1.75,2.8][assets]}
];
let draft,records=[];
const key='simulation-nsia-v1';
try{records=JSON.parse(localStorage.getItem(key)||'[]').filter(r=>products[r.id]&&r.params&&r.schedule?.length)}catch{}
const storeRecords=()=>{try{localStorage.setItem(key,JSON.stringify(records));return true}catch{return false}};
const pname=p=>p.title||((p.saving||p.name.startsWith('Multirisque'))?'NSIA ':'Assurance ')+p.name;
const modal=$('#modal');
const official=p=>p.official?'https://www.nsiacongo.com/produits/'+p.official+'.html':'https://www.nsiacongo.com/nonvie.html';
const external=(link,title,cls='')=>`<a href="${esc(link)}" target="_blank" rel="noopener" class="${cls}">${title}</a>`;
const action=(id,title,cls='btn blue')=>`<button type="button" data-action="${id}" class="${cls}">${title}</button>`;
const row=(label,value)=>`<div class="row"><span>${esc(label)}</span><span>${esc(value)}</span></div>`;
const chooseButtons=cls=>products.map((p,i)=>`<button class="${cls}" data-product="${i}">${icon(p.icon)}${p.name}</button>`).join('');
function show(label,title,content){
 $('#eyebrow').textContent=label;$('#body').innerHTML='<h2 id="title" tabindex="-1">'+title+'</h2>'+content;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;$('#title').focus({preventScroll:true});
}
function choose(){
 show('Simulation en ligne','Que souhaitez-vous assurer ?',`<p>Choisissez une offre pour estimer votre cotisation.</p><div class="choice-grid">${chooseButtons('choice')}</div><p class="notice">Démonstration avec des tarifs fictifs. Aucun contrat ne sera créé.</p>`);
}
function start(id){
 const p=products[id];
 draft={id,params:p.fields.map(f=>f.min??0),date:today(),end:today(),cycle:p.trip?'trip':'month',method:'MTN Mobile Money'};
 customize();
}
function field(f,i){
 const v=draft.params[i];
 return '<label>'+f.label+(f.options?`<select name="f${i}">${f.options.map((s,j)=>`<option value="${j}" ${j===v?'selected':''}>${s}</option>`).join('')}</select>`:`<input name="f${i}" type="number" required min="${f.min}" max="${f.max}" value="${v}">` )+'</label>';
}
function customize(){
 const p=products[draft.id];
 show('Simulation · 1 sur 3',pname(p),`<form id="quote"><div class="fields">${p.fields.map(field).join('')}
 <label>${p.trip?'Départ':'Début souhaité'}<input name="date" type="date" min="${today()}" max="2100-12-31" required value="${draft.date}"></label>
 ${p.trip?`<label>Retour<input name="end" type="date" required min="${draft.date}" max="2101-12-31" value="${draft.end}"></label>`:`<label>Versement<select name="cycle"><option value="month">Mensuel</option><option value="year" ${draft.cycle==='year'?'selected':''}>Annuel</option></select></label>`}</div>
 <p class="small" id="cover"></p>
 <div class="panel" id="estimate" aria-live="polite"></div>
 <p class="notice">Tarifs fictifs pour cette démonstration. Seul NSIA peut confirmer votre éligibilité, vos garanties et votre tarif. ${external(official(p),'Consulter l’offre')}</p>
 <div class="actions">${action('choose','Autre assurance','btn outline')}<button class="btn blue" type="submit">Continuer</button></div></form>`);
 const form=$('#quote');
 const recalculate=()=>{
  const data=new FormData(form);
  const [a,b]=[+data.get('f0'),+data.get('f1')];const date=data.get('date');
  if(p.trip)form.elements.end.min=date||today();
  $('#cover').textContent=p.coverage[a]||p.coverage[0];
  if(!form.checkValidity()){ $('#estimate').textContent='Vérifiez les valeurs et les dates indiquées.';return false }
  const days=p.trip?1+(Date.parse(data.get('end'))-Date.parse(date))/86400000:0;
  const frequency=p.trip?'trip':data.get('cycle');
  const total=Math.round(p.base*p.factor(a,b,days)*(p.trip?1:12));
  const times=frequency==='month'?12:1;
  const schedule=Array.from({length:times},(_,i)=>({day:nextMonth(date,i),value:Math.round(total*(i+1)/times)-Math.round(total*i/times)}));
  Object.assign(draft,{params:[a,b],date,end:data.get('end'),cycle:frequency,total,schedule});
  $('#estimate').innerHTML='<strong>'+money(schedule[0].value)+(p.trip?' par séjour':times===12?' par mois':' par an')+'</strong><br>'+(p.trip?days+' jour(s) · '+b+' voyageur(s)':'Total sur 12 mois · '+money(total))+(p.saving?' · Première année':'');
  return true;
 };
 form.oninput=recalculate;form.onsubmit=e=>{e.preventDefault();if(recalculate())review()};recalculate();
}
function details(r){
 const p=products[r.id];
 return p.fields.map((f,i)=>[f.label,f.options?f.options[r.params[i]]:r.params[i]]).concat(
  p.trip?[['Départ',dateFmt(r.date)],['Retour',dateFmt(r.end)]]:[['Début souhaité',dateFmt(r.date)]],
  [['Paiement',{trip:'Par séjour',month:'Mensuel',year:'Annuel'}[r.cycle]]]);
}
function summary(r){
 const p=products[r.id];
 return '<div class="panel">'+details(r).map(d=>row(...d)).join('')+row(p.trip?'Total du séjour':'Total sur 12 mois',money(r.total))+'</div>';
}
function schedule(r,paid=0){
 return '<details '+(r.schedule.length===1?'open':'')+'><summary>Échéancier · '+r.schedule.length+' versement'+(r.schedule.length>1?'s':'')+'</summary>'+r.schedule.map((s,i)=>row(dateFmt(s.day),i===paid&&r.partial?money(s.value-r.partial)+' restants sur '+money(s.value):money(s.value)+(i<paid?' · Simulé':''))).join('')+'</details>';
}
function contact(r){
 const p=products[r.id];
 const mail=p.vie?'nsiaviecongo@groupensia.com':'nsiacongo@groupensia.com';
 const body=['Bonjour,','Je souhaite obtenir un devis pour '+pname(p)+'.',...details(r).map(d=>d.join(' : ')),'Merci de me confirmer les garanties, les pièces nécessaires, les tarifs et les modalités de paiement disponibles.','Cordialement'].join('\n');
 return '<a class="btn outline" href="mailto:'+mail+'?subject='+encodeURIComponent('Demande de devis — '+pname(p))+'&body='+encodeURIComponent(body)+'">Demander un devis par e-mail</a>';
}
function review(){
 const p=products[draft.id];
 show('Simulation · 2 sur 3',pname(p)+' · Estimation',summary(draft)+schedule(draft)+
 '<p class="small">Pour obtenir un devis officiel, ouvrez le courriel prérempli et envoyez-le à NSIA depuis votre messagerie. Aucun envoi automatique.</p><div class="actions">'+contact(draft)+external(p.vie?'https://nsiachapchap.cg/':'https://nsiadirect.cg/',p.vie?'NSIA Chap Chap':'NSIA Direct','btn outline')+'</div>'+
 '<h3>Tester la souscription</h3><p class="small">Continuez pour simuler le règlement par MTN MoMo ou Airtel Money.</p><div class="actions">'+action('customize','Modifier','btn outline')+action('pay','Passer au paiement')+'</div>');
}
const methods=['MTN Mobile Money','Airtel Money'];
function pay(){
 const {fee,total}=paymentCost(draft.schedule[0].value);
 show('Simulation · 3 sur 3','Mode de paiement',
 '<div class="panel">'+pname(products[draft.id])+'<br><strong>'+money(draft.schedule[0].value)+'</strong> · '+dateFmt(draft.date)+(draft.cycle==='month'?'<br>Premier versement sur 12':'')+'</div><form id="pay">'+
 row('Frais',money(fee))+row('Total à payer',money(total))+
 methods.map(m=>'<label class="method"><input type="radio" required name="method" value="'+m+'" '+(draft.method===m?'checked':'')+'>'+m+'</label>').join('')+
 '<p class="notice">Paiement fictif. Aucun prélèvement, aucune transmission à NSIA et aucune couverture. La simulation sera conservée dans ce navigateur.</p><div class="actions">'+action('review','Retour','btn outline')+'<button class="btn gold" type="submit">Simuler le paiement</button></div></form>');
 $('#pay').onsubmit=e=>{
  e.preventDefault();draft.method=new FormData(e.target).get('method');
  const r={...draft,ref:crypto.randomUUID(),paid:1,fees:fee};records.unshift(r);const saved=storeRecords();record(r,true,saved);
 };
}
const amountPaid=r=>money(r.schedule.slice(0,r.paid).reduce((sum,s)=>sum+s.value,0)+(r.partial||0));
function record(r,done=false,saved=true){
 const p=products[r.id],next=r.schedule[r.paid];
 show('Mon espace · Démonstration',done?'Paiement simulé':pname(p),
 '<p class="notice">Aucun débit ni contrat réel. '+(saved?'Cette simulation est accessible dans ce navigateur.':'Le stockage local est indisponible. Imprimez votre récapitulatif avant de quitter.')+'</p>'+
 '<h3>'+pname(p)+' · '+esc(r.method)+'</h3>'+summary(r)+
 (r.contract?row('Contrat de test',r.contract):'')+row('Cotisations hors frais',amountPaid(r))+
 row('Total des frais',money(r.payments?r.payments.reduce((n,p)=>n+(p.fee||0),0):r.fees||0))+
 row('Échéances réglées',r.paid+' / '+r.schedule.length)+
 (next?row('Prochaine échéance',dateFmt(next.day)+' · '+money(next.value-(r.partial||0))):'')+
 schedule(r,r.paid)+'<div class="actions no-print">'+(next?(r.payments?action('next','Revoir ma cotisation'):action('next','Simuler '+money(paymentCost(next.value).total)+' dont '+money(paymentCost(next.value).fee)+' de frais')):'')+action('print','Imprimer','btn outline')+'</div>'+
 '<div class="no-print"><h3>Souscrire auprès de NSIA</h3><p class="small">Contactez NSIA pour valider l’offre et vérifier si le paiement souhaité est disponible. Vos données de simulation ne sont pas transférées au portail.</p><div class="actions">'+contact(r)+
 external(p.vie?'https://nsiachapchap.cg/':'https://nsiadirect.cg/',p.vie?'NSIA Chap Chap':'NSIA Direct','btn blue')+
 '</div><div class="actions">'+action('historyView','Mes simulations','link')+'</div></div>');
 const btn=$('[data-action="next"]');
 if(btn)btn.onclick=()=>{if(r.payments){modal.close();window.paymentPortal.contract(r.code);return}r.fees=(r.fees||0)+paymentCost(next.value).fee;r.paid++;record(r,true,storeRecords())};
}
function account(){window.nsiaAccount.open()}
function historyView(){
 show('Mon espace','Mes simulations',
 window.nsiaAccount.nav('history')+'<p class="small">Ces copies sont enregistrées dans ce navigateur. Les supprimer ne modifie pas l’échéancier du profil de test.</p>'+
 (records.length?records.map((r,i)=>'<div class="saved"><strong>'+pname(products[r.id])+(r.contract?' · '+esc(r.contract):'')+'</strong><p class="small">'+dateFmt(r.date)+' · '+r.paid+'/'+r.schedule.length+' échéances<br>Cotisations hors frais · '+amountPaid(r)+' sur '+money(r.total)+'</p><div class="row"><button data-read="'+i+'">Voir le détail</button><button data-delete="'+i+'">Supprimer</button></div></div>').join(''):'<div class="panel">Aucune simulation de paiement pour le moment.</div>')+
 '<div class="actions">'+action('choose','Nouvelle simulation')+'</div><h3>Accéder à un contrat réel</h3><div class="actions">'+external('https://nsiadirect.cg/','NSIA Direct','btn outline')+external('https://nsiachapchap.cg/','NSIA Chap Chap · Vie','btn outline')+'</div>');
}
function help(){
 show('Aide et contact','Contacter NSIA Congo',
 '<p>Pour confirmer un tarif ou finaliser votre souscription, contactez une agence.</p><h3>Brazzaville</h3><p>Immeuble Eden, avenue Cardinal Émile Biayenda<br><a href="tel:+242066336421">+242 06 633 64 21</a><br><a href="tel:+242056292323">+242 05 629 23 23</a></p><h3>Pointe-Noire</h3><p>Immeuble NBY, rond-point Kassaï<br><a href="tel:+242055478016">+242 05 547 80 16</a></p><h3>Par e-mail</h3><p><a href="mailto:nsiacongo@groupensia.com">nsiacongo@groupensia.com</a><br><a href="mailto:nsiaviecongo@groupensia.com">nsiaviecongo@groupensia.com</a></p><details><summary>Le paiement mensuel est-il garanti ?</summary><p>La mensualisation est proposée à titre de simulation. Vérifiez auprès de NSIA les fréquences de règlement autorisées pour votre contrat.</p></details><details><summary>Quand serai-je couvert ?</summary><p>Cette démonstration ne fournit aucune couverture. Seul votre contrat définitif précise la date de prise d’effet.</p></details>');
}
function legal(){
 show('Informations','À propos de cette démo','<p>Ce prototype indépendant s’appuie sur les produits présentés par '+external('https://www.nsiacongo.com/','NSIA Congo')+'. Les exemples de tarifs, les critères de calcul et les moyens de règlement sont fictifs.</p><p>Les paiements sont simulés et ne déclenchent aucune opération financière. Aucun contrat ni aucune attestation ne sont émis.</p><p>Le site conserve les versements fictifs de chaque profil de test. Une copie des simulations terminées est enregistrée dans ce navigateur. Vous pouvez les supprimer dans Mon espace. L’accès client de démonstration utilise un profil fictif. Les codes de vérification de test s’affichent à l’écran. Aucune donnée de simulation n’est transférée à NSIA.</p>');
}
const actions={choose,customize,pay,review,account,historyView,help,legal,close:()=>modal.close(),print:()=>window.print()};
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a');
 if(e.target===modal){const rect=modal.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close()}
 if(!el)return;
 const d=el.dataset;
 if(d.product!==undefined)start(+d.product);
 if(d.action&&actions[d.action])actions[d.action]();
 if(d.read!==undefined)record(records[+d.read]);
 if(d.delete!==undefined){
  if(el.dataset.confirm){records.splice(+d.delete,1);storeRecords();historyView()}
  else{el.dataset.confirm='yes';el.textContent='Confirmer la suppression'}
 }
});
